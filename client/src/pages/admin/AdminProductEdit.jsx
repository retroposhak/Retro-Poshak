import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, UploadCloud, X, Image as ImageIcon, Sparkles,
  Eye, EyeOff, IndianRupee, Package, Layers, Check,
  AlertTriangle, Plus, Tag, Palette, Ruler, FolderHeart,
  ListPlus, GripVertical, Trash2
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/formatCurrency';

const ALL_COLORS = [
  { name: 'Beige', hex: '#E6DEC8' },
  { name: 'Navy Blue', hex: '#1E293B' },
  { name: 'Black', hex: '#111111' },
  { name: 'Charcoal Grey', hex: '#4B5563' },
  { name: 'OffWhite', hex: '#FAF8F5' },
];
const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// Default rows for brand-new products
const DEFAULT_DETAILS = [
  { label: 'Fabric', value: 'Premium Heavyweight Cotton Blend' },
  { label: 'Fit', value: 'Oversized, Drop Shoulder' },
  { label: 'Care', value: 'Machine wash cold, inside out. Do not iron directly on the print.' },
  { label: 'Country of Origin', value: 'India' },
];

const resolveImage = (src) => {
  if (!src) return null;
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  const clean = String(src).replace(/^\/+/, '');
  return `/${clean}`;
};

