export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s-()]{10,}$/;
  return phoneRegex.test(phone);
}

export function isPositiveNumber(value: number): boolean {
  return typeof value === 'number' && value > 0 && !isNaN(value);
}

export function isNonEmptyString(value: string): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

export function validateDealData(data: {
  customerId?: string;
  items?: any[];
  totalAmount?: number;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.customerId || !isNonEmptyString(data.customerId)) {
    errors.push('Customer ID is required');
  }

  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    errors.push('At least one item is required');
  }

  if (!data.totalAmount || !isPositiveNumber(data.totalAmount)) {
    errors.push('Valid total amount is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCatalogItem(data: {
  name?: string;
  price?: number;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || !isNonEmptyString(data.name)) {
    errors.push('Item name is required');
  }

  if (!data.price || !isPositiveNumber(data.price)) {
    errors.push('Valid price is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
