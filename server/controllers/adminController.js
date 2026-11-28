import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { Coupon } from '../models/Coupon.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ORDER_STATUS, COLOR_HEX } from '../utils/constants.js';
import { uploadToCloudinary } from '../middleware/upload.js';
import { restoreStock } from '../services/stockService.js';

/* ─────────────────────────────────────────────────────────────
   Helpers
   ───────────────────────────────────────────────────────────── */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

function slugify(name) {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function assertValidId(id) {
  if (!isValidObjectId(id)) {
    throw ApiError.badRequest('Invalid product id');
  }
}

const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

/**
 * Build variant rows for a product.
 * - If colours are provided, one row per colour × size.
 * - If NO colours are provided, create rows under a single fallback colour
 *   so the product always has inventory rows (fixes "can't add product").
 */
function buildVariants({ slug, colours, sizes, defaultStock, variantStocks }) {
  const finalColours = (colours && colours.length) ? colours : ['Default'];
  const finalSizes = (sizes && sizes.length) ? sizes : DEFAULT_SIZES;
  const stock = Math.max(0, Number(defaultStock ?? 8));
  const rows = [];

  for (const c of finalColours) {
    for (const s of finalSizes) {
      const key = `${c}|${s}`;
      const override = variantStocks && typeof variantStocks[key] === 'number'
        ? Math.max(0, variantStocks[key])
        : stock;
      rows.push({
        size: s,
        colour: c,
        stock: override,
        sku: `${slug}-${c}-${s}`.toLowerCase().replace(/\s+/g, '-'),
      });
    }
  }
  return { variants: rows, colours: finalColours, sizes: finalSizes };
}

/* ─────────────────────────────────────────────────────────────
   Stats
   ───────────────────────────────────────────────────────────── */
export const stats = asyncHandler(async (_req, res) => {
  const [revenueAgg, orderCount, customerCount, lowStock, recentOrders] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $in: ['confirmed', 'shipped', 'delivered'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.aggregate([
      { $unwind: '$variants' },
      { $match: { 'variants.stock': { $lte: 3 } } },
      { $group: { _id: '$_id', name: { $first: '$name' }, minStock: { $min: '$variants.stock' } } },
      { $sort: { minStock: 1 } },
      { $limit: 5 },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5).select('orderId total status createdAt'),
  ]);

  res.json({
    success: true,
    stats: {
      revenue: revenueAgg[0]?.total || 0,
      orders: orderCount,
      customers: customerCount,
      lowStock,
      recentOrders,
    },
  });
});

/* ─────────────────────────────────────────────────────────────
   Products
   ───────────────────────────────────────────────────────────── */
export const listProducts = asyncHandler(async (req, res) => {
  const { q = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (q.trim()) filter.name = new RegExp(q.trim(), 'i');

  const skip = (Math.max(1, Number(page)) - 1) * Math.min(50, Number(limit));
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    items,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');
  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const body = req.body;
  if (!body.name || !body.price) throw ApiError.badRequest('Name and price are required');

  const slug = body.slug?.trim() || slugify(body.name);
  const existing = await Product.findOne({ slug });
  if (existing) throw ApiError.conflict('A product with that name/slug already exists');

  const { variants, colours, sizes } = buildVariants({
    slug,
    colours: body.colors,
    sizes: body.sizes,
    defaultStock: body.defaultStock,
    variantStocks: body.variantStocks,
  });

  const product = await Product.create({
    name: body.name.trim(),
    slug,
    subtitle: body.subtitle || '',
    description: body.description || '',
    price: Number(body.price),
    compareAt: Number(body.compareAt || 0),
    images: body.images || [],
    heroImage: body.images?.[0] || '',
    colorImages: body.colorImages || {},
    colors: colours,
    colorHex: Object.fromEntries(
      colours.filter((c) => COLOR_HEX[c]).map((c) => [c, COLOR_HEX[c]])
    ),
    sizes,
    variants,
    categories: body.categories || [],
    isFeatured: !!body.isFeatured,
    isActive: body.isActive !== false,
  });

  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');

  const b = req.body;

  // ── Rename: also re-slugify + handle collisions ──
  if (b.name && b.name.trim() !== product.name) {
    const newSlug = slugify(b.name);
    if (newSlug !== product.slug) {
      const clash = await Product.findOne({ slug: newSlug, _id: { $ne: product._id } });
      if (clash) throw ApiError.conflict('Another product already uses that name');
      product.slug = newSlug;
    }
    product.name = b.name.trim();
  }

  if (b.subtitle !== undefined) product.subtitle = b.subtitle;
  if (b.description !== undefined) product.description = b.description;
  if (b.price !== undefined) product.price = Number(b.price);
  if (b.compareAt !== undefined) product.compareAt = Number(b.compareAt);

  // ── Arrays: use !== undefined so empty array still updates ──
  if (b.categories !== undefined) product.categories = b.categories;

  if (b.isFeatured !== undefined) product.isFeatured = !!b.isFeatured;
  if (b.isActive !== undefined) product.isActive = !!b.isActive;

  if (b.images !== undefined) {
    product.images = b.images;
    product.heroImage = b.images[0] || '';
  }
  if (b.colorImages !== undefined) product.colorImages = b.colorImages;

  // ── Variant stock updates (existing variants only) ──
  if (b.variantStocks && typeof b.variantStocks === 'object') {
    for (const v of product.variants) {
      const key = `${v.colour}|${v.size}`;
      if (typeof b.variantStocks[key] === 'number') {
        v.stock = Math.max(0, b.variantStocks[key]);
      }
    }
  }

  // ── If colours/sizes changed, rebuild the matrix (preserve existing stock) ──
  const coloursChanged = Array.isArray(b.colors) && b.colors.join('|') !== (product.colors || []).join('|');
  const sizesChanged = Array.isArray(b.sizes) && b.sizes.join('|') !== (product.sizes || []).join('|');

  if (coloursChanged || sizesChanged) {
    const oldStock = {};
    for (const v of product.variants) oldStock[`${v.colour}|${v.size}`] = v.stock;

    const nextColours = coloursChanged ? b.colors : product.colors;
    const nextSizes = sizesChanged ? b.sizes : product.sizes;

    const { variants } = buildVariants({
      slug: product.slug,
      colours: nextColours,
      sizes: nextSizes,
      defaultStock: b.defaultStock ?? 0,
      variantStocks: { ...oldStock, ...(b.variantStocks || {}) },
    });

    product.variants = variants;
    product.colors = nextColours;
    product.sizes = nextSizes;
    product.colorHex = Object.fromEntries(
      nextColours.filter((c) => COLOR_HEX[c]).map((c) => [c, COLOR_HEX[c]])
    );
  }

  await product.save();
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');
  await product.deleteOne();
  res.json({ success: true });
});

export const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw ApiError.badRequest('No files uploaded');
  }
  const urls = [];
  for (const file of req.files) {
    const result = await uploadToCloudinary(file.buffer);
    urls.push(result.secure_url);
  }
  res.json({ success: true, urls });
});

