'use client';

import { useState, useEffect, useCallback } from 'react';
import { Check, Film, Loader2, Search, Upload, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { registerMediaAssetAction } from '@/app/actions/admin';
import { optimizeImageFile } from '@/lib/image-optimizer';
import type { MediaAsset } from '@/lib/types';
import { cn, formatBytes } from '@/lib/utils';

interface MediaPickerModalProps {
  open: boolean;
  accept?: 'all' | 'image' | 'video';
  onClose: () => void;
  onSelect: (asset: { url: string; media_type: 'image' | 'video'; alt_text: string }) => void;
}

export function MediaPickerModal({
  open,
  accept = 'all',
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      let query = supabase.from('media_assets').select('*').order('created_at', { ascending: false });
      if (accept !== 'all') {
        query = query.eq('media_type', accept);
      }
      const { data, error: fetchErr } = await query;
      if (fetchErr) throw fetchErr;
      setAssets((data ?? []) as MediaAsset[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media library.');
    } finally {
      setLoading(false);
    }
  }, [accept]);

  useEffect(() => {
    if (open) {
      loadAssets();
    }
  }, [open, loadAssets]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      for (const rawFile of Array.from(files)) {
        const isVideo = rawFile.type.startsWith('video/');
        const isImage = rawFile.type.startsWith('image/');
        if (!isVideo && !isImage) {
          throw new Error(`Unsupported file type: ${rawFile.name}`);
        }
        if (accept === 'image' && !isImage) {
          throw new Error(`Please select an image file (${rawFile.name}).`);
        }
        if (accept === 'video' && !isVideo) {
          throw new Error(`Please select a video file (${rawFile.name}).`);
        }

        let fileToUpload = rawFile;
        let width: number | null = null;
        let height: number | null = null;

        if (isImage) {
          const optimized = await optimizeImageFile(rawFile);
          fileToUpload = optimized.file;
          width = optimized.width;
          height = optimized.height;
        }

        const safeName = fileToUpload.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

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
          folder: 'general',
          alt_text: rawFile.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        });
        if (!res.ok) throw new Error(res.error);
      }

      await loadAssets();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (!open) return null;

  const filtered = assets.filter((a) =>
    a.file_name.toLowerCase().includes(search.toLowerCase()) ||
    a.alt_text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#F5F4EF]/15 bg-[#111318]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#F5F4EF]/10 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5F4EF]">
              Media Library Picker
            </h2>
            <p className="text-xs text-[#A3A7B0]">
              Select a reusable asset or upload a new file directly to Supabase Storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F4EF]/15 text-[#F5F4EF] hover:border-[#B7F36B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F4EF]/10 bg-[#191D24]/60 px-6 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A7B0]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search uploaded files..."
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] py-2 pl-9 pr-3 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#B7F36B] px-5 py-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#111318] hover:bg-[#c5f882]">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? 'Uploading...' : 'Upload New'}
            <input
              type="file"
              multiple
              accept={
                accept === 'image'
                  ? 'image/png,image/jpeg,image/webp,image/gif'
                  : accept === 'video'
                    ? 'video/mp4,video/webm,video/quicktime'
                    : 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime'
              }
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20 text-[#A3A7B0]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#B7F36B]" />
              Loading media assets...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#F5F4EF]/15 py-16 text-center">
              <p className="text-sm text-[#F5F4EF]">No matching media assets yet</p>
              <p className="mt-1 text-xs text-[#A3A7B0]">
                Upload images or videos using the button above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect({
                      url: asset.public_url,
                      media_type: asset.media_type,
                      alt_text: asset.alt_text || asset.file_name,
                    });
                    onClose();
                  }}
                  className={cn(
                    'group overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#191D24] text-left transition-colors hover:border-[#B7F36B]'
                  )}
                >
                  <div className="relative aspect-[4/3] bg-[#0D0F13]">
                    {asset.media_type === 'video' ? (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#B7F36B]">
                        <Film className="h-7 w-7" />
                        <span className="text-[10px] uppercase tracking-[0.14em]">Video</span>
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={asset.public_url}
                        alt={asset.alt_text || asset.file_name}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#B7F36B] text-[#111318] opacity-0 transition-opacity group-hover:opacity-100">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-[#F5F4EF]">
                      {asset.file_name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#A3A7B0]">
                      {formatBytes(asset.file_size)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
