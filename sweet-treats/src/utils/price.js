export const FREE_DELIVERY = 499;
export const DELIVERY_FEE = 40;

export const discounted = (price, offer) => Math.round(price * (1 - offer / 100));

export const sizeOf = (product, label) =>
  product.sizes.find((s) => s.label === label) || product.sizes[0];

export const sizePrice = (product, label) => sizeOf(product, label).price;

export const finalPrice = (product, label) =>
  discounted(sizePrice(product, label), product.offer);
