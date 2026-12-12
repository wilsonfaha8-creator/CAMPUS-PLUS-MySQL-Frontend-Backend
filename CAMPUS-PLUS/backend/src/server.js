import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";

import authRoutes from "./routes/auth.routes.js";
import listingRoutes from "./routes/listing.routes.js";
import adminRoutes from "./admin.routes.js";
import { prisma } from "./config/prisma.js";

// ==========================================
// 1. VERIFICATION DES VARIABLES
// ==========================================

const required = ["DATABASE_URL", "JWT_SECRET"];

const missing = required.filter(
  (key) => !process.env[key]
);

if (missing.length) {
  console.error(
    `Variables manquantes : ${missing.join(", ")}`
  );
  process.exit(1);
}

// ==========================================
// 2. INITIALISATION EXPRESS
// ==========================================

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(helmet());
app.use((req, _res, next) => {
  console.log("Requête :", req.method, req.url);
  next();
});

// ==========================================
// 3. CONFIGURATION CORS
// ==========================================

const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

const allowedOrigins = [
  ...defaultAllowedOrigins,
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean)
];

app.use(cors({
  origin(origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin.replace(/\/$/, ""))
    ) {
      return callback(null, true);
    }

    console.error("Origine CORS refusée :", origin);

    return callback(
      new Error("Origine non autorisée par CORS.")
    );
  }
}));

// ==========================================
// 4. MIDDLEWARES
// ==========================================

app.use(express.json({ limit: "8mb" }));

app.use(express.urlencoded({
  extended: true,
  limit: "8mb"
}));

// ==========================================
// 5. LIMITATION DES REQUETES
// ==========================================

app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      message: "Trop de tentatives. Réessaie plus tard."
    }
  })
);

// ==========================================
// 6. ROUTES DE VERIFICATION
// ==========================================

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "ok",
    app: "CAMPUS+ API",
    message: "Backend opérationnel"
  });
});

app.get("/healthz", (_req, res) => {
  res.status(200).send("ok");
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "CAMPUS+ API"
  });
});

// ==========================================
// 7. ROUTES PRINCIPALES
// ==========================================

app.use("/api/auth", authRoutes);

app.use("/api/listings", listingRoutes);

app.use("/api/admin", adminRoutes);

// ==========================================
// 8. ROUTE NON TROUVEE
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    message: "Route introuvable."
  });
});

// ==========================================
// 9. GESTION DES ERREURS
// ==========================================

app.use((error, _req, res, _next) => {
  console.error("Erreur serveur :", error);

  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Chaque image doit faire 5 Mo maximum."
        : "Impossible de traiter les fichiers envoyés.";

    return res.status(400).json({ message });
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      message: error.message
    });
  }

  if (
    error.message ===
    "Origine non autorisée par CORS."
  ) {
    return res.status(403).json({
      message: "Origine non autorisée."
    });
  }

  return res.status(500).json({
    message: "Erreur interne du serveur."
  });
});

// ==========================================
// 10. DEMARRAGE DU SERVEUR
// ==========================================

const port = Number(process.env.PORT || 3000);

const server = app.listen(port, "0.0.0.0", () => {
  console.log(
    `CAMPUS+ API démarrée sur le port ${port}`
  );

  console.log("Origines autorisées :", allowedOrigins);
});

// ==========================================
// 11. FERMETURE PROPRE
// ==========================================

async function shutdown() {
  console.log("Arrêt du serveur...");

  server.close(async () => {
    try {
      await prisma.$disconnect();
      console.log("Connexion MySQL fermée.");
      process.exit(0);
    } catch (error) {
      console.error(error);
      process.exit(1);
    }
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
