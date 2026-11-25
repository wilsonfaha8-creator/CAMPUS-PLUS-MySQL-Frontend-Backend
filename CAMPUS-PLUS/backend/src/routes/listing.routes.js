
import { Router } from "express";

import {
  createOpportunity,
  createProduct,
  createService,
  deleteMyListing,
  listOpportunities,
  listProducts,
  listServices,
  getMyListings,
} from "../controllers/listing.controller.js";

import { authenticate } from "../middlewares/authenticate.js";
import { requireCloudinaryConfig, upload } from "../upload.js";
const router = Router();

// Publications personnelles
router.get("/mine", authenticate, getMyListings);
router.delete("/:resource/:id", authenticate, deleteMyListing);

// Produits
router.get("/products", listProducts);
router.post("/products", authenticate, requireCloudinaryConfig, upload.array("images", 5), createProduct);

// Services
router.get("/services", listServices);
router.post("/services", authenticate, requireCloudinaryConfig, upload.array("images", 5), createService);

// Opportunités
router.get("/opportunities", listOpportunities);
router.post("/opportunities", authenticate, requireCloudinaryConfig, upload.array("images", 5), createOpportunity);

export default router;

