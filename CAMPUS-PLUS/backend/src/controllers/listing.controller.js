import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { deleteCloudinaryImages, parseStoredImages } from "../upload.js";
import { buildPublicContact, normalizeWhatsAppNumber, normalizeFacebookUsername } from "../contacts.js";
import { getPageArgs } from "../pagination.js";
const listingSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(5000).optional().default(""),
  category: z.string().trim().min(1).max(80),
  location: z.string().trim().min(1).max(160),
});

const productSchema = listingSchema.extend({
  price: z.coerce.number().positive().max(9999999999),
});

const serviceSchema = listingSchema.extend({
  price: z.coerce.number().positive().max(9999999999),
});

const opportunitySchema = listingSchema.extend({
  organization: z.string().trim().min(1).max(160),
  companyWhatsappNumber: z.string().trim().max(20).optional().or(z.literal("")),
  companyFacebookUsername: z.string().trim().max(25).optional().or(z.literal("")),
  deadline: z.string().date(),
  category: z.enum(["Stage", "Emploi", "Projet", "Collaboration"]),
}).refine((data) => !data.companyWhatsappNumber || Boolean(normalizeWhatsAppNumber(data.companyWhatsappNumber)), {
  message: "Numéro WhatsApp de l’entreprise invalide.", path: ["companyWhatsappNumber"]
}).refine((data) => !data.companyFacebookUsername || Boolean(normalizeFacebookUsername(data.companyFacebookUsername)), {
  message: "Compte Facebook de l’entreprise invalide.", path: ["companyFacebookUsername"]
});

const opportunityType = {
  Stage: "INTERNSHIP",
  Emploi: "JOB",
  Projet: "PROJECT",
  Collaboration: "COLLABORATION",
};

const opportunityCategory = Object.fromEntries(
  Object.entries(opportunityType).map(([label, type]) => [type, label]),
);

function parseBody(schema, body, res) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0].message });
    return null;
  }
  return parsed.data;
}

function getImageAssets(req) {
  return (req.files ?? []).map((file) => ({
    url: file.path,
    publicId: file.filename,
  }));
}

function parseImageUrls(value) {
  return parseStoredImages(value).map((image) => image.url);
}

async function findOrCreateCategory(name, module) {
  return prisma.category.upsert({
    where: { name_module: { name, module } },
    update: { isActive: true },
    create: { name, module },
    select: { id: true, name: true },
  });
}

