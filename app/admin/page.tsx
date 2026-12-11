'use client';

/**
 * app/admin/page.tsx — Lianne Perfume Admin Dashboard
 */

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  Check,
  ExternalLink,
  ImagePlus,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

/* ───────────────────────────── Types ───────────────────────────── */

type Category = 'Men' | 'Women' | 'Unisex';
type Tab = 'products' | 'orders' | 'promos';

interface Product {
  id: string | number;
  name: string;
  brand_house: string | null;
  concentration: string | null;
  category: Category | string | null;
  price: number | null;
  badge: string | null;
  description: string | null;
  top_notes: string | null;
  heart_notes: string | null;
  base_notes: string | null;
  image_url: string | null;
  created_at: string;
}

interface Order {
  id: string | number;
  customer_name: string | null;
  phone: string | null;
  email: string | null;
  delivery_address: string | null;
  items: unknown;
  total_amount: number | null;
  payment_method: string | null;
  status: 'pending' | 'paid' | string | null;
  created_at: string;
}

interface PromoCode {
  id: string | number;
  code: string;
  discount_percent: number;
  active: boolean | null;
  is_active: boolean | null;
  created_at?: string;
}

const CATEGORIES: Category[] = ['Men', 'Women', 'Unisex'];

const normalizeCategory = (cat: string | null | undefined): Category => {
  if (cat === 'Men' || cat === 'Women' || cat === 'Unisex') return cat;
  return 'Unisex';
};

/* ──────────────────────── Shared style tokens ──────────────────────── */

const inputCls =
  'w-full rounded-md border border-[#D4AF37]/25 bg-[#0A0A0A] px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50';
const labelCls =
  'mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF37]/80';
const goldBtn =
  'inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#B8962E] via-[#D4AF37] to-[#E6C65C] px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50';
const cardCls = 'rounded-xl border border-[#D4AF37]/20 bg-[#111111] p-5 sm:p-6';

