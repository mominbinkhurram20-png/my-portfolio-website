'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Copy,
  Film,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  deleteMediaAssetAction,
  registerMediaAssetAction,
  updateMediaAssetAction,
} from '@/app/actions/admin';
import { optimizeImageFile } from '@/lib/image-optimizer';
import type { MediaAsset } from '@/lib/types';
import { cn, formatBytes } from '@/lib/utils';
import { SmartMedia } from '@/components/MediaRenderer';

export function MediaLibraryClient({ initialAssets }: { initialAssets: MediaAsset[] }) {
  const router = useRouter();
  const [assets, setAssets] = useState(initialAssets);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const [folder, setFolder] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isDragging, setIsDragging] = useState(false);

  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const added: MediaAsset[] = [];

      for (const rawFile of Array.from(files)) {
        const isVideo = rawFile.type.startsWith('video/');
        const isImage = rawFile.type.startsWith('image/');
        if (!isVideo && !isImage) {
          throw new Error(`Unsupported file format: ${rawFile.name}`);
        }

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
        const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

        const { error: uploadErr } = await supabase.storage
          .from('portfolio-media')
          .upload(path, fileToUpload, { cacheControl: '31536000', upsert: false });
        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage.from('portfolio-media').getPublicUrl(path);
        const res = await registerMediaAssetAction({
          file_name: fileToUpload.name,
          storage_path: path,
          public_url: urlData.publicUrl,
          mime_type: fileToUpload.type,
          file_size: fileToUpload.size,
          width,
          height,
          media_type: isVideo ? 'video' : 'image',
          folder,
          alt_text: rawFile.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        });
        if (!res.ok) throw new Error(res.error);

        added.push({
          id: res.data!.id,
          file_name: fileToUpload.name,
          storage_path: path,
          public_url: urlData.publicUrl,
          mime_type: fileToUpload.type,
          file_size: fileToUpload.size,
          width,
          height,
          media_type: isVideo ? 'video' : 'image',
          folder,
          alt_text: rawFile.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          uploaded_by: null,
          created_at: new Date().toISOString(),
        });
      }

      setAssets((prev) => [...added, ...prev]);
      setFeedback({ type: 'ok', text: `Uploaded ${added.length} asset(s) successfully.` });
      router.refresh();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (asset: MediaAsset, file: File | null) => {
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const supabase = createClient();
      const isImage = file.type.startsWith('image/');
      let fileToUpload = file;
      if (isImage) {
        fileToUpload = (await optimizeImageFile(file)).file;
      }

      const targetPath =
        asset.storage_path || `${asset.folder}/${Date.now()}-${fileToUpload.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;

      const { error: uploadErr } = await supabase.storage
        .from('portfolio-media')
        .upload(targetPath, fileToUpload, { cacheControl: '3600', upsert: true });
      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage.from('portfolio-media').getPublicUrl(targetPath);
      const bustUrl = `${urlData.publicUrl}?v=${Date.now()}`;

      const res = await updateMediaAssetAction(asset.id, {
        file_name: fileToUpload.name,
        storage_path: targetPath,
        public_url: bustUrl,
        file_size: fileToUpload.size,
        mime_type: fileToUpload.type,
      });
      if (!res.ok) throw new Error(res.error);

      setAssets((prev) =>
        prev.map((a) =>
          a.id === asset.id
            ? { ...a, file_name: fileToUpload.name, public_url: bustUrl, file_size: fileToUpload.size }
            : a
        )
      );
      setPreviewAsset(null);
      setFeedback({ type: 'ok', text: 'Asset replaced.' });
      router.refresh();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Replace failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (asset: MediaAsset) => {
    if (!window.confirm(`Delete "${asset.file_name}" from Storage?`)) return;
    startTransition(async () => {
      const res = await deleteMediaAssetAction(asset.id);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
      if (previewAsset?.id === asset.id) setPreviewAsset(null);
      setFeedback({ type: 'ok', text: res.message });
      router.refresh();
    });
  };

  const copyUrl = async (asset: MediaAsset) => {
    await navigator.clipboard.writeText(asset.public_url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const filtered = assets.filter((a) => {
    const matchType = typeFilter === 'all' || a.media_type === typeFilter;
    const matchSearch =
      a.file_name.toLowerCase().includes(search.toLowerCase()) ||
      a.folder.toLowerCase().includes(search.toLowerCase()) ||
      a.alt_text.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.22em] text-[#B7F36B]">
            Asset Vault
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#F5F4EF]">
            Media Library
          </h1>
          <p className="mt-1 text-xs text-[#A3A7B0]">
            PNG, JPG, JPEG, WEBP (auto-optimized to WebP) and MP4, WebM, MOV videos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="rounded-md border border-[#F5F4EF]/12 bg-[#191D24] px-3 py-2 text-xs text-[#F5F4EF]"
          >
            <option value="general">Folder: general</option>
            <option value="projects">Folder: projects</option>
            <option value="categories">Folder: categories</option>
            <option value="profile">Folder: profile</option>
            <option value="videos">Folder: videos</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#B7F36B] px-5 py-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#111318] hover:bg-[#c5f882]">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Uploading...' : 'Upload'}
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={(e) => uploadFiles(e.target.files)}
            />
          </label>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          uploadFiles(e.dataTransfer.files);
        }}
        className={cn(
          'rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors',
          isDragging
            ? 'border-[#B7F36B] bg-[#B7F36B]/5'
            : 'border-[#F5F4EF]/12 bg-[#191D24]/40'
        )}
      >
        <p className="font-display text-sm text-[#F5F4EF]">
          Drag &amp; drop images or videos here to upload directly to <span className="text-[#B7F36B]">{folder}/</span>
        </p>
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

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A7B0]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename, folder, or alt text..."
            className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#191D24] py-2 pl-9 pr-3 text-sm focus:border-[#B7F36B] focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-full border border-[#F5F4EF]/12 bg-[#191D24] p-1 text-xs">
          {(['all', 'image', 'video'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={cn(
                'rounded-full px-3.5 py-1 capitalize transition-colors',
                typeFilter === t ? 'bg-[#B7F36B] font-semibold text-[#111318]' : 'text-[#A3A7B0]'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#F5F4EF]/12 py-16 text-center text-sm text-[#A3A7B0]">
          No uploaded media assets found.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              className="group overflow-hidden rounded-lg border border-[#F5F4EF]/10 bg-[#191D24]"
            >
              <button
                type="button"
                onClick={() => setPreviewAsset(asset)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#0D0F13]"
              >
                {asset.media_type === 'video' ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#B7F36B]">
                    <Film className="h-7 w-7" />
                    <span className="text-[10px] uppercase tracking-[0.16em]">Video</span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.public_url}
                    alt={asset.alt_text || asset.file_name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </button>

              <div className="p-3">
                <p className="truncate text-xs font-medium text-[#F5F4EF]">{asset.file_name}</p>
                <p className="mt-0.5 text-[10px] text-[#A3A7B0]">
                  {asset.folder} · {formatBytes(asset.file_size)}
                </p>

                <div className="mt-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-[#F5F4EF]/12 bg-[#111318] py-1 text-[10px] text-[#F5F4EF] hover:border-[#B7F36B]"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3 w-3 text-[#B7F36B]" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> URL
                      </>
                    )}
                  </button>
                  <label
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#F5F4EF]/12 bg-[#111318] text-[#A3A7B0] hover:text-[#B7F36B]"
                    title="Replace file"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <input
                      type="file"
                      className="hidden"
                      accept={asset.media_type === 'video' ? 'video/*' : 'image/*'}
                      onChange={(e) => handleReplace(asset, e.target.files?.[0] ?? null)}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(asset)}
                    className="flex h-6 w-6 items-center justify-center rounded border border-[#F5F4EF]/12 bg-[#111318] text-rose-400 hover:bg-rose-500/10"
                    title="Delete asset"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-xl border border-[#F5F4EF]/15 bg-[#111318]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F5F4EF]/10 px-5 py-3">
              <p className="truncate font-display text-sm font-medium">{previewAsset.file_name}</p>
              <button type="button" onClick={() => setPreviewAsset(null)}>
                <X className="h-5 w-5 text-[#A3A7B0]" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden bg-black">
              <SmartMedia
                src={previewAsset.public_url}
                alt={previewAsset.alt_text || previewAsset.file_name}
                type={previewAsset.media_type}
                className={previewAsset.media_type === 'image' ? 'max-h-[70vh] w-full object-contain' : 'aspect-video w-full'}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F4EF]/10 bg-[#191D24] px-5 py-3 text-xs text-[#A3A7B0]">
              <span>
                {previewAsset.mime_type} · {formatBytes(previewAsset.file_size)}
                {previewAsset.width && previewAsset.height
                  ? ` · ${previewAsset.width}×${previewAsset.height}px`
                  : ''}
              </span>
              <button
                type="button"
                onClick={() => copyUrl(previewAsset)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-4 py-1.5 font-semibold text-[#111318]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Public URL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
