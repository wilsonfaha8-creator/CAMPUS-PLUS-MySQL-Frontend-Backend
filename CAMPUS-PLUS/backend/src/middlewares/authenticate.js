import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

export async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Authentification requise." });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Session expirée ou invalide." });
  }

  if (typeof payload.sub !== "string") {
    return res.status(401).json({ message: "Session invalide." });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        whatsappNumber: true,
        facebookUsername: true,
        showWhatsapp: true,
        showFacebook: true,
        avatarUrl: true,
        studyProgram: true,
        role: true
      }
    });
    if (!user) return res.status(401).json({ message: "Session invalide." });
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
