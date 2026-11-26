import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";
import authRoutes from "./routes/auth.routes.js";
import listingRoutes from "./routes/listing.routes.js";
import { prisma } from "./config/prisma.js";
import adminRoutes from "./admin.routes.js";


const required = ["DATABASE_URL", "JWT_SECRET"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Variables manquantes dans backend/.env : ${missing.join(", ")}`);
  process.exit(1);
}


const app = express();
app.use(helmet());
const defaultAllowedOrigins = "http://localhost:5173,http://127.0.0.1:5173";
const allowedOrigins = (process.env.FRONTEND_URL || defaultAllowedOrigins)
  .split(",")
  .map((origin) => origin.trim());
if (process.env.NODE_ENV !== "production") {
  for (const origin of defaultAllowedOrigins.split(",")) {
    if (!allowedOrigins.includes(origin)) allowedOrigins.push(origin);
  }
}
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origine non autorisée par la configuration CORS."));
  }
}));
app.use(express.json({ limit: "8mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));
app.get("/", (req, res) => {
  res.json({ status: "ok", app: "CAMPUS+ API" });
});

app.get("/healthz", (req, res) => {
  res.status(200).send("ok");
});

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "CAMPUS+ API" }));
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/admin", adminRoutes);
app.use((req, res) => res.status(404).json({ message: "Route introuvable." }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Chaque image doit faire 5 Mo maximum."
      : "Impossible de traiter les fichiers envoyés.";
    return res.status(400).json({ message });
  }
  if (error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }
  return res.status(500).json({ message: "Erreur interne du serveur." });
});

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`CAMPUS+ API démarrée sur http://0.0.0.0:${port}`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
app.get('/', (req, res) => {
  res.status(200).send('CAMPUS+ API operationnelle');
});