export default function AdminProductEdit() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const [form, setForm] = useState({
    name: '',
    subtitle: '',
    description: '',
    price: '',
    compareAt: '',
    garmentType: 'T-Shirt',
    images: [],
    colors: [],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    categories: [],
    details: DEFAULT_DETAILS,
    isFeatured: false,
    isActive: true,
    defaultStock: 8,
    variantStocks: {},
  });

  useEffect(() => {
    adminService.categories().then(setCategories).catch(() => {});
    if (!isNew) {
      adminService.products
        .get(id)
        .then((p) => {
          const stocks = {};
          (p.variants || []).forEach((v) => {
            stocks[`${v.colour}|${v.size}`] = v.stock;
          });
          setForm({
            name: p.name || '',
            subtitle: p.subtitle || '',
            description: p.description || '',
            garmentType: p.garmentType || 'T-Shirt',
            price: p.price ?? '',
            compareAt: p.compareAt || '',
            images: p.images || [],
            colors: p.colors || [],
            sizes: p.sizes || ALL_SIZES,
            categories: p.categories || [],
            details: Array.isArray(p.details) && p.details.length ? p.details : DEFAULT_DETAILS,
            isFeatured: !!p.isFeatured,
            isActive: p.isActive !== false,
            defaultStock: 8,
            variantStocks: stocks,
          });
        })
        .catch((err) => toast.error(err.message || 'Failed to load product'))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const toggleColor = (c) =>
    setForm((f) => ({
      ...f,
      colors: f.colors.includes(c) ? f.colors.filter((x) => x !== c) : [...f.colors, c],
    }));

  const toggleSize = (s) =>
    setForm((f) => ({
      ...f,
      sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s],
    }));

  const toggleCategory = (slug) =>
    setForm((f) => ({
      ...f,
      categories: f.categories.includes(slug)
        ? f.categories.filter((x) => x !== slug)
        : [...f.categories, slug],
    }));

  // ── Detail row helpers ─────────────────────────────────────
  const updateDetail = (idx, key, value) =>
    setForm((f) => {
      const next = [...f.details];
      next[idx] = { ...next[idx], [key]: value };
      return { ...f, details: next };
    });

  const addDetail = () =>
    setForm((f) => ({ ...f, details: [...f.details, { label: '', value: '' }] }));

  const removeDetail = (idx) =>
    setForm((f) => ({ ...f, details: f.details.filter((_, i) => i !== idx) }));

  const moveDetail = (idx, dir) =>
    setForm((f) => {
      const next = [...f.details];
      const swap = idx + dir;
      if (swap < 0 || swap >= next.length) return f;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return { ...f, details: next };
    });

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = await adminService.products.uploadImages(files);
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
      toast.success(`${urls.length} image${urls.length > 1 ? 's' : ''} uploaded`);
    } catch (err) {
      toast.error(err.message || 'Upload failed. Check Cloudinary credentials.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (i) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));
    if (activeImageIdx >= i && activeImageIdx > 0) {
      setActiveImageIdx((prev) => Math.max(0, prev - 1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Product name is required');
    if (!form.price) return toast.error('Price is required');
    if (!form.sizes.length) return toast.error('Select at least one size');

    setSaving(true);
    try {
      const cleanDetails = form.details
        .map((d) => ({
          label: String(d.label || '').trim(),
          value: String(d.value || '').trim(),
        }))
        .filter((d) => d.label && d.value);

      const payload = {
        name: form.name.trim(),
        subtitle: form.subtitle,
        description: form.description,
        garmentType: form.garmentType,
        price: Number(form.price),
        compareAt: Number(form.compareAt || 0),
        images: form.images,
        colors: form.colors,
        sizes: form.sizes,
        categories: form.categories,
        details: cleanDetails,
        isFeatured: form.isFeatured,
        isActive: form.isActive,
        defaultStock: Number(form.defaultStock || 0),
        variantStocks: form.variantStocks,
      };

      if (isNew) {
        await adminService.products.create(payload);
        toast.success('Product created');
      } else {
        await adminService.products.update(id, payload);
        toast.success('Product updated');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const insights = useMemo(() => {
    const hasCompare = Number(form.compareAt) > Number(form.price) && Number(form.price) > 0;
    const discountPct = hasCompare
      ? Math.round(((Number(form.compareAt) - Number(form.price)) / Number(form.compareAt)) * 100)
      : 0;

    let totalStock = 0;
    if (!isNew) {
      const rows = form.colors.length ? form.colors : ['Default'];
      rows.forEach((c) => {
        form.sizes.forEach((s) => {
          totalStock += Number(form.variantStocks[`${c}|${s}`] || 0);
        });
      });
    } else {
      const variants = Math.max(1, (form.colors.length || 1) * (form.sizes.length || 1));
      totalStock = Number(form.defaultStock || 0) * variants;
    }

    return { discountPct, hasCompare, totalStock };
  }, [form, isNew]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 pb-20 max-w-6xl">
        <div className="h-6 w-32 bg-[#EBE4D8] rounded-lg" />
        <div className="h-12 w-64 bg-[#EBE4D8] rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
          <div className="space-y-6">
            <div className="h-64 rounded-3xl bg-[#EBE4D8]" />
            <div className="h-64 rounded-3xl bg-[#EBE4D8]" />
          </div>
          <div className="h-96 rounded-3xl bg-[#EBE4D8]" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-6xl pb-24"
    >
      {/* ── Top Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1A1715]/50 hover:text-[#b33a3a] transition-colors mb-3"
          >
            <ArrowLeft size={14} /> Back to products
          </Link>
          <h1 className="font-serif text-4xl lg:text-5xl text-[#1A1715] tracking-wide">
            {isNew ? 'New Product' : 'Edit Product'}
            <span className="text-[#b33a3a]">.</span>
          </h1>
          <p className="text-sm text-[#1A1715]/50 mt-1.5">
            {isNew
              ? 'Fill in the details below to add a new piece to your catalog.'
              : `Editing "${form.name || 'Untitled'}" · update details and inventory.`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-[#1A1715]/60 hover:text-[#1A1715] bg-[#FCFAF5] border border-[#1A1715]/10 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            form="product-edit-form"
            disabled={saving}
            className="btn-primary px-7 py-2.5 rounded-full text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#1A1715]/10"
          >
            {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
          </button>
        </div>
      </div>

      <form id="product-edit-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
        {/* ── LEFT COLUMN ── */}
        <div className="space-y-6">
          {/* 1. Basic Details */}
          <Section title="Basic Details" icon={Tag} subtitle="Name, garment type, pricing & story">
            <div>
              <Input
                label="Product Name *"
                placeholder="e.g. Oversized Retro Graphic Tee"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              {!isNew && (
                <p className="mt-1.5 text-[10px] text-[#1A1715]/40 italic">
                  Same name as another colour variant? That's fine — each variant keeps its own unique URL automatically.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/50">
                  Garment Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['T-Shirt', 'Hoodie'].map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setForm({ ...form, garmentType: type })}
                      className={`py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                        form.garmentType === type
                          ? 'bg-[#1A1715] text-[#F7F3EC] border-[#1A1715] shadow-sm'
                          : 'bg-[#F7F3EC] text-[#1A1715]/60 border-[#1A1715]/10 hover:border-[#1A1715]/30'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <Input
                label="Subtitle"
                placeholder="e.g. Heavyweight 240 GSM cotton"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>

            <Textarea
              label="Description"
              placeholder="Tell customers about the fabric, fit, wash care, and design story..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <Input
                label="Selling Price (₹) *"
                type="number"
                min="0"
                placeholder="999"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
              <Input
                label="Compare At (₹)"
                type="number"
                min="0"
                placeholder="1499 (optional)"
                value={form.compareAt}
                onChange={(e) => setForm({ ...form, compareAt: e.target.value })}
              />
            </div>

            {insights.discountPct > 0 && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                <Sparkles size={12} /> Customers save {insights.discountPct}% ({formatINR(Number(form.compareAt) - Number(form.price))})
              </div>
            )}
          </Section>

          {/* 2. Media Gallery */}
          <Section title="Media Gallery" icon={ImageIcon} subtitle="Upload photos or paste direct asset URLs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <AnimatePresence>
                {form.images.map((img, i) => (
                  <motion.div
                    key={`${img}-${i}`}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setActiveImageIdx(i)}
                    className={`relative group aspect-[4/5] rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                      activeImageIdx === i
                        ? 'border-[#b33a3a] ring-2 ring-[#b33a3a]/20'
                        : 'border-[#1A1715]/10 hover:border-[#1A1715]/30'
                    } bg-[#EBE4D8]`}
                  >
                    <img
                      src={resolveImage(img)}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.target.src =
                          'https://placehold.co/400x500/f4ede1/1a1715?text=Image+Missing';
                      }}
                    />
                    {i === 0 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#1A1715]/85 text-[#F7F3EC] text-[9px] font-bold uppercase tracking-wider backdrop-blur-sm">
                        Cover
                      </span>
                    )}
                    <div className="absolute inset-0 bg-[#1A1715]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(i);
                        }}
                        className="h-9 w-9 rounded-full bg-white text-[#b33a3a] shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
                        title="Remove image"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <label className="aspect-[4/5] flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#1A1715]/20 hover:border-[#b33a3a]/50 hover:bg-[#EBE4D8]/40 cursor-pointer transition-all text-[#1A1715]/50 hover:text-[#b33a3a] group">
                <div className="h-10 w-10 rounded-full bg-[#EBE4D8] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UploadCloud size={20} className={uploading ? 'animate-bounce' : ''} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest">
                  {uploading ? 'Uploading...' : 'Add Image'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            <div className="pt-1">
              <Input
                placeholder="...or paste direct image URL / path and press Enter"
                className="bg-[#F7F3EC]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = e.currentTarget.value.trim();
                    if (val) {
                      setForm((f) => ({ ...f, images: [...f.images, val] }));
                      e.currentTarget.value = '';
                      toast.success('Image added');
                    }
                  }
                }}
              />
            </div>
          </Section>

          {/* 3. Colours & Sizes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Section title="Available Colours" icon={Palette} subtitle="Click swatches to include">
              <div className="flex flex-wrap gap-2.5">
                {ALL_COLORS.map((c) => {
                  const selected = form.colors.includes(c.name);
                  return (
                    <button
                      type="button"
                      key={c.name}
                      onClick={() => toggleColor(c.name)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium border transition-all ${
                        selected
                          ? 'bg-[#1A1715] text-[#F7F3EC] border-[#1A1715] shadow-md'
                          : 'bg-[#F7F3EC] text-[#1A1715]/70 border-[#1A1715]/10 hover:border-[#1A1715]/30'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      {selected && <Check size={12} className="text-[#C8A97E]" />}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#1A1715]/45 mt-2">
                Leave empty for a single default colour variant.
              </p>
            </Section>

            <Section title="Available Sizes" icon={Ruler} subtitle="Select all offered sizes">
              <div className="flex flex-wrap gap-2.5">
                {ALL_SIZES.map((s) => {
                  const selected = form.sizes.includes(s);
                  return (
                    <button
                      type="button"
                      key={s}
                      onClick={() => toggleSize(s)}
                      className={`h-11 min-w-[54px] rounded-xl border text-xs font-bold uppercase tracking-wider transition-all ${
                        selected
                          ? 'bg-[#1A1715] text-[#F7F3EC] border-[#1A1715] shadow-md scale-105'
                          : 'bg-[#F7F3EC] text-[#1A1715]/60 border-[#1A1715]/10 hover:border-[#1A1715]/30'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </Section>
          </div>

          {/* 4. Inventory */}
          {isNew ? (
            <Section title="Initial Inventory" icon={Package} subtitle="Stock allocated per size/colour combination">
              <div className="max-w-xs">
                <Input
                  label="Default stock per variant"
                  type="number"
                  min="0"
                  value={form.defaultStock}
                  onChange={(e) => setForm({ ...form, defaultStock: Number(e.target.value) })}
                />
              </div>
              <p className="text-xs text-[#1A1715]/50">
                This will create <strong>{insights.totalStock}</strong> total units across your selected colours and sizes.
              </p>
            </Section>
          ) : (
            (form.colors.length > 0 || form.sizes.length > 0) && (
              <Section
                title="Inventory Matrix"
                icon={Layers}
                subtitle={`Total stock across matrix: ${insights.totalStock} units`}
              >
                <div className="overflow-x-auto rounded-2xl border border-[#1A1715]/10 shadow-sm">
                  <table className="w-full text-sm bg-[#F7F3EC]/50">
                    <thead className="bg-[#EBE4D8]/70 text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/60 border-b border-[#1A1715]/10">
                      <tr>
                        <th className="px-4 py-3.5 text-left">Colour</th>
                        {form.sizes.map((s) => (
                          <th key={s} className="px-4 py-3.5 text-left">
                            {s}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(form.colors.length ? form.colors : ['Default']).map((c) => (
                        <tr
                          key={c}
                          className="border-b border-[#1A1715]/5 last:border-0 hover:bg-white transition-colors"
                        >
                          <td className="px-4 py-3 font-medium text-[#1A1715] whitespace-nowrap">
                            {c}
                          </td>
                          {form.sizes.map((s) => {
                            const key = `${c}|${s}`;
                            const val = form.variantStocks[key] ?? 0;
                            return (
                              <td key={s} className="px-4 py-2.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={val}
                                  onChange={(e) =>
                                    setForm((f) => ({
                                      ...f,
                                      variantStocks: {
                                        ...f.variantStocks,
                                        [key]: Number(e.target.value),
                                      },
                                    }))
                                  }
                                  className={`w-20 rounded-lg px-2.5 py-1.5 text-sm font-medium outline-none border transition-colors ${
                                    val === 0
                                      ? 'bg-rose-50/60 border-rose-300/50 text-rose-700'
                                      : val < 5
                                      ? 'bg-amber-50/60 border-amber-300/50 text-amber-800'
                                      : 'bg-white border-[#1A1715]/15 text-[#1A1715] focus:border-[#1A1715]'
                                  }`}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>
            )
          )}

          {/* 5. Product Details — admin editable spec rows */}
          <Section
            title="Product Details"
            icon={ListPlus}
            subtitle="Specs shown on the storefront's 'Product Details' block — Fabric, Fit, Care, Origin..."
          >
            <div className="space-y-3">
              {form.details.length === 0 && (
                <p className="text-xs text-[#1A1715]/45 italic">
                  No detail rows yet. Add rows like "Fabric → 240 GSM cotton" — they'll render under Product Details on the storefront.
                </p>
              )}

              <AnimatePresence initial={false}>
                {form.details.map((d, idx) => (
                  <motion.div
                    key={idx}
                    layout
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-[24px_140px_1fr_72px] gap-2 items-center"
                  >
                    <div className="flex items-center justify-center text-[#1A1715]/25">
                      <GripVertical size={15} />
                    </div>

                    <input
                      type="text"
                      placeholder="Label (e.g. Fabric)"
                      value={d.label}
                      onChange={(e) => updateDetail(idx, 'label', e.target.value)}
                      className="bg-[#F7F3EC] border border-[#1A1715]/15 rounded-xl px-3 py-2 text-sm font-medium text-[#1A1715] outline-none focus:border-[#1A1715] focus:bg-white transition-colors placeholder:text-[#1A1715]/35"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. Premium Heavyweight Cotton Blend)"
                      value={d.value}
                      onChange={(e) => updateDetail(idx, 'value', e.target.value)}
                      className="bg-[#F7F3EC] border border-[#1A1715]/15 rounded-xl px-3 py-2 text-sm font-medium text-[#1A1715] outline-none focus:border-[#1A1715] focus:bg-white transition-colors placeholder:text-[#1A1715]/35"
                    />

                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => moveDetail(idx, -1)}
                        disabled={idx === 0}
                        title="Move up"
                        className="h-8 w-8 rounded-lg text-[#1A1715]/50 hover:bg-[#EBE4D8] hover:text-[#1A1715] disabled:opacity-25 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-base leading-none"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDetail(idx, 1)}
                        disabled={idx === form.details.length - 1}
                        title="Move down"
                        className="h-8 w-8 rounded-lg text-[#1A1715]/50 hover:bg-[#EBE4D8] hover:text-[#1A1715] disabled:opacity-25 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-base leading-none"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDetail(idx)}
                        title="Delete row"
                        className="h-8 w-8 rounded-lg text-[#b33a3a] hover:bg-[#b33a3a]/10 transition-colors flex items-center justify-center"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={addDetail}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[10px] font-bold uppercase tracking-wider hover:bg-[#b33a3a] transition-colors"
                >
                  <Plus size={13} /> Add Detail Row
                </button>
              </div>

              <p className="text-[10px] text-[#1A1715]/40 pt-2">
                Rows with an empty label or value are dropped when you save. Order is preserved.
              </p>
            </div>
          </Section>

          {/* 6. Collections & Visibility */}
          <Section
            title="Collections & Visibility"
            icon={FolderHeart}
            subtitle="Organize storefront categories and publishing status"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/50 mb-3">
                Collections
              </p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => {
                  const selected = form.categories.includes(c.slug);
                  return (
                    <button
                      type="button"
                      key={c.slug}
                      onClick={() => toggleCategory(c.slug)}
                      className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${
                        selected
                          ? 'bg-[#1A1715] text-[#F7F3EC] border-[#1A1715] shadow-md'
                          : 'bg-[#F7F3EC] text-[#1A1715]/70 border-[#1A1715]/10 hover:border-[#1A1715]/30'
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
                {categories.length === 0 && (
                  <p className="text-xs text-[#1A1715]/40 italic">No collections found.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#1A1715]/10">
              <label
                className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                  form.isActive
                    ? 'bg-emerald-50/60 border-emerald-400/30'
                    : 'bg-[#F7F3EC] border-[#1A1715]/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                      form.isActive
                        ? 'bg-emerald-500/15 text-emerald-700'
                        : 'bg-[#1A1715]/5 text-[#1A1715]/40'
                    }`}
                  >
                    {form.isActive ? <Eye size={18} /> : <EyeOff size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1A1715]">Visible in Store</p>
                    <p className="text-[11px] text-[#1A1715]/50">Customers can browse & buy</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-5 h-5 accent-[#1A1715] rounded cursor-pointer"
                />
              </label>

              <label
                className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                  form.isFeatured
                    ? 'bg-[#C8A97E]/15 border-[#C8A97E]/40'
                    : 'bg-[#F7F3EC] border-[#1A1715]/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                      form.isFeatured
                        ? 'bg-[#C8A97E]/25 text-[#8f6c2e]'
                        : 'bg-[#1A1715]/5 text-[#1A1715]/40'
                    }`}
                  >
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1A1715]">Feature on Homepage</p>
                    <p className="text-[11px] text-[#1A1715]/50">Highlight in curated showcase</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="w-5 h-5 accent-[#1A1715] rounded cursor-pointer"
                />
              </label>
            </div>
          </Section>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="sticky top-10 space-y-5 hidden lg:block">
          <div className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/50 flex items-center gap-1.5">
                <Sparkles size={12} className="text-[#b33a3a]" /> Live Card Preview
              </p>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1A1715]/40">
                Storefront
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#1A1715]/10 bg-[#F7F3EC]">
              <div className="relative aspect-[4/5] bg-[#EBE4D8] overflow-hidden">
                {form.images[activeImageIdx] || form.images[0] ? (
                  <img
                    src={resolveImage(form.images[activeImageIdx] || form.images[0])}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://placehold.co/400x500/f4ede1/1a1715?text=Preview';
                    }}
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center text-[#1A1715]/25 gap-2">
                    <ImageIcon size={36} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">No Image Yet</span>
                  </div>
                )}

                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  {form.isFeatured && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1A1715] text-[#F7F3EC] text-[9px] font-bold uppercase tracking-wider shadow-md">
                      <Sparkles size={9} /> Featured
                    </span>
                  )}
                  {!form.isActive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#b33a3a] text-white text-[9px] font-bold uppercase tracking-wider shadow-md">
                      <EyeOff size={9} /> Hidden
                    </span>
                  )}
                </div>

                {insights.discountPct > 0 && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#2c7a4a] text-white text-[10px] font-bold shadow-md">
                    −{insights.discountPct}%
                  </span>
                )}
              </div>

              <div className="p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/40">
                  {form.categories[0] || form.garmentType || 'Collection'}
                </p>
                <h3 className="font-serif text-lg text-[#1A1715] leading-tight mt-1 truncate">
                  {form.name || 'Product Title'}
                </h3>
                {form.subtitle && (
                  <p className="text-[11px] text-[#1A1715]/50 truncate mt-0.5">{form.subtitle}</p>
                )}

                <div className="mt-3 pt-3 border-t border-[#1A1715]/10 flex items-end justify-between">
                  <div>
                    <p className="font-serif text-xl text-[#1A1715] flex items-center gap-0.5">
                      <IndianRupee size={14} className="text-[#1A1715]/40" />
                      {form.price ? Number(form.price).toLocaleString('en-IN') : '0'}
                    </p>
                    {insights.hasCompare && (
                      <p className="text-[11px] text-[#1A1715]/40 line-through">
                        {formatINR(form.compareAt)}
                      </p>
                    )}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#EBE4D8] text-[9px] font-bold uppercase tracking-wider text-[#1A1715]/60">
                    {form.sizes.length} sizes
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <div className="p-3 rounded-xl bg-[#F7F3EC] border border-[#1A1715]/5">
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#1A1715]/40">Total Stock</p>
                <p className="font-serif text-lg text-[#1A1715] mt-0.5">{insights.totalStock} units</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F3EC] border border-[#1A1715]/5">
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#1A1715]/40">Detail Rows</p>
                <p className="font-serif text-lg text-[#1A1715] mt-0.5">
                  {form.details.filter((d) => d.label.trim() && d.value.trim()).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
}

// ── Subcomponents ────────────────────────────────────────────────

function Section({ title, icon: Icon, subtitle, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-[#FCFAF5] border border-[#1A1715]/10 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-[#1A1715]/10 pb-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="h-9 w-9 rounded-xl bg-[#EBE4D8]/70 text-[#1A1715]/70 flex items-center justify-center">
              <Icon size={17} />
            </div>
          )}
          <div>
            <h3 className="font-serif text-xl text-[#1A1715] leading-none">{title}</h3>
            {subtitle && <p className="text-xs text-[#1A1715]/50 mt-1">{subtitle}</p>}
          </div>
        </div>
      </div>
      {children}
    </motion.div>
  );
}

function Input({ label, className = '', ...rest }) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/50">
          {label}
        </label>
      )}
      <input
        className="w-full bg-[#F7F3EC] border border-[#1A1715]/15 rounded-xl px-4 py-2.5 text-sm font-medium text-[#1A1715] outline-none focus:border-[#1A1715] focus:bg-white transition-colors placeholder:text-[#1A1715]/35"
        {...rest}
      />
    </div>
  );
}

function Textarea({ label, ...rest }) {
  return (
    <div>
      <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-[#1A1715]/50">
        {label}
      </label>
      <textarea
        className="w-full bg-[#F7F3EC] border border-[#1A1715]/15 rounded-xl px-4 py-3 text-sm font-medium text-[#1A1715] outline-none focus:border-[#1A1715] focus:bg-white transition-colors placeholder:text-[#1A1715]/35 min-h-[104px] resize-y"
        {...rest}
      />
    </div>
  );
}