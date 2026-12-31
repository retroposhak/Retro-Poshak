import mongoose from 'mongoose';
import { COLLECTIONS, COLOR_HEX, SIZES } from '../utils/constants.js';

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, enum: SIZES, required: true },
    colour: { type: String, required: true },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, default: '' },
  },
  { _id: true }
);

// NEW — structured, admin-editable "Product Details" rows
const detailSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },

    // Helps with sorting (Hoodies on top) and related products
    garmentType: { type: String, enum: ['Hoodie', 'T-Shirt'], default: 'T-Shirt' },

    price: { type: Number, required: true, min: 0 },
    compareAt: { type: Number, default: 0, min: 0 },

    images: { type: [String], default: [] },
    heroImage: { type: String, default: '' },
    colorImages: { type: Map, of: [String], default: {} },

    colors: { type: [String], default: [] },
    colorHex: { type: Map, of: String, default: {} },
    sizes: { type: [String], enum: SIZES, default: ['S', 'M', 'L', 'XL', 'XXL'] },
    variants: { type: [variantSchema], default: [] },

    categories: {
      type: [{ type: String, enum: COLLECTIONS }],
      default: [],
    },
    tags: { type: [String], default: [] },

    // NEW — admin-controlled spec rows rendered on Product Detail Page
    details: { type: [detailSchema], default: [] },

    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },

    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    soldCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.virtual('stock').get(function () {
  return this.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
});

productSchema.virtual('inStock').get(function () {
  return this.variants.some((v) => v.stock > 0);
});

productSchema.methods.hexFor = function (colour) {
  if (this.colorHex instanceof Map) return this.colorHex.get(colour) || COLOR_HEX[colour] || '#cccccc';
  return this.colorHex?.[colour] || COLOR_HEX[colour] || '#cccccc';
};

productSchema.index({ name: 'text', subtitle: 'text', description: 'text', tags: 'text' });
productSchema.index({ price: 1 });
productSchema.index({ categories: 1 });
productSchema.index({ isFeatured: 1, soldCount: -1 });
productSchema.index({ createdAt: -1 });

export const Product = mongoose.model('Product', productSchema);