import { useReducer } from 'react';

// Cart lines: { item_id, item_name, price, is_veg, category, qty, source: 'menu' | 'ai' }
// `source` records whether the item came from browsing or from an AI pick,
// which lets the cart show how much the recommendations added to the order.

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const { item, source } = action;
      const existing = state.find((l) => l.item_id === item.item_id);
      if (existing) return state.map((l) => (l.item_id === item.item_id ? { ...l, qty: l.qty + 1 } : l));
      return [...state, {
        item_id: item.item_id, item_name: item.item_name, price: item.price,
        is_veg: item.is_veg, category: item.category, cuisine: item.cuisine,
        qty: 1, source,
      }];
    }
    case 'dec':
      return state
        .map((l) => (l.item_id === action.id ? { ...l, qty: l.qty - 1 } : l))
        .filter((l) => l.qty > 0);
    case 'remove':
      return state.filter((l) => l.item_id !== action.id);
    case 'keepVeg':
      return state.filter((l) => l.is_veg);
    case 'clear':
      return [];
    default:
      return state;
  }
}

export function useCart() {
  const [lines, dispatch] = useReducer(reducer, []);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const aiTotal = lines.filter((l) => l.source === 'ai').reduce((s, l) => s + l.price * l.qty, 0);

  return {
    lines, total, count, aiTotal,
    qtyOf: (id) => lines.find((l) => l.item_id === id)?.qty || 0,
    add: (item, source = 'menu') => dispatch({ type: 'add', item, source }),
    dec: (id) => dispatch({ type: 'dec', id }),
    remove: (id) => dispatch({ type: 'remove', id }),
    keepVeg: () => dispatch({ type: 'keepVeg' }),
    clear: () => dispatch({ type: 'clear' }),
  };
}
