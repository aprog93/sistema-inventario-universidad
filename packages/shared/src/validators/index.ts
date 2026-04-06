export const INVENTORY_NUMBER_REGEX = /^[A-Z0-9-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInventoryNumber(value: string): boolean {
  return INVENTORY_NUMBER_REGEX.test(value);
}

export function validateEmail(value: string): boolean {
  return EMAIL_REGEX.test(value);
}
