export function isValidGtin(value) {
  const digits = String(value || "").trim();
  if (!/^(?:\d{8}|\d{12,14})$/.test(digits) || /^0+$/.test(digits)) return false;
  let sum = 0;
  for (let index = digits.length - 2, weight = 3; index >= 0; index--, weight = weight === 3 ? 1 : 3) {
    sum += Number(digits[index]) * weight;
  }
  return (10 - sum % 10) % 10 === Number(digits.at(-1));
}

export const comparableGtin = (value) => isValidGtin(value) ? String(value).trim().padStart(14, "0") : null;
export const sameBarcode = (left, right) => Boolean(String(left || "").trim()) &&
  (comparableGtin(left) || String(left).trim()) === (comparableGtin(right) || String(right || "").trim());
export const conflictingGtin = (left, right) => Boolean(
  comparableGtin(left) && comparableGtin(right) && comparableGtin(left) !== comparableGtin(right),
);
