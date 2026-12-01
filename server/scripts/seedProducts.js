import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { SIZES } from "../utils/constants.js";

const PRODUCTS = [
  // ── HOODIES (Winter Priority) ──
  {
    id: 1,
    name: "Womaniya Hoodie",
    garmentType: "Hoodie",
    subtitle: "For the queens of our childhood streets.",
    price: 1499,
    compareAt: 1999,
    colors: ["OffWhite"],
    colorHex: { OffWhite: "#e6d8c3" },
    categories: ["doston-ki-baithak", "ready-set-bachpan"],
    description: "A cozy oversized hoodie celebrating the women who shaped us.",
    folderName: "Womaniya Hoodie",
    images: ["OffWhite-2.png", "OffWhite-1.png"],
  },
  {
    id: 2,
    name: "Womaniya Hoodie",
    garmentType: "Hoodie",
    subtitle: "For the queens of our childhood streets.",
    price: 1499,
    compareAt: 1999,
    colors: ["Black"],
    colorHex: { Black: "#262220" },
    categories: ["doston-ki-baithak", "ready-set-bachpan"],
    description: "A cozy oversized hoodie celebrating the women who shaped us.",
    folderName: "Womaniya Hoodie",
    images: ["Black-1.png", "Black-2.png", "Black-3.png", "Black-4.png"],
  },
  {
    id: 3,
    name: "Retro Beats Hoodie",
    garmentType: "Hoodie",
    subtitle: "The soundtrack of our lives.",
    price: 1499,
    compareAt: 1999,
    colors: ["OffWhite"],
    colorHex: { OffWhite: "#e6d8c3" },
    categories: ["woh-gaane-woh-din"],
    description: "Heavyweight hoodie inspired by 90s music and street culture.",
    folderName: "Retro Beats Hoodie",
    images: ["OffWhite-1.png", "OffWhite-2.png", "OffWhite-3.png"],
  },
  {
    id: 4,
    name: "Retro Beats Hoodie",
    garmentType: "Hoodie",
    subtitle: "The soundtrack of our lives.",
    price: 1499,
    compareAt: 1999,
    colors: ["Black"],
    colorHex: { Black: "#262220" },
    categories: ["woh-gaane-woh-din"],
    description: "Heavyweight hoodie inspired by 90s music and street culture.",
    folderName: "Retro Beats Hoodie",
    images: ["Black-1.png", "Black-2.png", "Black-3.png", "Black-4.png"],
  },

  // ── T-SHIRTS ──
  {
    id: 5,
    name: "Khelo Cards",
    garmentType: "T-Shirt",
    subtitle: "The rivalry that made us best friends.",
    price: 1299,
    compareAt: 1699,
    colors: ["Black"],
    colorHex: { Black: "#262220" },
    categories: ["doston-ki-baithak", "gali-cricket", "ready-set-bachpan"],
    description: "For every mohalla that turned into a stadium.",
    folderName: "Khelo Cards",
    images: ["Black-1.png", "Black-2.png", "Black-3.png", "Black-4.png"],
  },
  {
    id: 6,
    name: "Khelo Cards",
    garmentType: "T-Shirt",
    subtitle: "The rivalry that made us best friends.",
    price: 1299,
    compareAt: 1699,
    colors: ["OffWhite"],
    colorHex: { OffWhite: "#e6d8c3" },
    categories: ["doston-ki-baithak", "gali-cricket", "ready-set-bachpan"],
    description: "For every mohalla that turned into a stadium.",
    folderName: "Khelo Cards",
    images: [
      "OffWhite-1.png",
      "OffWhite-2.png",
      "OffWhite-3.png",
      "OffWhite-4.png",
    ],
  },
  {
    id: 7,
    name: "Khelo Cards",
    garmentType: "T-Shirt",
    subtitle: "The rivalry that made us best friends.",
    price: 1299,
    compareAt: 1699,
    colors: ["Navy Blue"],
    colorHex: { "Navy Blue": "#3b4a63" },
    categories: ["doston-ki-baithak", "gali-cricket", "ready-set-bachpan"],
    description: "For every mohalla that turned into a stadium.",
    folderName: "Khelo Cards",
    images: ["Blue-1.png", "Blue-2.png", "Blue-3.png", "Blue-4.png"],
  },
  {
    id: 8,
    name: "Cycle ka Safar",
    garmentType: "T-Shirt",
    subtitle: "For every game that had a starting line.",
    price: 1299,
    compareAt: 1699,
    colors: ["OffWhite"],
    colorHex: { OffWhite: "#e6d8c3" },
    categories: [
      "ready-set-bachpan",
      "school-ka-vo-safar",
      "doston-ki-baithak",
      "gali-cricket",
    ],
    description:
      "Oversized heavyweight tee with a nostalgic gully-cricket graphic.",
    folderName: "Cycle ka Safar",
    images: [
      "OffWhite-1.png",
      "OffWhite-2.png",
      "OffWhite-3.png",
      "OffWhite-4.png",
    ],
  },
  {
    id: 9,
    name: "Cycle ka Safar",
    garmentType: "T-Shirt",
    subtitle: "For every game that had a starting line.",
    price: 1299,
    compareAt: 1699,
    colors: ["Black"],
    colorHex: { Black: "#262220" },
    categories: [
      "ready-set-bachpan",
      "school-ka-vo-safar",
      "doston-ki-baithak",
      "gali-cricket",
    ],
    description:
      "Oversized heavyweight tee with a nostalgic gully-cricket graphic.",
    folderName: "Cycle ka Safar",
    images: ["Black-1.png", "Black-2.png", "Black-3.png", "Black-4.png"],
  },
  {
    id: 10,
    name: "Cycle ka Safar",
    garmentType: "T-Shirt",
    subtitle: "For every game that had a starting line.",
    price: 1299,
    compareAt: 1699,
    colors: ["Navy Blue"],
    colorHex: { "Navy Blue": "#3b4a63" },
    categories: [
      "ready-set-bachpan",
      "school-ka-vo-safar",
      "doston-ki-baithak",
      "gali-cricket",
    ],
    description:
      "Oversized heavyweight tee with a nostalgic gully-cricket graphic.",
    folderName: "Cycle ka Safar",
    images: ["Blue-1.png", "Blue-2.png", "Blue-3.png", "Blue-4.png"],
  },
  {
    id: 11,
    name: "Barf Ka Gola",
    garmentType: "T-Shirt",
    subtitle: "Filed from the field of every summer evening.",
    price: 1299,
    compareAt: 1699,
    colors: ["Black"],
    colorHex: { Black: "#262220" },
    categories: ["gola-wale-ki-gali", "gali-cricket", "ready-set-bachpan"],
    description:
      "A tribute to the local grounds that hosted our greatest matches.",
    folderName: "Barf Ka Gola",
    images: ["Black-1.png", "Black-2.png", "Black-3.png"],
  },
  {
    id: 12,
    name: "Barf Ka Gola",
    garmentType: "T-Shirt",
    subtitle: "Filed from the field of every summer evening.",
    price: 1299,
    compareAt: 1699,
    colors: ["OffWhite"],
    colorHex: { OffWhite: "#e6d8c3" },
    categories: ["gola-wale-ki-gali", "gali-cricket", "ready-set-bachpan"],
    description:
      "A tribute to the local grounds that hosted our greatest matches.",
    folderName: "Barf Ka Gola",
    images: ["OffWhite-1.png", "OffWhite-2.png", "OffWhite-3.png"],
  },
  {
    id: 13,
    name: "Barf Ka Gola",
    garmentType: "T-Shirt",
    subtitle: "Filed from the field of every summer evening.",
    price: 1299,
    compareAt: 1699,
    colors: ["Navy Blue"],
    colorHex: { "Navy Blue": "#3b4a63" },
    categories: ["gola-wale-ki-gali", "gali-cricket", "ready-set-bachpan"],
    description:
      "A tribute to the local grounds that hosted our greatest matches.",
    folderName: "Barf Ka Gola",
    images: ["Blue-1.png", "Blue-2.png", "Blue-3.png"],
  },
  {
    id: 14,
    name: "Car & Chai ki tapri",
    garmentType: "T-Shirt",
    subtitle: "Conversations that fixed everything.",
    price: 1399,
    compareAt: 1799,
    colors: ["OffWhite"],
    colorHex: { OffWhite: "#e6d8c3" },
    categories: [
      "ek-chai-hazaar-kisse",
      "woh-lambi-calls",
      "doston-ki-baithak",
      "woh-gaane-woh-din",
    ],
    description: "A relaxed-fit tee with a nostalgic cutting-chai graphic.",
    folderName: "Car-and-Chai-ki-tapri",
    images: [
      "OffWhite-1.png",
      "OffWhite-2.png",
      "OffWhite-3.png",
      "OffWhite-4.png",
    ],
  },
  {
    id: 15,
    name: "Car & Chai ki tapri",
    garmentType: "T-Shirt",
    subtitle: "Conversations that fixed everything.",
    price: 1399,
    compareAt: 1799,
    colors: ["Black"],
    colorHex: { Black: "#262220" },
    categories: [
      "ek-chai-hazaar-kisse",
      "woh-lambi-calls",
      "doston-ki-baithak",
      "woh-gaane-woh-din",
    ],
    description: "A relaxed-fit tee with a nostalgic cutting-chai graphic.",
    folderName: "Car-and-Chai-ki-tapri",
    images: ["Black-1.png", "Black-2.png", "Black-3.png", "Black-4.png"],
  },
  {
    id: 16,
    name: "Car & Chai ki tapri",
    garmentType: "T-Shirt",
    subtitle: "Conversations that fixed everything.",
    price: 1399,
    compareAt: 1799,
    colors: ["Navy Blue"],
    colorHex: { "Navy Blue": "#3b4a63" },
    categories: [
      "ek-chai-hazaar-kisse",
      "woh-lambi-calls",
      "doston-ki-baithak",
      "woh-gaane-woh-din",
    ],
    description: "A relaxed-fit tee with a nostalgic cutting-chai graphic.",
    folderName: "Car-and-Chai-ki-tapri",
    images: ["Blue-1.png", "Blue-2.png", "Blue-3.png", "Blue-4.png"],
  },
];

