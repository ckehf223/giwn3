export const CART_KEY = 'giwn.cart.v1';
export const MAX_QUANTITY = 99;

export function normalizeCart(value, products) {
  if (!Array.isArray(value)) return [];
  const result = new Map();
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const product = products.find(p => p.id === item.id);
    if (!product) continue;
    const option = typeof item.option === 'string' ? item.option : '';
    if (product.hasOption ? !product.options.includes(option) : option !== '') continue;
    const quantity = Number(item.quantity);
    if (!Number.isSafeInteger(quantity) || quantity < 1) continue;
    const key = `${product.id}:${option}`;
    const prior = result.get(key)?.quantity || 0;
    result.set(key, { id: product.id, option, quantity: Math.min(MAX_QUANTITY, prior + quantity) });
  }
  return [...result.values()];
}

export function cartTotal(cart, products) {
  return normalizeCart(cart, products).reduce((sum, item) =>
    sum + products.find(p => p.id === item.id).price * item.quantity, 0);
}
