# Carto — Frontend Design Spec

Redesign of the demo UI. Keeps the original bento wireframe (persona / city / diet / cart on the left,
browsing on the right, "pairs well with" rail, video tile) and fixes what made it hard to use.

## Goals
1. A first-time viewer understands the flow without instruction.
2. The recommendation rail — the actual product — is visible the moment a dish is added.
3. The ML is explained honestly (real model data, no invented numbers).

## Layout (desktop ≥ 1024px: 3 rows × 2 columns; mobile: one column, reading order)

| | Left (4/12) | Right (8/12) |
|---|---|---|
| Row 1 | **Who's ordering?** persona · city · diet · meal | **Browse** restaurants → menu (two screens, slide transition) |
| Row 2 | **Cart** qty · budget meter · AI add-on tracking · checkout | **Pairs well with your order** (AI picks) |
| Row 3 | **Showcase** video | **Under the hood** sources · model weights · engine log |

At 1440×800 rows 1–2 fit above the fold, so recommendations appear without scrolling.

## Changes from the wireframe, and why
- **Rail promoted** to a full-width card row directly under Browse; cards carry a *reason chip*, match %, one-tap add.
- **Persona tile** shows each persona's real average order value and the named user; **meal time** added (the model uses it).
- **Two-screen browse** keeps context: breadcrumb back button, cuisine filter + search, category tabs.
- **Cart** gains quantities, a *budget meter* (the headroom signal the model uses) and "Added via AI picks +₹X".
  Checkout shows how much of the order came from AI pairings.
- **4-step guide** in the header (persona → restaurant → dishes → pairings).
- **Insights** moved to its own tile; the old hard-coded "feature importance" is replaced by values read from the model.

## Visual language
- Warm paper canvas `#F5F1EA`, white tiles, 28px radius, soft shadow. Red (`#CF2A39`) is reserved for the primary action.
- Type: Bricolage Grotesque (headings) + Inter (UI). Minimum text size 12px.
- Food tiles: pastel gradient per category + emoji chosen from the dish name (no photos in the dataset).
- Six candidate generators each have a colour + plain-language label (e.g. *Completes the dish*, *Drink pairing*).

## Behaviour rules
- One restaurant per cart; switching restaurant or city clears it (with a toast).
- Switching to Veg removes non-veg items instead of wiping the cart.
- Recommendation requests are debounced and abortable; previous picks stay visible (dimmed) while refreshing.
- Backend cold start: "server is waking up" banner with automatic retry.

## Accessibility
Text contrast ≥ 4.5:1 (muted text 5.6:1, white on red 5.2:1) · visible focus rings · radio/tab/combobox roles with
labels · icon-only buttons labelled · `prefers-reduced-motion` honoured · no horizontal scroll at 390px.

## Known gaps / ideas
- No product photography (dataset has none).
- The showcase video is a stock concept animation; swap `public/media/showcase.mp4` for something on-brand.
- No dark mode.