const CATEGORIES = [
  {
    slug: "gola-wale-ki-gali",
    label: "Gola Wale Ki Gali",
    tagline: "Summer, ice and colours",
    image: "assets/images/shopbystory/golawalekigali.jpeg",
    order: 1,
  },
  {
    slug: "school-ka-vo-safar",
    label: "School Ka Vo Safar",
    tagline: "Uniforms, tiffins, first friends",
    image: "assets/images/shopbystory/schoolkavosafar.jpeg",
    order: 2,
  },
  {
    slug: "doston-ki-baithak",
    label: "Doston Ki Baithak",
    tagline: "Where everything made sense",
    image: "assets/images/shopbystory/dostonkibaithak.jpeg",
    order: 3,
  },
  {
    slug: "ek-chai-hazaar-kisse",
    label: "Ek Chai, Hazaar Kisse",
    tagline: "Cutting chai, endless stories",
    image: "assets/images/shopbystory/ekchaihazaarkisse.jpeg",
    order: 4,
  },
  {
    slug: "woh-lambi-calls",
    label: "Woh Lambi Calls",
    tagline: "When conversations were longer",
    image: "assets/images/shopbystory/wohlambicalls.jpeg",
    order: 5,
  },
  {
    slug: "gali-cricket",
    label: "Gali Cricket",
    tagline: "The stadium was our street",
    image: "assets/images/shopbystory/galicricket.jpeg",
    order: 6,
  },
  {
    slug: "ready-set-bachpan",
    label: "Ready, Set, Bachpan!",
    tagline: "Playgrounds and endless energy",
    image: "assets/images/shopbystory/readysetbachpan.jpeg",
    order: 7,
  },
  {
    slug: "woh-gaane-woh-din",
    label: "Woh Gaane, Woh Din",
    tagline: "The soundtrack of our childhood",
    image: "assets/images/shopbystory/wohgaanewohdin.jpeg",
    order: 8,
  },
];

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function seedProducts({ reset = true } = {}) {
  if (reset) {
    await Product.deleteMany({});
    await Category.deleteMany({});
    console.log("[seed] Cleared products + categories");
  }

  await Category.insertMany(CATEGORIES);
  console.log(`[seed] Inserted ${CATEGORIES.length} categories`);

  const docs = PRODUCTS.map((p) => {
    const variants = [];
    const availableSizes = SIZES.filter((s) => s !== "XS");

    for (const colour of p.colors) {
      for (const size of availableSizes) {
        variants.push({
          size,
          colour,
          stock: 8,
          sku: `${slugify(p.name)}-${colour.replace(/\s+/g, "").toLowerCase()}-${size}`,
        });
      }
    }

    const baseFolder = `assets/images/products/${p.folderName}/Website_Shop/`;
    const formattedImages = p.images.map((img) => `${baseFolder}${img}`);

    const colorSuffix = p.colors[0].replace(/\s+/g, "-").toLowerCase();
    const uniqueSlug = `${slugify(p.name)}-${colorSuffix}`;

    return {
      name: p.name,
      slug: uniqueSlug,
      subtitle: p.subtitle,
      description: p.description,
      garmentType: p.garmentType,
      price: p.price,
      compareAt: p.compareAt,
      images: formattedImages,
      heroImage: formattedImages[0],
      colorImages: { [p.colors[0]]: formattedImages },
      colors: p.colors,
      colorHex: p.colorHex,
      sizes: availableSizes,
      variants,
      categories: p.categories,
      isFeatured: true,
      soldCount: 0,
    };
  });

  const inserted = await Product.insertMany(docs);
  console.log(`[seed] Inserted ${inserted.length} products`);

  inserted.forEach((p) => {
    console.log(
      `        · [${p.garmentType}] ${p.name} (${p.colors[0]}) — Slug: ${p.slug}`,
    );
  });

  return { products: inserted.length, categories: CATEGORIES.length };
}

if (
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith("seedProducts.js")
) {
  (async () => {
    try {
      const { connectDB, disconnectDB } = await import("../config/db.js");
      await connectDB();
      await seedProducts({ reset: true });
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error("[seed:products] Failed:", err);
      process.exit(1);
    }
  })();
}
