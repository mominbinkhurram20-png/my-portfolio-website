'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  Film,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { registerMediaAssetAction, saveProjectAction } from '@/app/actions/admin';
import { createClient } from '@/lib/supabase/client';
import { optimizeImageFile } from '@/lib/image-optimizer';
import type {
  LayoutVariant,
  PortfolioCategory,
  PortfolioProject,
  PortfolioSubcategory,
  PublishStatus,
} from '@/lib/types';
import { cn, getStatusBadgeClasses, slugify } from '@/lib/utils';
import { MediaPickerModal } from './MediaPickerModal';

interface MediaItemDraft {
  media_type: 'image' | 'video';
  url: string;
  thumbnail_url: string;
  alt_text: string;
  caption: string;
  is_external_embed: boolean;
}

interface ProjectEditorProps {
  project: PortfolioProject | null;
  categories: PortfolioCategory[];
  subcategories: PortfolioSubcategory[];
}

export function ProjectEditor({ project, categories, subcategories }: ProjectEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savedId, setSavedId] = useState<string | null>(project?.id ?? null);

  const [form, setForm] = useState({
    title: project?.title ?? '',
    slug: project?.slug ?? '',
    short_description: project?.short_description ?? '',
    description: project?.description ?? '',
    client_name: project?.client_name ?? '',
    project_date: project?.project_date ?? '',
    category_id: project?.category_id ?? categories[0]?.id ?? '',
    subcategory_id: project?.subcategory_id ?? '',
    cover_image_url: project?.cover_image_url ?? '',
    cover_alt: project?.cover_alt ?? '',
    is_featured: project?.is_featured ?? false,
    layout_variant: (project?.layout_variant ?? 'grid') as LayoutVariant,
    tags_input: (project?.tags ?? []).join(', '),
    external_url: project?.external_url ?? '',
    status: (project?.status ?? 'draft') as PublishStatus,
    sort_order: project?.sort_order ?? 0,
  });

  const [media, setMedia] = useState<MediaItemDraft[]>(
    (project?.media ?? []).map((m) => ({
      media_type: m.media_type,
      url: m.url,
      thumbnail_url: m.thumbnail_url ?? '',
      alt_text: m.alt_text,
      caption: m.caption,
      is_external_embed: m.is_external_embed,
    }))
  );

  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [pickerTarget, setPickerTarget] = useState<'cover' | 'gallery' | null>(null);

  const availableSubs = subcategories.filter((s) => s.category_id === form.category_id);

  const handleSave = (targetStatus?: PublishStatus) => {
    setFeedback(null);
    const finalStatus = targetStatus ?? form.status;
    const tags = form.tags_input
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    startTransition(async () => {
      const res = await saveProjectAction(savedId, {
        title: form.title,
        slug: form.slug || slugify(form.title),
        short_description: form.short_description,
        description: form.description,
        client_name: form.client_name || null,
        project_date: form.project_date || null,
        category_id: form.category_id || null,
        subcategory_id: form.subcategory_id || null,
        cover_image_url: form.cover_image_url || null,
        cover_alt: form.cover_alt || form.title,
        is_featured: form.is_featured,
        layout_variant: form.layout_variant,
        tags,
        external_url: form.external_url || null,
        status: finalStatus,
        sort_order: form.sort_order,
        media: media.map((m, idx) => ({
          media_type: m.media_type,
          url: m.url,
          thumbnail_url: m.thumbnail_url || null,
          alt_text: m.alt_text || form.title,
          caption: m.caption || '',
          is_external_embed: m.is_external_embed,
          sort_order: idx + 1,
        })),
      });

      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }

      setForm((prev) => ({ ...prev, status: finalStatus }));
      if (res.data?.id) {
        setSavedId(res.data.id);
        if (!project) {
          router.replace(`/admin/projects/${res.data.id}`);
        }
      }
      setFeedback({ type: 'ok', text: `Saved as ${finalStatus}.` });
      router.refresh();
    });
  };

  const handleDirectUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setFeedback(null);
    try {
      const supabase = createClient();
      const uploadedItems: MediaItemDraft[] = [];

      for (const rawFile of Array.from(files)) {
        const isVideo = rawFile.type.startsWith('video/');
        const isImage = rawFile.type.startsWith('image/');
        if (!isVideo && !isImage) continue;

        let fileToUpload = rawFile;
        let width: number | null = null;
        let height: number | null = null;

        if (isImage) {
          const opt = await optimizeImageFile(rawFile);
          fileToUpload = opt.file;
          width = opt.width;
          height = opt.height;
        }

        const safeName = fileToUpload.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const path = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
        const { error: uploadErr } = await supabase.storage
          .from('portfolio-media')
          .upload(path, fileToUpload, { cacheControl: '31536000', upsert: false });
        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage.from('portfolio-media').getPublicUrl(path);
        await registerMediaAssetAction({
          file_name: fileToUpload.name,
          storage_path: path,
          public_url: urlData.publicUrl,
          mime_type: fileToUpload.type,
          file_size: fileToUpload.size,
          width,
          height,
          media_type: isVideo ? 'video' : 'image',
          folder: 'projects',
          alt_text: form.title || rawFile.name.replace(/\.[^.]+$/, ''),
        });

        uploadedItems.push({
          media_type: isVideo ? 'video' : 'image',
          url: urlData.publicUrl,
          thumbnail_url: isImage ? urlData.publicUrl : '',
          alt_text: form.title || rawFile.name,
          caption: '',
          is_external_embed: false,
        });
      }

      setMedia((prev) => [...prev, ...uploadedItems]);
      if (!form.cover_image_url) {
        const firstImg = uploadedItems.find((i) => i.media_type === 'image');
        if (firstImg) {
          setForm((prev) => ({ ...prev, cover_image_url: firstImg.url }));
        }
      }
      setFeedback({ type: 'ok', text: `Uploaded ${uploadedItems.length} file(s). Don't forget to save.` });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const addVideoUrl = () => {
    const trimmed = videoUrlInput.trim();
    if (!trimmed) return;
    const isEmbed = trimmed.includes('youtube.com') || trimmed.includes('youtu.be') || trimmed.includes('vimeo.com');
    setMedia((prev) => [
      ...prev,
      {
        media_type: 'video',
        url: trimmed,
        thumbnail_url: form.cover_image_url || '',
        alt_text: `${form.title || 'Project'} video`,
        caption: '',
        is_external_embed: isEmbed,
      },
    ]);
    setVideoUrlInput('');
  };

  const moveMedia = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= media.length) return;
    setMedia((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Publishing Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F4EF]/10 pb-5">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#A3A7B0] hover:text-[#B7F36B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Projects
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-[#F5F4EF] sm:text-3xl">
              {project ? 'Edit Project' : 'Create Project'}
            </h1>
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em]',
                getStatusBadgeClasses(form.status)
              )}
            >
              {form.status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F4EF]/15 bg-[#191D24] px-4 py-2 text-xs font-medium text-[#F5F4EF] hover:border-[#F5F4EF]/40"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>

          {savedId && (
            <Link
              href={`/admin/preview/project/${savedId}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F4EF]/15 bg-[#191D24] px-4 py-2 text-xs font-medium text-[#F5F4EF] hover:border-[#B7F36B] hover:text-[#B7F36B]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </Link>
          )}

          {form.status === 'published' && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSave('unpublished')}
              className="rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-2 text-xs font-medium text-amber-300"
            >
              Unpublish
            </button>
          )}

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-5 py-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#111318] hover:bg-[#c5f882]"
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Publish
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            'rounded-md border px-4 py-2.5 text-xs',
            feedback.type === 'ok'
              ? 'border-[#B7F36B]/30 bg-[#B7F36B]/10 text-[#B7F36B]'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          )}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <div>
              <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[#A3A7B0]">
                Project Title *
              </label>
              <input
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                    slug: project ? form.slug : slugify(e.target.value),
                  })
                }
                placeholder="e.g., Ramadan Social Campaign Series"
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-4 py-2.5 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[#A3A7B0]">
                  URL Slug
                </label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-4 py-2.5 text-sm text-[#A3A7B0] focus:border-[#B7F36B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[#A3A7B0]">
                  Client / Brand Name
                </label>
                <input
                  value={form.client_name}
                  onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                  placeholder="Optional"
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-4 py-2.5 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[#A3A7B0]">
                Short Summary (cards &amp; previews)
              </label>
              <input
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                placeholder="One-sentence creative overview"
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-4 py-2.5 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[#A3A7B0]">
                Full Description / Creative Notes
              </label>
              <textarea
                rows={6}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Share the brief, design approach, tools used, and visual direction..."
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-4 py-2.5 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
              />
            </div>
          </div>

          {/* Multi-Image & Video Gallery Manager */}
          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F5F4EF]">
                  Project Media Gallery ({media.length})
                </h2>
                <p className="text-xs text-[#A3A7B0]">
                  Add multiple images, uploaded videos (MP4/WebM/MOV), or YouTube/Vimeo links.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#B7F36B] px-4 py-2 text-xs font-semibold text-[#111318]">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Upload Files
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => handleDirectUpload(e.target.files)}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPickerTarget('gallery')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F4EF]/15 bg-[#111318] px-4 py-2 text-xs text-[#F5F4EF] hover:border-[#B7F36B]"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  From Library
                </button>
              </div>
            </div>

            {/* Video URL input */}
            <div className="flex gap-2">
              <input
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="Paste YouTube, Vimeo, or direct MP4 video URL..."
                className="flex-1 rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-xs text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
              />
              <button
                type="button"
                onClick={addVideoUrl}
                className="inline-flex items-center gap-1 rounded-md border border-[#B7F36B]/40 bg-[#B7F36B]/10 px-3 py-2 text-xs text-[#B7F36B]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Video
              </button>
            </div>

            {media.length === 0 ? (
              <div className="rounded-md border border-dashed border-[#F5F4EF]/12 py-10 text-center text-xs text-[#A3A7B0]">
                No gallery items attached yet.
              </div>
            ) : (
              <div className="space-y-3">
                {media.map((item, idx) => (
                  <div
                    key={`${item.url}-${idx}`}
                    className="flex flex-col gap-3 rounded-md border border-[#F5F4EF]/10 bg-[#111318] p-3 sm:flex-row sm:items-center"
                  >
                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-sm bg-[#191D24]">
                      {item.media_type === 'video' ? (
                        <div className="flex h-full w-full items-center justify-center text-[#B7F36B]">
                          <Film className="h-5 w-5" />
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.url}
                          alt={item.alt_text}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="grid flex-1 gap-2 sm:grid-cols-2">
                      <input
                        value={item.alt_text}
                        onChange={(e) =>
                          setMedia((prev) =>
                            prev.map((m, i) => (i === idx ? { ...m, alt_text: e.target.value } : m))
                          )
                        }
                        placeholder="Alt text"
                        className="rounded border border-[#F5F4EF]/10 bg-[#191D24] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={item.caption}
                        onChange={(e) =>
                          setMedia((prev) =>
                            prev.map((m, i) => (i === idx ? { ...m, caption: e.target.value } : m))
                          )
                        }
                        placeholder="Optional caption"
                        className="rounded border border-[#F5F4EF]/10 bg-[#191D24] px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveMedia(idx, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#F5F4EF]/10 text-[#A3A7B0] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === media.length - 1}
                        onClick={() => moveMedia(idx, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#F5F4EF]/10 text-[#A3A7B0] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      {item.media_type === 'image' && (
                        <button
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, cover_image_url: item.url }))}
                          className="rounded border border-[#F5F4EF]/10 px-2 py-1 text-[10px] uppercase text-[#B7F36B] hover:bg-[#B7F36B]/10"
                        >
                          Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#F5F4EF]/10 text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Metadata Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-[#B7F36B]">
              Organization
            </h2>

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Category
              </label>
              <select
                value={form.category_id}
                onChange={(e) =>
                  setForm({ ...form, category_id: e.target.value, subcategory_id: '' })
                }
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.index_label} — {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {availableSubs.length > 0 && (
              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                  Subcategory
                </label>
                <select
                  value={form.subcategory_id}
                  onChange={(e) => setForm({ ...form, subcategory_id: e.target.value })}
                  className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
                >
                  <option value="">None (Main category)</option>
                  {availableSubs.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Project Date / Year
              </label>
              <input
                value={form.project_date}
                onChange={(e) => setForm({ ...form, project_date: e.target.value })}
                placeholder="e.g., March 2026"
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Tags (comma separated)
              </label>
              <input
                value={form.tags_input}
                onChange={(e) => setForm({ ...form, tags_input: e.target.value })}
                placeholder="Carousel, Instagram, Campaign"
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                External Link (optional)
              </label>
              <input
                value={form.external_url}
                onChange={(e) => setForm({ ...form, external_url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 pt-2 text-sm text-[#F5F4EF]">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              Feature on Home Page
            </label>
          </div>

          {/* Cover Image */}
          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-[#B7F36B]">
              Cover Image
            </h2>
            <div className="aspect-[4/3] overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#111318]">
              {form.cover_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.cover_image_url}
                  alt={form.cover_alt || form.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-[#A3A7B0]">
                  No cover selected
                </div>
              )}
            </div>
            <input
              value={form.cover_image_url}
              onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
              placeholder="Image URL"
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => setPickerTarget('cover')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#B7F36B]/40 bg-[#B7F36B]/10 py-2 text-xs font-medium text-[#B7F36B] hover:bg-[#B7F36B]/20"
            >
              <ImagePlus className="h-4 w-4" />
              Choose from Media Library
            </button>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        accept={pickerTarget === 'cover' ? 'image' : 'all'}
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (pickerTarget === 'cover') {
            setForm((f) => ({ ...f, cover_image_url: asset.url, cover_alt: asset.alt_text }));
          } else if (pickerTarget === 'gallery') {
            setMedia((prev) => [
              ...prev,
              {
                media_type: asset.media_type,
                url: asset.url,
                thumbnail_url: asset.media_type === 'image' ? asset.url : form.cover_image_url,
                alt_text: asset.alt_text,
                caption: '',
                is_external_embed: false,
              },
            ]);
          }
        }}
      />
    </div>
  );
}
