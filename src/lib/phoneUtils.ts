/** Validates a 10-digit Indian mobile number (national format, no +91). */
export function isValidIndianPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}

/** Normalize phone from URL or user input — strips +91 prefix and non-digits. */
export function normalizePhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 10) return digits;
  return digits.slice(-10);
}

export function maskPhone(phone: string): string {
  if (phone.length !== 10) return phone;
  return `${phone.slice(0, 2)}******${phone.slice(-2)}`;
}
