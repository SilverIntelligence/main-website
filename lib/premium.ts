export const labels = {
  quantity: 'Quantity',
  weight: 'Fine troy oz per item',
  price: 'Price per item ($)',
  shipping: 'Shipping ($)',
  tax: 'Tax ($)',
  fees: 'Other fees ($)',
};
export type Offer = Record<keyof typeof labels, string>;
export const empty: Offer = {
  quantity: '1',
  weight: '1',
  price: '',
  shipping: '',
  tax: '',
  fees: '',
};
export function cost(o: Offer, spot: number) {
  const qty = Number(o.quantity),
    weight = Number(o.weight);
  const money = [o.price, o.shipping, o.tax, o.fees];
  if (
    !(
      spot > 0 &&
      Number.isFinite(spot) &&
      Number.isSafeInteger(qty) &&
      qty > 0 &&
      weight > 0 &&
      Number.isFinite(weight) &&
      Number(o.price) > 0
    )
  )
    return null;
  if (money.some((v) => v !== '' && !/^(?:\d+|\d*\.\d{1,2})$/.test(v))) return null;
  const [price, shipping, tax, fees] = money.map((v) => Math.round(Number(v) * 100));
  const cents = price * qty + shipping + tax + fees;
  const ounces = qty * weight;
  const unit = cents / 100 / ounces;
  const premium = unit - spot;
  const percent = (premium / spot) * 100;
  if (!Number.isSafeInteger(cents) || !Number.isFinite(ounces) || !Number.isFinite(percent))
    return null;
  return { total: cents / 100, unit, premium, percent, ounces };
}
