"""Regression tests for the CSAO backend. Run from bento_demo/backend:  pytest -q

They check behaviour that must not regress (determinism, input validation, hard
constraints, the latency budget) rather than exact scores, so retraining the model
does not break them.
"""
import statistics
import warnings

import pytest

warnings.filterwarnings("ignore")
from fastapi.testclient import TestClient  # noqa: E402

import main  # noqa: E402  (loads data + models once)


@pytest.fixture(scope="module")
def client():
    return TestClient(main.app)


@pytest.fixture(scope="module")
def scenario(client):
    """A real restaurant, a 2-item cart of mains, and a matching profile."""
    prof = client.get("/api/profiles").json()[0]
    rid = client.get(f"/api/restaurants?city={prof['city']}").json()[0]["restaurant_id"]
    menu = client.get(f"/api/menu/{rid}").json()
    cart = [m["item_id"] for m in menu if m["category"] == "Main"][:2]
    profile = {"segment": prof["segment"], "is_veg": prof["is_veg"],
               "city": prof["city"], "meal_time": "dinner"}
    return {"rid": rid, "cart": cart, "profile": profile, "menu": menu}


def recommend(client, s, **over):
    body = {"restaurant_id": s["rid"], "cart_item_ids": s["cart"], "profile": s["profile"]}
    body.update(over)
    return client.post("/api/recommend", json=body)


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_returns_recommendations_not_in_cart(client, scenario):
    d = recommend(client, scenario).json()
    ids = [x["item_id"] for x in d["recommendations"]]
    assert 0 < len(ids) <= 5
    assert not set(ids) & set(scenario["cart"])
    assert len(ids) == len(set(ids))


def test_deterministic(client, scenario):
    runs = [[(x["item_id"], x["score"]) for x in recommend(client, scenario).json()["recommendations"]]
            for _ in range(3)]
    assert runs[0] == runs[1] == runs[2]


def test_veg_profile_never_gets_non_veg(client, scenario):
    veg_menu = [m for m in scenario["menu"] if m["is_veg"] and m["category"] == "Main"][:1]
    if not veg_menu:
        pytest.skip("restaurant has no veg main")
    profile = {**scenario["profile"], "is_veg": True}
    d = recommend(client, scenario, cart_item_ids=[veg_menu[0]["item_id"]], profile=profile).json()
    assert all(x["is_veg"] for x in d["recommendations"])


def test_unknown_restaurant_is_404(client, scenario):
    assert recommend(client, scenario, restaurant_id="NOPE").status_code == 404
    assert client.get("/api/menu/NOPE").status_code == 404


def test_item_not_on_menu_is_400(client, scenario):
    assert recommend(client, scenario, cart_item_ids=scenario["cart"] + ["BAD_ITEM"]).status_code == 400
    other = main.menu[main.menu["restaurant_id"] != scenario["rid"]]["item_id"].iloc[0]
    assert recommend(client, scenario, cart_item_ids=[other]).status_code == 400


def test_duplicate_cart_items_counted_once(client, scenario):
    once = recommend(client, scenario).json()["cart_value"]
    twice = recommend(client, scenario, cart_item_ids=scenario["cart"] * 2).json()["cart_value"]
    assert once == twice


def test_empty_cart(client, scenario):
    d = recommend(client, scenario, cart_item_ids=[]).json()
    assert d["recommendations"] == []


def test_explicit_user_id_and_bogus_fallback(client, scenario):
    u = main.users.iloc[5]
    ok = recommend(client, scenario, profile={**scenario["profile"], "user_id": u["user_id"]})
    bogus = recommend(client, scenario, profile={**scenario["profile"], "user_id": "does-not-exist"})
    assert ok.status_code == 200 and bogus.status_code == 200


def test_veg_toggle_overrides_stored_diet_of_user_id(client, scenario):
    """The UI sends a user_id AND a veg toggle; the toggle must win."""
    non_veg_user = main.users[~main.users["is_veg"]].iloc[0]
    rid = main.REST_BY_ID[main.REST_BY_ID["city"] == non_veg_user["city"]].index[0]
    menu = main.MENU_BY_REST[rid]
    veg_main = menu[(menu["category"] == "Main") & menu["is_veg"]]
    if veg_main.empty:
        pytest.skip("no veg main in that restaurant")
    profile = {"segment": non_veg_user["user_segment"], "is_veg": True,
               "city": non_veg_user["city"], "meal_time": "dinner", "user_id": non_veg_user["user_id"]}
    d = client.post("/api/recommend", json={"restaurant_id": rid, "profile": profile,
                                            "cart_item_ids": [veg_main["item_id"].iloc[0]]}).json()
    assert d["recommendations"] and all(x["is_veg"] for x in d["recommendations"])


def test_model_importance_endpoint(client):
    d = client.get("/api/model/importance?top=5").json()
    assert len(d) == 5
    assert d[0]["importance"] == 1.0 and all(0 <= x["importance"] <= 1 for x in d)
    assert [x["importance"] for x in d] == sorted((x["importance"] for x in d), reverse=True)


def test_extension_requires_parent_dish_in_cart(client, scenario):
    """Extensions (e.g. 'Extra Pav') may only appear when a parent dish is in the cart."""
    for rid in list(main.MENU_BY_REST)[:60]:
        menu = main.MENU_BY_REST[rid]
        for _, ext in menu[menu["category"] == "Extension"].iterrows():
            parents = main.EXTENSION_PARENTS.get(ext["global_item_id"])
            if not parents:
                continue
            non_parent = menu[(menu["category"] == "Main") & (~menu["global_item_id"].isin(parents))]
            if non_parent.empty:
                continue
            city = main.REST_BY_ID.loc[rid, "city"]
            profile = {**scenario["profile"], "city": city, "is_veg": False}
            d = recommend(client, scenario, restaurant_id=rid,
                          cart_item_ids=[non_parent["item_id"].iloc[0]], profile=profile).json()
            assert ext["item_id"] not in [x["item_id"] for x in d["recommendations"]]
            return
    pytest.skip("no restaurant with a mapped extension found")


def test_latency_budget(client, scenario):
    recommend(client, scenario)  # warm-up
    reported = [recommend(client, scenario).json()["latency_ms"] for _ in range(15)]
    assert statistics.mean(reported) < main.LATENCY_BUDGET_MS
