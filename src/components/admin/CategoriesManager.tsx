'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteCategoryAction,
  deleteSubcategoryAction,
  reorderCategoriesAction,
  saveCategoryAction,
  saveSubcategoryAction,
} from '@/app/actions/admin';
import type { PortfolioCategory, PortfolioSubcategory, PublishStatus } from '@/lib/types';
import { cn, getStatusBadgeClasses, slugify } from '@/lib/utils';
import { MediaPickerModal } from './MediaPickerModal';

interface CategoriesManagerProps {
  initialCategories: PortfolioCategory[];
}

export function CategoriesManager({ initialCategories }: CategoriesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState<string | null>(initialCategories[0]?.id ?? null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<PortfolioCategory | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    slug: '',
    index_label: '01',
    description: '',
    cover_image_url: '',
    cover_alt: '',
    is_visible: true,
    status: 'draft' as PublishStatus,
    sort_order: 0,
  });

  // Subcategory modal state
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<PortfolioSubcategory | null>(null);
  const [subForm, setSubForm] = useState({
    category_id: '',
    name: '',
    slug: '',
    description: '',
    cover_image_url: '',
    cover_alt: '',
    is_visible: true,
    status: 'draft' as PublishStatus,
    sort_order: 0,
  });

  // Media picker target
  const [pickerTarget, setPickerTarget] = useState<'category' | 'subcategory' | null>(null);

  const openNewCategory = () => {
    setEditingCat(null);
    const nextIdx = initialCategories.length + 1;
    setCatForm({
      name: '',
      slug: '',
      index_label: String(nextIdx).padStart(2, '0'),
      description: '',
      cover_image_url: '',
      cover_alt: '',
      is_visible: true,
      status: 'draft',
      sort_order: nextIdx,
    });
    setCatModalOpen(true);
  };

  const openEditCategory = (cat: PortfolioCategory) => {
    setEditingCat(cat);
    setCatForm({
      name: cat.name,
      slug: cat.slug,
      index_label: cat.index_label,
      description: cat.description,
      cover_image_url: cat.cover_image_url || '',
      cover_alt: cat.cover_alt || '',
      is_visible: cat.is_visible,
      status: cat.status,
      sort_order: cat.sort_order,
    });
    setCatModalOpen(true);
  };

  const openNewSubcategory = (categoryId: string, existingCount: number) => {
    setEditingSub(null);
    setSubForm({
      category_id: categoryId,
      name: '',
      slug: '',
      description: '',
      cover_image_url: '',
      cover_alt: '',
      is_visible: true,
      status: 'draft',
      sort_order: existingCount + 1,
    });
    setSubModalOpen(true);
  };

  const openEditSubcategory = (sub: PortfolioSubcategory) => {
    setEditingSub(sub);
    setSubForm({
      category_id: sub.category_id,
      name: sub.name,
      slug: sub.slug,
      description: sub.description,
      cover_image_url: sub.cover_image_url || '',
      cover_alt: sub.cover_alt || '',
      is_visible: sub.is_visible,
      status: sub.status,
      sort_order: sub.sort_order,
    });
    setSubModalOpen(true);
  };

  const handleSaveCategory = (overrideStatus?: PublishStatus) => {
    startTransition(async () => {
      const payload = {
        ...catForm,
        status: overrideStatus ?? catForm.status,
        slug: catForm.slug || slugify(catForm.name),
      };
      const res = await saveCategoryAction(editingCat?.id ?? null, payload);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }
      setFeedback({ type: 'ok', text: res.message });
      setCatModalOpen(false);
      router.refresh();
    });
  };

  const handleSaveSubcategory = (overrideStatus?: PublishStatus) => {
    startTransition(async () => {
      const payload = {
        ...subForm,
        status: overrideStatus ?? subForm.status,
        slug: subForm.slug || slugify(subForm.name),
      };
      const res = await saveSubcategoryAction(editingSub?.id ?? null, payload);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }
      setFeedback({ type: 'ok', text: res.message });
      setSubModalOpen(false);
      router.refresh();
    });
  };

  const moveCategory = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= initialCategories.length) return;
    const ids = initialCategories.map((c) => c.id);
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    startTransition(async () => {
      const res = await reorderCategoriesAction(ids);
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      router.refresh();
    });
  };

  const toggleVisibility = (cat: PortfolioCategory) => {
    startTransition(async () => {
      const res = await saveCategoryAction(cat.id, {
        name: cat.name,
        slug: cat.slug,
        index_label: cat.index_label,
        description: cat.description,
        cover_image_url: cat.cover_image_url || '',
        cover_alt: cat.cover_alt,
        is_visible: !cat.is_visible,
        status: cat.status,
        sort_order: cat.sort_order,
      });
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      router.refresh();
    });
  };

  const handleDeleteCategory = (cat: PortfolioCategory) => {
    if (!window.confirm(`Delete category "${cat.name}" and its subcategories?`)) return;
    startTransition(async () => {
      const res = await deleteCategoryAction(cat.id);
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      router.refresh();
    });
  };

  const handleDeleteSub = (sub: PortfolioSubcategory) => {
    if (!window.confirm(`Delete subcategory "${sub.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteSubcategoryAction(sub.id);
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.22em] text-[#B7F36B]">
            Folder Architecture
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#F5F4EF]">
            Categories &amp; Subcategories
          </h1>
        </div>
        <button
          type="button"
          onClick={openNewCategory}
          className="inline-flex items-center gap-2 rounded-full bg-[#B7F36B] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#111318] hover:bg-[#c5f882]"
        >
          <Plus className="h-4 w-4" />
          New Category
        </button>
      </div>

      {feedback && (
        <div
          className={cn(
            'flex items-center justify-between rounded-md border px-4 py-2.5 text-xs',
            feedback.type === 'ok'
              ? 'border-[#B7F36B]/30 bg-[#B7F36B]/10 text-[#B7F36B]'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          )}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="space-y-4">
        {initialCategories.map((cat, idx) => {
          const isOpen = expanded === cat.id;
          const subs = cat.subcategories ?? [];

          return (
            <div
              key={cat.id}
              className="overflow-hidden rounded-lg border border-[#F5F4EF]/10 bg-[#191D24]"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : cat.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/12 bg-[#111318] text-[#A3A7B0] hover:text-[#B7F36B]"
                    aria-label="Toggle subcategories"
                  >
                    {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>

                  {cat.cover_image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cat.cover_image_url}
                      alt={cat.cover_alt || cat.name}
                      className="hidden h-12 w-16 rounded-sm object-cover sm:block"
                    />
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-editorial text-xl text-[#B7F36B]">
                        {cat.index_label}
                      </span>
                      <h2 className="font-display text-lg font-semibold text-[#F5F4EF]">
                        {cat.name}
                      </h2>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em]',
                          getStatusBadgeClasses(cat.status)
                        )}
                      >
                        {cat.status}
                      </span>
                      {!cat.is_visible && (
                        <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] uppercase text-[#A3A7B0]">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#A3A7B0]">
                      /{cat.slug} · {subs.length} subcategories · {cat.project_count ?? 0} projects
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0 || isPending}
                    onClick={() => moveCategory(idx, -1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-[#A3A7B0] hover:text-[#F5F4EF] disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === initialCategories.length - 1 || isPending}
                    onClick={() => moveCategory(idx, 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-[#A3A7B0] hover:text-[#F5F4EF] disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(cat)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-[#A3A7B0] hover:text-[#B7F36B]"
                    title={cat.is_visible ? 'Hide category' : 'Show category'}
                  >
                    {cat.is_visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <Link
                    href={`/admin/preview/category/${cat.id}`}
                    className="flex h-8 items-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] px-2.5 text-[11px] text-[#A3A7B0] hover:text-[#B7F36B]"
                  >
                    Preview
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEditCategory(cat)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-[#A3A7B0] hover:text-[#B7F36B]"
                    title="Edit category"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-rose-400 hover:bg-rose-500/10"
                    title="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-[#F5F4EF]/10 bg-[#111318]/60 p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#A3A7B0]">
                      Subcategories inside {cat.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => openNewSubcategory(cat.id, subs.length)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#B7F36B]/40 bg-[#B7F36B]/10 px-3.5 py-1.5 text-[11px] font-medium text-[#B7F36B] hover:bg-[#B7F36B]/20"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Subcategory
                    </button>
                  </div>

                  {subs.length === 0 ? (
                    <p className="text-xs text-[#A3A7B0]">
                      No subcategories yet. Projects assigned directly to {cat.name} appear in its main gallery.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {subs.map((sub) => (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between gap-3 rounded-md border border-[#F5F4EF]/10 bg-[#191D24] p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {sub.cover_image_url && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={sub.cover_image_url}
                                alt={sub.cover_alt || sub.name}
                                className="h-10 w-12 shrink-0 rounded-sm object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F5F4EF]">
                                {sub.name}
                              </p>
                              <div className="mt-0.5 flex items-center gap-2 text-[10px] text-[#A3A7B0]">
                                <span
                                  className={cn(
                                    'rounded-full border px-1.5 py-0.2 uppercase',
                                    getStatusBadgeClasses(sub.status)
                                  )}
                                >
                                  {sub.status}
                                </span>
                                <span>{sub.project_count ?? 0} works</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditSubcategory(sub)}
                              className="flex h-7 w-7 items-center justify-center rounded border border-[#F5F4EF]/10 text-[#A3A7B0] hover:text-[#B7F36B]"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSub(sub)}
                              className="flex h-7 w-7 items-center justify-center rounded border border-[#F5F4EF]/10 text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Category Modal */}
      {catModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setCatModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#F5F4EF]/15 bg-[#191D24] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F5F4EF]/10 pb-4">
              <h2 className="font-display text-xl font-semibold">
                {editingCat ? 'Edit Category' : 'New Category'}
              </h2>
              <button type="button" onClick={() => setCatModalOpen(false)}>
                <X className="h-5 w-5 text-[#A3A7B0]" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                    Index
                  </label>
                  <input
                    value={catForm.index_label}
                    onChange={(e) => setCatForm({ ...catForm, index_label: e.target.value })}
                    className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                    Category Name *
                  </label>
                  <input
                    value={catForm.name}
                    onChange={(e) =>
                      setCatForm({
                        ...catForm,
                        name: e.target.value,
                        slug: editingCat ? catForm.slug : slugify(e.target.value),
                      })
                    }
                    className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Slug
                </label>
                <input
                  value={catForm.slug}
                  onChange={(e) => setCatForm({ ...catForm, slug: slugify(e.target.value) })}
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm text-[#A3A7B0]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Cover Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    value={catForm.cover_image_url}
                    onChange={(e) => setCatForm({ ...catForm, cover_image_url: e.target.value })}
                    placeholder="https://... or /demo/..."
                    className="flex-1 rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget('category')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#B7F36B]/40 bg-[#B7F36B]/10 px-3 py-2 text-xs text-[#B7F36B]"
                  >
                    <ImagePlus className="h-4 w-4" />
                    Library
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#F5F4EF]">
                <input
                  type="checkbox"
                  checked={catForm.is_visible}
                  onChange={(e) => setCatForm({ ...catForm, is_visible: e.target.checked })}
                />
                Visible on public site (when published)
              </label>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#F5F4EF]/10 pt-4">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleSaveCategory('draft')}
                  className="rounded-full border border-[#F5F4EF]/15 px-4 py-2 text-xs font-medium hover:border-[#F5F4EF]/40"
                >
                  Save Draft
                </button>
                {editingCat?.status === 'published' && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleSaveCategory('unpublished')}
                    className="rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-medium text-amber-300"
                  >
                    Unpublish
                  </button>
                )}
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleSaveCategory('published')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-5 py-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#111318]"
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Publish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subcategory Modal */}
      {subModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSubModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#F5F4EF]/15 bg-[#191D24] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F5F4EF]/10 pb-4">
              <h2 className="font-display text-xl font-semibold">
                {editingSub ? 'Edit Subcategory' : 'New Subcategory'}
              </h2>
              <button type="button" onClick={() => setSubModalOpen(false)}>
                <X className="h-5 w-5 text-[#A3A7B0]" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Subcategory Name *
                </label>
                <input
                  value={subForm.name}
                  onChange={(e) =>
                    setSubForm({
                      ...subForm,
                      name: e.target.value,
                      slug: editingSub ? subForm.slug : slugify(e.target.value),
                    })
                  }
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Slug
                </label>
                <input
                  value={subForm.slug}
                  onChange={(e) => setSubForm({ ...subForm, slug: slugify(e.target.value) })}
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm text-[#A3A7B0]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={subForm.description}
                  onChange={(e) => setSubForm({ ...subForm, description: e.target.value })}
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Thumbnail Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    value={subForm.cover_image_url}
                    onChange={(e) => setSubForm({ ...subForm, cover_image_url: e.target.value })}
                    className="flex-1 rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget('subcategory')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#B7F36B]/40 bg-[#B7F36B]/10 px-3 py-2 text-xs text-[#B7F36B]"
                  >
                    <ImagePlus className="h-4 w-4" />
                    Library
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#F5F4EF]/10 pt-4">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleSaveSubcategory('draft')}
                  className="rounded-full border border-[#F5F4EF]/15 px-4 py-2 text-xs font-medium"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleSaveSubcategory('published')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-5 py-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#111318]"
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Publish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        accept="image"
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (pickerTarget === 'category') {
            setCatForm((f) => ({ ...f, cover_image_url: asset.url, cover_alt: asset.alt_text }));
          } else if (pickerTarget === 'subcategory') {
            setSubForm((f) => ({ ...f, cover_image_url: asset.url, cover_alt: asset.alt_text }));
          }
        }}
      />
    </div>
  );
}
