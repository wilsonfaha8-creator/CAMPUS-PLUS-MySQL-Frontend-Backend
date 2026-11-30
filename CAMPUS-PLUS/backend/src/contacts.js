export function normalizeWhatsAppNumber(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw.startsWith("+") && !raw.startsWith("00")) return null;
  let digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
}

export function normalizeFacebookUsername(value) {
  if (!value) return null;
  const username = String(value).trim().replace(/^@+/, "");
  return /^[A-Za-z0-9._]{2,24}$/.test(username) ? username : null;
}

export function buildPublicContact({ whatsappNumber, facebookUsername, showWhatsapp = true, showFacebook = true } = {}) {
  const normalizedPhone = showWhatsapp ? normalizeWhatsAppNumber(whatsappNumber) : null;
  const phone = normalizedPhone ? normalizedPhone.slice(1) : null;
  const username = showFacebook ? normalizeFacebookUsername(facebookUsername) : null;
  return {
    whatsappUrl: phone ? `https://wa.me/${phone}` : null,
    facebookUrl: username ? `https://www.facebook.com/${username}` : null,
  };
}
