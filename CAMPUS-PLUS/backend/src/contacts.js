export function normalizeWhatsAppNumber(value) {
  if (!value) return null;
  const raw = String(value).trim();
  let raw = String(value).trim().replace(/[\s.\-()]/g, "");
if (/^[62]\d{8}$/.test(raw)) raw = "+237" + raw; // numéro camerounais sans indicatif

export function normalizeTikTokUsername(value) {
  if (!value) return null;
  const username = String(value).trim().replace(/^@+/, "");
  return /^[A-Za-z0-9._]{2,24}$/.test(username) ? username : null;
}

export function buildPublicContact({ whatsappNumber, tiktokUsername, showWhatsapp = true, showTiktok = true } = {}) {
  const normalizedPhone = showWhatsapp ? normalizeWhatsAppNumber(whatsappNumber) : null;
  const phone = normalizedPhone ? normalizedPhone.slice(1) : null;
  const username = showTiktok ? normalizeTikTokUsername(tiktokUsername) : null;
  return {
    whatsappUrl: phone ? `https://wa.me/${phone}` : null,
    tiktokUrl: username ? `https://www.tiktok.com/@${username}` : null,
  };
}
