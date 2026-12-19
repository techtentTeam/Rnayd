/**
 * SSOT Identity Normalization Utilities (Client & Server)
 * [CMD-2026-1129-PUBLISHER-QUOTA-CANONICAL-DEDUP-227]
 *
 * Canonicalizes email aliases (+tag, Gmail dot-insensitivity / googlemail.com)
 * and normalizes international phone formats (+970 599... vs 00970599...) to
 * prevent multi-account quota farming and contact-format bypasses.
 */

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

function toAsciiDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_INDIC_MAP[ch] ?? ch);
}

export function canonicalizeEmail(raw: string | undefined | null): string {
  const cleaned = (raw || '').trim().toLowerCase();
  if (!cleaned) return '';

  const atIndex = cleaned.indexOf('@');
  if (atIndex <= 0 || atIndex !== cleaned.lastIndexOf('@')) {
    return cleaned;
  }

  let local = cleaned.slice(0, atIndex);
  let domain = cleaned.slice(atIndex + 1);

  const plusIndex = local.indexOf('+');
  if (plusIndex !== -1) {
    local = local.slice(0, plusIndex);
  }

  if (domain === 'googlemail.com') {
    domain = 'gmail.com';
  }

  if (domain === 'gmail.com') {
    local = local.replace(/\./g, '');
  }

  return `${local}@${domain}`;
}

export function normalizePhoneDigits(raw: string | undefined | null): string {
  const ascii = toAsciiDigits((raw || '').trim());
  if (!ascii) return '';

  let digits = ascii.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  if (digits.length < 6) {
    return '';
  }

  return digits;
}
