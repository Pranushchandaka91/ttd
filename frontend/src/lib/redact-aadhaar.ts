/** Any run of 12 digits (with optional spaces or dashes) becomes XXXX-XXXX-1234. Defence in depth: the server never sends one. */
export const redactAadhaar = (text: string) =>
  text.replace(/\b\d{4}[ -]?\d{4}[ -]?(\d{4})\b/g, 'XXXX-XXXX-$1')
