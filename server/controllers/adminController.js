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
import { syncOrderToShiprocket } from '../services/shiprocketService.js';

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

/**
 * Finds a slug that is guaranteed unique.
 * If baseSlug is taken (excluding excludeId), appends -2, -3, ...
 */
async function uniqueSlug(baseSlug, excludeId = null) {
  let candidate = baseSlug || 'product';
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const filter = { slug: candidate };
    if (excludeId) filter._id = { $ne: excludeId };
    const exists = await Product.exists(filter);
    if (!exists) return candidate;
    n += 1;
    candidate = `${baseSlug}-${n}`;
  }
}

/**
 * NEW — trims incoming details, drops rows with empty label or value.
 */
function cleanDetails(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((d) => ({
      label: String(d?.label || '').trim(),
      value: String(d?.value || '').trim(),
    }))
    .filter((d) => d.label && d.value);
}

const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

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

  const trimmedName = body.name.trim();
  const baseSlug = body.slug?.trim() || slugify(trimmedName);

  // Allow duplicate names — auto-suffix the slug if base is taken
  const finalSlug = await uniqueSlug(baseSlug);

  const { variants, colours, sizes } = buildVariants({
    slug: finalSlug,
    colours: body.colors,
    sizes: body.sizes,
    defaultStock: body.defaultStock,
    variantStocks: body.variantStocks,
  });

  const product = await Product.create({
    name: trimmedName,
    slug: finalSlug,
    subtitle: body.subtitle || '',
    description: body.description || '',
    garmentType: body.garmentType || 'T-Shirt',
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
    details: cleanDetails(body.details),        // NEW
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

  if (b.name && b.name.trim() !== product.name) {
    const trimmed = b.name.trim();
    const baseSlug = slugify(trimmed);

    if (baseSlug !== product.slug) {
      const taken = await Product.exists({
        slug: baseSlug,
        _id: { $ne: product._id },
      });
      product.slug = taken ? await uniqueSlug(baseSlug, product._id) : baseSlug;
    }
    product.name = trimmed;
  }

  if (b.subtitle !== undefined) product.subtitle = b.subtitle;
  if (b.description !== undefined) product.description = b.description;
  if (b.garmentType !== undefined) product.garmentType = b.garmentType;
  if (b.price !== undefined) product.price = Number(b.price);
  if (b.compareAt !== undefined) product.compareAt = Number(b.compareAt);

  if (b.categories !== undefined) product.categories = b.categories;
  if (b.isFeatured !== undefined) product.isFeatured = !!b.isFeatured;
  if (b.isActive !== undefined) product.isActive = !!b.isActive;

  // NEW — accept details update
  if (b.details !== undefined) {
    product.details = cleanDetails(b.details);
  }

  if (b.images !== undefined) {
    product.images = b.images;
    product.heroImage = b.images[0] || '';
  }
  if (b.colorImages !== undefined) product.colorImages = b.colorImages;

  if (b.variantStocks && typeof b.variantStocks === 'object') {
    for (const v of product.variants) {
      const key = `${v.colour}|${v.size}`;
      if (typeof b.variantStocks[key] === 'number') {
        v.stock = Math.max(0, b.variantStocks[key]);
      }
    }
  }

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

export const listCategories = asyncHandler(async (_req, res) => {
  const cats = await Category.find().sort({ order: 1 });
  res.json({ success: true, categories: cats });
});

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

export const syncOrderShiprocket = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  if (order.awbCode) {
    return res.json({ success: true, message: 'Already synced', awbCode: order.awbCode });
  }

  await syncOrderToShiprocket(order);

  const updated = await Order.findById(req.params.id);
  res.json({
    success: true,
    awbCode: updated.awbCode,
    courierName: updated.courierName,
    shipmentId: updated.shipmentId,
  });
});