export async function listProducts(req, res, next) {
  try {
    const products = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: { category: { select: { name: true } }, owner: { select: { fullName: true, whatsappNumber: true, facebookUsername: true, showWhatsapp: true, showFacebook: true } } },
      orderBy: { createdAt: "desc" },
      ...getPageArgs(req.query),
    });
    return res.json({
      items: products.map((product) => ({
        id: product.id,
        title: product.title,
        description: product.description,
        category: product.category?.name ?? "Autre",
        location: product.location ?? "",
        price: Number(product.priceXaf),
        image: parseImageUrls(product.imageUrl)[0] ?? "",
        sellerName: product.owner.fullName,
        contact: buildPublicContact(product.owner),
      })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const data = parseBody(productSchema, req.body, res);
    if (!data) return;
    const images = getImageAssets(req);
    const category = await findOrCreateCategory(data.category, "MARKET");
    const product = await prisma.product.create({
      data: {
        ownerId: req.user.id,
        categoryId: category.id,
        title: data.title,
        description: data.description,
        priceXaf: data.price,
        location: data.location,
        status: "ACTIVE",
        imageUrl: images.length ? JSON.stringify(images) : null,
      },
    });
    return res.status(201).json({
      item: {
        ...data,
        id: product.id,
        images: images.map((image) => image.url),
        image: images[0]?.url ?? "",
        sellerName: req.user.fullName,
        contact: buildPublicContact(req.user),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listServices(req, res, next) {
  try {
    const services = await prisma.service.findMany({
      where: { status: "ACTIVE", isAvailable: true },
      include: {
        category: { select: { name: true } },
        owner: { select: { fullName: true, whatsappNumber: true, facebookUsername: true, showWhatsapp: true, showFacebook: true } },
      },
      orderBy: { createdAt: "desc" },
      ...getPageArgs(req.query),
    });
    return res.json({
      items: services.map((service) => ({
        id: service.id,
        title: service.title,
        description: service.description,
        category: service.category?.name ?? "Autre",
        location: service.location ?? "",
        name: service.owner.fullName,
        contact: buildPublicContact(service.owner),
        price: service.priceFromXaf === null ? null : Number(service.priceFromXaf),
        image: parseImageUrls(service.imageUrl)[0] ?? "",
      })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createService(req, res, next) {
  try {
    const data = parseBody(serviceSchema, req.body, res);
    if (!data) return;
    const images = getImageAssets(req);
    const category = await findOrCreateCategory(data.category, "SKILLS");
    const service = await prisma.service.create({
      data: {
        ownerId: req.user.id,
        categoryId: category.id,
        title: data.title,
        description: data.description,
        priceFromXaf: data.price,
        location: data.location,
        status: "ACTIVE",
        imageUrl: images.length ? JSON.stringify(images) : null,
      },
    });
    return res.status(201).json({
      item: {
        ...data,
        id: service.id,
        name: req.user.fullName,
        contact: buildPublicContact(req.user),
        images: images.map((image) => image.url),
        image: images[0]?.url ?? "",
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listOpportunities(req, res, next) {
  try {
    const opportunities = await prisma.opportunity.findMany({
      where: { status: "PUBLISHED" },
      include: { publisher: { select: { fullName: true, whatsappNumber: true, facebookUsername: true, showWhatsapp: true, showFacebook: true } } },
      orderBy: { createdAt: "desc" },
      ...getPageArgs(req.query),
    });
    return res.json({
      items: opportunities.map((opportunity) => ({
        id: opportunity.id,
        title: opportunity.title,
        description: opportunity.description,
        category: opportunityCategory[opportunity.type],
        location: opportunity.location ?? "",
        organization: opportunity.organization ?? "",
        publisherName: opportunity.publisher.fullName,
        publisherContact: buildPublicContact(opportunity.publisher),
        companyContact: buildPublicContact({ whatsappNumber: opportunity.companyWhatsappNumber, facebookUsername: opportunity.companyFacebookUsername }),
        deadline: opportunity.deadline?.toISOString().slice(0, 10) ?? "",
        image: parseImageUrls(opportunity.imageUrl)[0] ?? "",
      })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createOpportunity(req, res, next) {
  try {
    const data = parseBody(opportunitySchema, req.body, res);
    if (!data) return;
    const images = getImageAssets(req);
    const opportunity = await prisma.opportunity.create({
      data: {
        publisherId: req.user.id,
        title: data.title,
        organization: data.organization,
        companyWhatsappNumber: normalizeWhatsAppNumber(data.companyWhatsappNumber),
        companyFacebookUsername: normalizeFacebookUsername(data.companyFacebookUsername),
        description: data.description,
        type: opportunityType[data.category],
        location: data.location,
        deadline: new Date(`${data.deadline}T00:00:00.000Z`),
        status: "PUBLISHED",
        imageUrl: images.length ? JSON.stringify(images) : null,
      },
    });
    return res.status(201).json({
      item: {
        ...data,
        id: opportunity.id,
        publisherName: req.user.fullName,
        publisherContact: buildPublicContact(req.user),
        companyContact: buildPublicContact({ whatsappNumber: data.companyWhatsappNumber, facebookUsername: data.companyFacebookUsername }),
        images: images.map((image) => image.url),
        image: images[0]?.url ?? "",
      },
    });
  } catch (error) {
    return next(error);
  }
}



export async function getMyListings(req, res, next) {
  try {
    const userId = req.user.id;

    const [products, services, opportunities] = await Promise.all([
      prisma.product.findMany({
        where: { ownerId: userId },
        include: { category: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      }),

      prisma.service.findMany({
        where: { ownerId: userId },
        include: { category: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      }),

      prisma.opportunity.findMany({
        where: { publisherId: userId },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return res.json({
      products: products.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category?.name ?? "Autre",
        location: item.location ?? "",
        price: Number(item.priceXaf),
        status: item.status,
        images: parseImageUrls(item.imageUrl),
        createdAt: item.createdAt,
      })),

      services: services.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category?.name ?? "Autre",
        location: item.location ?? "",
        price: item.priceFromXaf === null
          ? null
          : Number(item.priceFromXaf),
        status: item.status,
        isAvailable: item.isAvailable,
        images: parseImageUrls(item.imageUrl),
        createdAt: item.createdAt,
      })),

      opportunities: opportunities.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        organization: item.organization,
        category: opportunityCategory[item.type],
        location: item.location ?? "",
        deadline: item.deadline?.toISOString().slice(0, 10) ?? "",
        status: item.status,
        images: parseImageUrls(item.imageUrl),
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

const ownedListingModels = {
  products: { model: prisma.product, ownerField: "ownerId" },
  services: { model: prisma.service, ownerField: "ownerId" },
  opportunities: { model: prisma.opportunity, ownerField: "publisherId" },
};

export async function deleteMyListing(req, res, next) {
  try {
    const listingConfig = ownedListingModels[req.params.resource];
    if (!listingConfig) {
      return res.status(404).json({ message: "Publication introuvable." });
    }

    const where = {
      id: req.params.id,
      [listingConfig.ownerField]: req.user.id,
    };
    const listing = await listingConfig.model.findFirst({
      where,
      select: { id: true, imageUrl: true },
    });
    if (!listing) {
      return res.status(404).json({ message: "Publication introuvable." });
    }

    await deleteCloudinaryImages(parseStoredImages(listing.imageUrl));
    const result = await listingConfig.model.deleteMany({ where });
    if (!result.count) {
      return res.status(404).json({ message: "Publication introuvable." });
    }
    return res.json({ message: "Publication et photos supprimées." });
  } catch (error) {
    return next(error);
  }
}

