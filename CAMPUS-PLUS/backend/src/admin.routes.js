import { Router } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "./config/prisma.js";
import { authenticate } from "./middlewares/authenticate.js";

const router = Router();
const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];
const DAY = 24 * 60 * 60 * 1000;

async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Connexion requise." });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Session expirée. Reconnecte-toi." });
    }

    const id = payload.sub || payload.id || payload.userId;
    const user = id ? await prisma.user.findUnique({ where: { id } }) : null;
    if (!user) return res.status(401).json({ message: "Compte introuvable." });
    if (!ADMIN_ROLES.includes(user.role)) {
      return res.status(403).json({ message: "Accès réservé aux administrateurs." });
    }
    req.admin = user;
    next();
  } catch (error) {
    next(error);
  }
}

const models = {
  users: prisma.user,
  products: prisma.product,
  services: prisma.service,
  opportunities: prisma.opportunity
};

router.get("/me", authenticate, (req, res) => {
  res.json({
    admin: ADMIN_ROLES.includes(req.user.role),
    role: req.user.role
  });
});

router.use(requireAdmin);

router.get("/stats", async (req, res, next) => {
  try {
    const days = req.query.days === "30" ? 30 : 7;
    const now = Date.now();
    const since = new Date(now - days * DAY);
    const before = new Date(now - 2 * days * DAY);

    const totals = {};
    const recent = {};
    const previous = {};

    await Promise.all(
      Object.entries(models).map(async ([key, model]) => {
        const [total, last, prev] = await Promise.all([
          model.count(),
          model.count({ where: { createdAt: { gte: since } } }),
          model.count({ where: { createdAt: { gte: before, lt: since } } })
        ]);
        totals[key] = total;
        recent[key] = last;
        previous[key] = prev;
      })
    );

    const newUsers = await prisma.user.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true }
    });

    const buckets = new Map();
    for (let i = days - 1; i >= 0; i--) {
      buckets.set(new Date(now - i * DAY).toISOString().slice(0, 10), 0);
    }
    for (const { createdAt } of newUsers) {
      const key = createdAt.toISOString().slice(0, 10);
      if (buckets.has(key)) buckets.set(key, buckets.get(key) + 1);
    }

    res.json({
      days,
      totals,
      recent,
      previous,
      signups: [...buckets].map(([date, count]) => ({ date, count }))
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:resource", async (req, res, next) => {
  try {
    const { resource } = req.params;
    if (!models[resource]) return res.status(404).json({ message: "Section introuvable." });

    const search = String(req.query.search || "").trim().slice(0, 100);
    let items = [];

    if (resource === "users") {
      const rows = await prisma.user.findMany({
        where: search
          ? { OR: [{ fullName: { contains: search } }, { email: { contains: search } }, { phone: { contains: search } }] }
          : undefined,
        orderBy: { createdAt: "desc" },
        take: 100
      });
      items = rows.map((u) => ({
        id: u.id,
        title: u.fullName,
        subtitle: u.email || u.phone || "—",
        status: u.role,
        createdAt: u.createdAt
      }));
    }

    if (resource === "products") {
      const rows = await prisma.product.findMany({
        where: search ? { title: { contains: search } } : undefined,
        include: { owner: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 100
      });
      items = rows.map((p) => ({
        id: p.id,
        title: p.title,
        subtitle: `${Number(p.priceXaf).toLocaleString("fr-FR")} FCFA · ${p.owner.fullName}`,
        status: p.status,
        createdAt: p.createdAt
      }));
    }

    if (resource === "services") {
      const rows = await prisma.service.findMany({
        where: search ? { title: { contains: search } } : undefined,
        include: { owner: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 100
      });
      items = rows.map((s) => ({
        id: s.id,
        title: s.title,
        subtitle: s.owner.fullName,
        status: s.status,
        createdAt: s.createdAt
      }));
    }

    if (resource === "opportunities") {
      const rows = await prisma.opportunity.findMany({
        where: search ? { title: { contains: search } } : undefined,
        include: { publisher: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 100
      });
      items = rows.map((o) => ({
        id: o.id,
        title: o.title,
        subtitle: [o.organization, o.publisher.fullName].filter(Boolean).join(" · "),
        status: o.status,
        createdAt: o.createdAt
      }));
    }

    res.json({ items });
  } catch (error) {
    next(error);
  }
});

router.delete("/:resource/:id", async (req, res, next) => {
  try {
    const { resource, id } = req.params;
    const model = models[resource];
    if (!model) return res.status(404).json({ message: "Section introuvable." });

    if (resource === "users") {
      if (id === req.admin.id) {
        return res.status(400).json({ message: "Tu ne peux pas supprimer ton propre compte." });
      }
      const target = await prisma.user.findUnique({ where: { id } });
      if (!target) return res.status(404).json({ message: "Élément introuvable." });
      if (ADMIN_ROLES.includes(target.role) && req.admin.role !== "SUPER_ADMIN") {
        return res.status(403).json({ message: "Seul un super administrateur peut supprimer un administrateur." });
      }
    }

    const result = await model.deleteMany({ where: { id } });
    if (!result.count) return res.status(404).json({ message: "Élément introuvable." });

    res.json({ message: "Supprimé." });
  } catch (error) {
    next(error);
  }
});

export default router;
