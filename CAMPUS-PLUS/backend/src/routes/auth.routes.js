import { Router } from "express";
import { login, me, register, updateMe } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { requireCloudinaryConfig, upload } from "../upload.js";
import { prisma } from "../config/prisma.js";
const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, me);
router.patch("/me", authenticate, updateMe);
router.post("/profile/photo", authenticate, requireCloudinaryConfig, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Aucune photo reçue." });
    }
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl: req.file.path },
      select: { avatarUrl: true },
    });
    return res.json({ avatarUrl: user.avatarUrl });
  } catch (error) {
    return next(error);
  }
});
export default router;