const formatMoney = (n: number | null | undefined) =>
  n == null ? '—' : `TZS ${Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';

/* ───────────── Client-side image compression before upload ───────────── */

async function compressImage(file: File, maxDim = 1000, quality = 0.8): Promise<File> {
  if (!file.type.startsWith('image/')) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(file);

      ctx.drawImage(img, 0, 0, width, height);

      const useWebp = file.type === 'image/webp';
      const mimeType = useWebp ? 'image/webp' : 'image/jpeg';
      const ext = useWebp ? 'webp' : 'jpg';
      const baseName = file.name.replace(/\.[^/.]+$/, '');

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            return resolve(file);
          }
          resolve(new File([blob], `${baseName}.${ext}`, { type: mimeType }));
        },
        mimeType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/* ───────────────────────────── Page ───────────────────────────── */

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('products');

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
      </main>
    );
  }

  if (!session) return <LoginCard />;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'products', label: 'Products', icon: <Package className="h-4 w-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="h-4 w-4" /> },
    { id: 'promos', label: 'Promo Codes', icon: <Tag className="h-4 w-4" /> },
  ];

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white">
      <header className="sticky top-0 z-30 border-b border-[#D4AF37]/25 bg-black/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpeg" alt="Lianne Perfume" className="h-10 w-auto rounded-sm object-contain" />
            <span className="hidden text-xs uppercase tracking-[0.3em] text-[#D4AF37] sm:inline">Admin</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AF37]/40 px-3 py-2 text-xs font-medium uppercase tracking-wider text-[#D4AF37] transition hover:bg-[#D4AF37]/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Store
            </a>
            <button
              onClick={() => supabase.auth.signOut()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#D4AF37] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-black transition hover:brightness-110"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <nav className="mb-8 flex gap-1 overflow-x-auto border-b border-[#D4AF37]/20">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-5 py-3 text-sm font-medium uppercase tracking-wider transition ${
                tab === t.id
                  ? 'border-[#D4AF37] text-[#D4AF37]'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>

        {tab === 'products' && <ProductsTab />}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'promos' && <PromoCodesTab />}
      </div>
    </main>
  );
}

/* ───────────────────────────── Login ───────────────────────────── */

function LoginCard() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setSubmitting(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-2xl border border-[#D4AF37]/40 bg-black p-8 shadow-[0_0_60px_-15px_rgba(212,175,55,0.35)]"
      >
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpeg" alt="Lianne Perfume" className="h-16 w-auto object-contain" />
          <h1 className="text-lg font-light uppercase tracking-[0.35em] text-[#D4AF37]">Admin Access</h1>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
        </div>

        <div className="space-y-5">
          <div>
            <label className={labelCls} htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              placeholder="admin@lianneperfume.com"
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className={`${goldBtn} w-full`}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </div>
      </form>
    </main>
  );
}

/* ───────────────────────────── Products ───────────────────────────── */

interface ProductFormState {
  name: string;
  brand_house: string;
  concentration: string;
  category: Category;
  price: string;
  badge: string;
  description: string;
  top_notes: string;
  heart_notes: string;
  base_notes: string;
}

const emptyForm: ProductFormState = {
  name: '',
  brand_house: '',
  concentration: 'Eau de Parfum',
  category: 'Unisex',
  price: '',
  badge: '',
  description: '',
  top_notes: '',
  heart_notes: '',
  base_notes: '',
};

function productToForm(p: Product): ProductFormState {
  return {
    name: p.name ?? '',
    brand_house: p.brand_house ?? '',
    concentration: p.concentration ?? 'Eau de Parfum',
    category: normalizeCategory(p.category),
    price: p.price != null ? String(p.price) : '',
    badge: p.badge ?? '',
    description: p.description ?? '',
    top_notes: p.top_notes ?? '',
    heart_notes: p.heart_notes ?? '',
    base_notes: p.base_notes ?? '',
  };
}

function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<Product['id'] | null>(null);

  // Edit modal state
  const [editing, setEditing] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState<ProductFormState>(emptyForm);
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState<string | null>(null);
  const [editFileKey, setEditFileKey] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) setError(error.message);
    else setProducts((data as Product[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!editFile) {
      setEditPreview(null);
      return;
    }
    const url = URL.createObjectURL(editFile);
    setEditPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [editFile]);

  const setField = (key: keyof ProductFormState, value: string) =>
    setForm((f) => ({
      ...f,
      [key]: key === 'category' ? normalizeCategory(value) : value,
    }));

  const setEditField = (key: keyof ProductFormState, value: string) =>
    setEditForm((f) => ({
      ...f,
      [key]: key === 'category' ? normalizeCategory(value) : value,
    }));

  const uploadCompressed = async (rawFile: File): Promise<string> => {
    const compressed = await compressImage(rawFile);
    const safeName = compressed.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, compressed);
    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const priceNum = Number(form.price);
    if (!form.name.trim()) return setError('Product name is required.');
    if (!form.price || Number.isNaN(priceNum) || priceNum < 0) return setError('Enter a valid price.');

    setSaving(true);
    try {
      let imageUrl: string | null = null;
      if (file) {
        imageUrl = await uploadCompressed(file);
      }

      const { error: insertError } = await supabase.from('products').insert({
        name: form.name.trim(),
        brand_house: form.brand_house.trim() || null,
        concentration: form.concentration.trim() || 'Eau de Parfum',
        category: form.category,
        price: priceNum,
        badge: form.badge.trim() || null,
        description: form.description.trim() || null,
        top_notes: form.top_notes.trim() || null,
        heart_notes: form.heart_notes.trim() || null,
        base_notes: form.base_notes.trim() || null,
        image_url: imageUrl,
      });
      if (insertError) throw insertError;

      const addedName = form.name.trim();
      setForm(emptyForm);
      setFile(null);
      setFileKey((k) => k + 1);
      setSuccess(`"${addedName}" added to the collection.`);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setEditForm(productToForm(product));
    setEditFile(null);
    setEditFileKey((k) => k + 1);
    setEditError(null);
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setEditError(null);
    setSuccess(null);

    const priceNum = Number(editForm.price);
    if (!editForm.name.trim()) return setEditError('Product name is required.');
    if (!editForm.price || Number.isNaN(priceNum) || priceNum < 0) return setEditError('Enter a valid price.');

    setUpdating(true);
    try {
      let imageUrl = editing.image_url;
      if (editFile) {
        imageUrl = await uploadCompressed(editFile);
      }

      const { error: updateError } = await supabase
        .from('products')
        .update({
          name: editForm.name.trim(),
          brand_house: editForm.brand_house.trim() || null,
          concentration: editForm.concentration.trim() || 'Eau de Parfum',
          category: editForm.category,
          price: priceNum,
          badge: editForm.badge.trim() || null,
          description: editForm.description.trim() || null,
          top_notes: editForm.top_notes.trim() || null,
          heart_notes: editForm.heart_notes.trim() || null,
          base_notes: editForm.base_notes.trim() || null,
          image_url: imageUrl,
        })
        .eq('id', editing.id);

      if (updateError) throw updateError;

      setSuccess(`"${editForm.name.trim()}" updated.`);
      setEditing(null);
      setEditFile(null);
      await loadProducts();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not update product.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product.id);
    setError(null);
    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (error) setError(error.message);
    else await loadProducts();
    setDeletingId(null);
  };

  return (
    <div className="space-y-10">
      {/* Add form */}
      <section className={cardCls}>
        <h2 className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
          <Plus className="h-4 w-4" /> Add New Perfume
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className={labelCls}>Product Image (auto-compressed on upload)</label>
            <div className="flex items-center gap-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#D4AF37]/40 bg-black">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus className="h-7 w-7 text-[#D4AF37]/50" />
                )}
              </div>
              <input
                key={fileKey}
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-white/60 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#D4AF37] file:px-4 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-wider file:text-black hover:file:brightness-110"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Name</label>
              <input
                required
                className={inputCls}
                placeholder="Amber Musc"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Brand House</label>
              <input
                className={inputCls}
                placeholder="Ajmal"
                value={form.brand_house}
                onChange={(e) => setField('brand_house', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Concentration</label>
              <input
                className={inputCls}
                value={form.concentration}
                onChange={(e) => setField('concentration', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select
                className={inputCls}
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0A0A0A]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Price (TZS)</label>
              <input
                required
                type="number"
                min="0"
                step="1"
                className={inputCls}
                placeholder="200000"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Badge (optional)</label>
              <input
                className={inputCls}
                placeholder="Bestseller, New…"
                value={form.badge}
                onChange={(e) => setField('badge', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea
              rows={3}
              className={inputCls}
              placeholder="A warm, resinous signature scent…"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Top Notes</label>
              <input
                className={inputCls}
                placeholder="Bergamot, Saffron"
                value={form.top_notes}
                onChange={(e) => setField('top_notes', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Heart Notes</label>
              <input
                className={inputCls}
                placeholder="Rose, Oud"
                value={form.heart_notes}
                onChange={(e) => setField('heart_notes', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Base Notes</label>
              <input
                className={inputCls}
                placeholder="Amber, Musk"
                value={form.base_notes}
                onChange={(e) => setField('base_notes', e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
          )}
          {success && (
            <p className="rounded-md border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2 text-sm text-[#D4AF37]">
              {success}
            </p>
          )}

          <button type="submit" disabled={saving} className={goldBtn}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Add Perfume'}
          </button>
        </form>
      </section>

      {/* Existing list */}
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
          Existing Products ({products.length})
        </h2>

        {loading ? (
          <Spinner />
        ) : products.length === 0 ? (
          <Empty text="No products yet. Add your first perfume above." />
        ) : (
          <ul className="space-y-3">
            {products.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-4 rounded-xl border border-[#D4AF37]/15 bg-[#111111] p-3 sm:p-4"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#D4AF37]/25 bg-black sm:h-20 sm:w-20">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <ImagePlus className="h-5 w-5 text-[#D4AF37]/40" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-medium text-white">{p.name}</h3>
                    {p.badge && (
                      <span className="rounded-full bg-[#D4AF37] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-black">
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-white/50">
                    {p.brand_house || 'Unknown house'} · {normalizeCategory(p.category)}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#D4AF37]">{formatMoney(p.price)}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    disabled={deletingId === p.id}
                    className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-red-500 disabled:opacity-50"
                  >
                    {deletingId === p.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Edit ${editing.name}`}>
          <div className="absolute inset-0 bg-black/85" onClick={() => !updating && setEditing(null)} />
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D4AF37]/40 bg-[#111111] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#D4AF37]/20 pb-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
                <Pencil className="h-4 w-4" /> Edit {editing.name}
              </h3>
              <button
                onClick={() => setEditing(null)}
                disabled={updating}
                aria-label="Close edit modal"
                className="p-1 text-white/60 hover:text-[#D4AF37]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5">
              <div>
                <label className={labelCls}>Replace Image (optional — auto-compressed)</label>
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#D4AF37]/30 bg-black">
                    {editPreview || editing.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={editPreview ?? editing.image_url ?? ''}
                        alt={editForm.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus className="h-6 w-6 text-[#D4AF37]/40" />
                    )}
                  </div>
                  <input
                    key={editFileKey}
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEditFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm text-white/60 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#D4AF37] file:px-4 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-wider file:text-black hover:file:brightness-110"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Name</label>
                  <input
                    required
                    className={inputCls}
                    value={editForm.name}
                    onChange={(e) => setEditField('name', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Brand House</label>
                  <input
                    className={inputCls}
                    value={editForm.brand_house}
                    onChange={(e) => setEditField('brand_house', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Concentration</label>
                  <input
                    className={inputCls}
                    value={editForm.concentration}
                    onChange={(e) => setEditField('concentration', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Category</label>
                  <select
                    className={inputCls}
                    value={editForm.category}
                    onChange={(e) => setEditField('category', e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-[#0A0A0A]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Price (TZS)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    className={inputCls}
                    value={editForm.price}
                    onChange={(e) => setEditField('price', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Badge (optional)</label>
                  <input
                    className={inputCls}
                    placeholder="Bestseller, New…"
                    value={editForm.badge}
                    onChange={(e) => setEditField('badge', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editForm.description}
                  onChange={(e) => setEditField('description', e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Top Notes</label>
                  <input
                    className={inputCls}
                    value={editForm.top_notes}
                    onChange={(e) => setEditField('top_notes', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Heart Notes</label>
                  <input
                    className={inputCls}
                    value={editForm.heart_notes}
                    onChange={(e) => setEditField('heart_notes', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Base Notes</label>
                  <input
                    className={inputCls}
                    value={editForm.base_notes}
                    onChange={(e) => setEditField('base_notes', e.target.value)}
                  />
                </div>
              </div>

              {editError && (
                <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                  {editError}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  disabled={updating}
                  className="rounded-md border border-white/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white/70 hover:text-white"
                >
                  Cancel
                </button>
                <button type="submit" disabled={updating} className={goldBtn}>
                  {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {updating ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────────── Orders ───────────────────────────── */

function renderItems(items: unknown): string {
  if (items == null) return '—';
  let parsed: unknown = items;
  if (typeof items === 'string') {
    try {
      parsed = JSON.parse(items);
    } catch {
      return items;
    }
  }
  if (Array.isArray(parsed)) {
    return parsed
      .map((it) => {
        if (typeof it === 'string') return it;
        const o = it as Record<string, unknown>;
        const name = (o.name ?? o.title ?? o.product ?? 'Item') as string;
        const qty = (o.quantity ?? o.qty) as number | undefined;
        return qty ? `${name} × ${qty}` : name;
      })
      .join(', ');
  }
  return JSON.stringify(parsed);
}

function OrdersTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<Order['id'] | null>(null);

  const loadOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) setError(error.message);
    else setOrders((data as Order[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const toggleStatus = async (order: Order) => {
    const next = order.status === 'paid' ? 'pending' : 'paid';
    setUpdatingId(order.id);
    setError(null);
    const { error } = await supabase.from('orders').update({ status: next }).eq('id', order.id);
    if (error) setError(error.message);
    else setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: next } : o)));
    setUpdatingId(null);
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
        Orders ({orders.length})
      </h2>

      {error && (
        <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
      )}

      {orders.length === 0 ? (
        <Empty text="No orders yet." />
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => {
            const paid = o.status === 'paid';
            return (
              <li key={o.id} className={`${cardCls} space-y-4`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-medium text-white">{o.customer_name || 'Unnamed customer'}</p>
                    <p className="text-xs text-white/40">{formatDate(o.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-semibold text-[#D4AF37]">{formatMoney(o.total_amount)}</span>
                    <button
                      onClick={() => toggleStatus(o)}
                      disabled={updatingId === o.id}
                      title="Click to toggle status"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition disabled:opacity-50 ${
                        paid
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-black'
                          : 'border-white/25 bg-transparent text-white/70 hover:border-[#D4AF37] hover:text-[#D4AF37]'
                      }`}
                    >
                      {updatingId === o.id && <Loader2 className="h-3 w-3 animate-spin" />}
                      {paid ? 'Paid' : 'Pending'}
                    </button>
                  </div>
                </div>

                <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                  <Detail label="Phone" value={o.phone} />
                  <Detail label="Email" value={o.email} />
                  <Detail label="Delivery Address" value={o.delivery_address} />
                  <Detail label="Payment Method" value={o.payment_method} />
                  <div className="sm:col-span-2">
                    <Detail label="Items Ordered" value={renderItems(o.items)} />
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]/70">{label}</dt>
      <dd className="mt-0.5 break-words text-white/85">{value || '—'}</dd>
    </div>
  );
}

/* ───────────────────────────── Promo Codes ───────────────────────────── */

function PromoCodesTab() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [percent, setPercent] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<PromoCode['id'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPromos = useCallback(async () => {
    const { data, error } = await supabase.from('promo_codes').select('*');
    if (error) setError(error.message);
    else setPromos((data as PromoCode[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPromos();
  }, [loadPromos]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const pct = Number(percent);
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return setError('Enter a promo code.');
    if (Number.isNaN(pct) || pct <= 0 || pct > 100) return setError('Discount must be between 1 and 100.');

    setSaving(true);
    const { error } = await supabase.from('promo_codes').insert({
      code: cleanCode,
      discount_percent: pct,
      active: true,
      is_active: true,
    });
    if (error) setError(error.message);
    else {
      setCode('');
      setPercent('');
      await loadPromos();
    }
    setSaving(false);
  };

  const toggleActive = async (promo: PromoCode) => {
    const next = !(promo.is_active ?? promo.active ?? false);
    setTogglingId(promo.id);
    setError(null);
    const { error } = await supabase
      .from('promo_codes')
      .update({ active: next, is_active: next })
      .eq('id', promo.id);
    if (error) setError(error.message);
    else
      setPromos((prev) =>
        prev.map((p) => (p.id === promo.id ? { ...p, active: next, is_active: next } : p))
      );
    setTogglingId(null);
  };

  return (
    <div className="space-y-10">
      <section className={cardCls}>
        <h2 className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
          <Plus className="h-4 w-4" /> Create Promo Code
        </h2>
        <form onSubmit={handleCreate} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className={labelCls}>Code</label>
            <input
              className={`${inputCls} uppercase`}
              placeholder="LIANNE10"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <label className={labelCls}>Discount %</label>
            <input
              type="number"
              min="1"
              max="100"
              className={inputCls}
              placeholder="10"
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
            />
          </div>
          <button type="submit" disabled={saving} className={goldBtn}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create
          </button>
        </form>
        {error && (
          <p className="mt-4 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
          Promo Codes ({promos.length})
        </h2>

        {loading ? (
          <Spinner />
        ) : promos.length === 0 ? (
          <Empty text="No promo codes yet." />
        ) : (
          <ul className="space-y-3">
            {promos.map((p) => {
              const on = p.is_active ?? p.active ?? false;
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#D4AF37]/15 bg-[#111111] px-4 py-3.5"
                >
                  <div>
                    <p className="font-mono text-base font-semibold tracking-widest text-[#D4AF37]">{p.code}</p>
                    <p className="text-sm text-white/50">{p.discount_percent}% off</p>
                  </div>
                  <button
                    onClick={() => toggleActive(p)}
                    disabled={togglingId === p.id}
                    role="switch"
                    aria-checked={on}
                    className="flex items-center gap-3 disabled:opacity-50"
                  >
                    <span className={`text-xs font-semibold uppercase tracking-wider ${on ? 'text-[#D4AF37]' : 'text-white/40'}`}>
                      {on ? 'Active' : 'Inactive'}
                    </span>
                    <span
                      className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-[#D4AF37]' : 'bg-white/20'}`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-black transition-all ${
                          on ? 'left-[22px]' : 'left-0.5 !bg-white'
                        }`}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ───────────────────────────── Small helpers ───────────────────────────── */

function Spinner() {
  return (
    <div className="flex justify-center py-12">
      <Loader2 className="h-7 w-7 animate-spin text-[#D4AF37]" />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[#D4AF37]/25 py-12 text-center text-sm text-white/40">
      {text}
    </div>
  );
}