
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { normalizeWhatsAppNumber, normalizeFacebookUsername } from "../contacts.js";

// Validation de l'inscription
const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères."),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().min(7).optional().or(z.literal("")),
  whatsappNumber: z.string().trim().min(8, "Le numéro WhatsApp international est obligatoire.").max(20),
  facebookUsername: z.string().trim().max(25).optional().or(z.literal("")),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères.")
}).refine(
  (data) => Boolean(data.email || data.phone),
  { message: "Renseigne une adresse e-mail ou un numéro de téléphone." }
).refine((data) => Boolean(normalizeWhatsAppNumber(data.whatsappNumber)), {
  message: "Entre un numéro WhatsApp valide avec son indicatif pays, par exemple +237 6XX XXX XXX.",
  path: ["whatsappNumber"]
}).refine((data) => !data.facebookUsername || Boolean(normalizeFacebookUsername(data.facebookUsername)), {
  message: "Nom d’utilisateur Facebook invalide.",
  path: ["facebookUsername"]
});

// Validation de la connexion
const loginSchema = z.object({
  identifier: z.string().trim().min(3),
  password: z.string().min(1)
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères."),
  email: z.union([z.string().trim().email("Adresse e-mail invalide."), z.literal("")]).nullable().optional(),
  phone: z.union([z.string().trim().min(7, "Numéro de téléphone invalide."), z.literal("")]).nullable().optional(),
  filiere: z.string().trim().max(100).optional(),
  whatsappNumber: z.string().trim().min(8).max(20),
  facebookUsername: z.string().trim().max(25).optional().or(z.literal("")),
  showWhatsapp: z.boolean().optional(),
  showFacebook: z.boolean().optional()
}).refine((data) => Boolean(normalizeWhatsAppNumber(data.whatsappNumber)), {
  message: "Entre un numéro WhatsApp valide avec son indicatif pays.",
  path: ["whatsappNumber"]
}).refine((data) => !data.facebookUsername || Boolean(normalizeFacebookUsername(data.facebookUsername)), {
  message: "Nom d’utilisateur Facebook invalide.",
  path: ["facebookUsername"]
});

// Création du JWT
function createToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

// Informations publiques de l'utilisateur
function publicUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    whatsappNumber: user.whatsappNumber || "",
    facebookUsername: user.facebookUsername || "",
    showWhatsapp: user.showWhatsapp ?? true,
    showFacebook: user.showFacebook ?? true,
    filiere: user.studyProgram || "",
    avatarUrl: user.avatarUrl || "",
    role: user.role
  };
}

// INSCRIPTION
export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0].message
      });
    }

    const { fullName, password } = parsed.data;
    const email = parsed.data.email || null;
    const phone = parsed.data.phone || null;
    const whatsappNumber = normalizeWhatsAppNumber(parsed.data.whatsappNumber);
    const facebookUsername = normalizeFacebookUsername(parsed.data.facebookUsername);

    const conditions = [];

    if (email) conditions.push({ email });
    if (phone) conditions.push({ phone });

    const existing = await prisma.user.findFirst({
      where: { OR: conditions }
    });

    if (existing) {
      return res.status(409).json({
        message: "Un compte utilise déjà cette adresse e-mail ou ce numéro."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        whatsappNumber,
        facebookUsername,
        passwordHash
      }
    });

    const token = createToken(user);

    return res.status(201).json({
      message: "Compte créé avec succès.",
      token,
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

// CONNEXION
export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Identifiant ou mot de passe invalide."
      });
    }

    const { identifier, password } = parsed.data;

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { phone: identifier }
        ]
      }
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        message: "Identifiant ou mot de passe incorrect."
      });
    }

    return res.json({
      message: "Connexion réussie.",
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

// UTILISATEUR CONNECTÉ
export async function me(req, res) {
  return res.json({
    user: req.user
  });
}

export async function updateMe(req, res, next) {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0].message
      });
    }

    const { fullName, email, phone, filiere, whatsappNumber, facebookUsername, showWhatsapp, showFacebook } = parsed.data;

    const conflicts = [];
    if (email) conflicts.push({ email });
    if (phone) conflicts.push({ phone });

    if (conflicts.length) {
      const existing = await prisma.user.findFirst({
        where: {
          OR: conflicts,
          NOT: { id: req.user.id }
        }
      });
      if (existing) {
        return res.status(409).json({
          message: "Cette adresse e-mail ou ce numéro appartient déjà à un autre compte."
        });
      }
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        fullName,
        email: email || null,
        phone: phone || null,
        studyProgram: filiere || null,
        whatsappNumber: normalizeWhatsAppNumber(whatsappNumber),
        facebookUsername: normalizeFacebookUsername(facebookUsername),
        ...(typeof showWhatsapp === "boolean" ? { showWhatsapp } : {}),
        ...(typeof showFacebook === "boolean" ? { showFacebook } : {})
      }
    });

    return res.json({
      message: "Profil mis à jour.",
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