/* ─────────────────────────────────────────────────────────────
   Categories
   ───────────────────────────────────────────────────────────── */
export const listCategories = asyncHandler(async (_req, res) => {
  const cats = await Category.find().sort({ order: 1 });
  res.json({ success: true, categories: cats });
});

/* ─────────────────────────────────────────────────────────────
   Orders
   ───────────────────────────────────────────────────────────── */
export const listOrders = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('user', 'name email'),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!Object.values(ORDER_STATUS).includes(status)) {
    throw ApiError.badRequest('Invalid status');
  }

  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  if (order.status === status) {
    return res.json({ success: true, order });
  }

  if (status === 'cancelled' && ['confirmed', 'shipped'].includes(order.status)) {
    await restoreStock(
      order.items.map((i) => ({
        productId: i.product,
        size: i.size,
        colour: i.colour,
        quantity: i.quantity,
      }))
    );
  }

  order.status = status;
  order.statusHistory.push({ status, at: new Date(), note: 'Updated by admin' });
  await order.save();

  res.json({ success: true, order });
});

export const updateOrderTracking = asyncHandler(async (req, res) => {
  const { trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  order.trackingNumber = trackingNumber || '';
  await order.save();
  res.json({ success: true, order });
});

/* ─────────────────────────────────────────────────────────────
   Users
   ───────────────────────────────────────────────────────────── */
export const listUsers = asyncHandler(async (req, res) => {
  const { q = '', page = 1, limit = 20 } = req.query;
  const filter = { role: 'customer' };
  if (q.trim()) {
    filter.$or = [
      { name: new RegExp(q.trim(), 'i') },
      { email: new RegExp(q.trim(), 'i') },
    ];
  }
  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    users: users.map((u) => u.toSafeJSON()),
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

/* ─────────────────────────────────────────────────────────────
   Coupons
   ───────────────────────────────────────────────────────────── */
export const listCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const { code, description, type, value, minOrderValue, maxDiscount, usageLimit, perUserLimit, expiresAt, isActive } = req.body;
  if (!code || !type || value === undefined) {
    throw ApiError.badRequest('Code, type and value are required');
  }
  const exists = await Coupon.findOne({ code: code.toUpperCase() });
  if (exists) throw ApiError.conflict('Coupon with that code already exists');

  const coupon = await Coupon.create({
    code: code.toUpperCase().trim(),
    description: description || '',
    type,
    value: Number(value),
    minOrderValue: Number(minOrderValue || 0),
    maxDiscount: Number(maxDiscount || 0),
    usageLimit: Number(usageLimit || 0),
    perUserLimit: Number(perUserLimit || 1),
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    isActive: isActive !== false,
  });
  res.status(201).json({ success: true, coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw ApiError.notFound('Coupon not found');
  Object.assign(coupon, req.body);
  await coupon.save();
  res.json({ success: true, coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});