'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdminUser } from '@/lib/supabase/server';
import {
  categorySchema,
  educationSchema,
  experienceSchema,
  profileSchema,
  projectSchema,
  skillSchema,
  socialLinkSchema,
  subcategorySchema,
} from '@/lib/validators';
import { slugify } from '@/lib/utils';
import type { PublishStatus } from '@/lib/types';

type ActionResult<T = undefined> =
  | { ok: true; message: string; data?: T }
  | { ok: false; error: string };

async function assertAdmin() {
  const ctx = await requireAdminUser();
  if (!ctx.configured || !ctx.supabase) {
    throw new Error('Supabase is not configured. Please set up .env.local first.');
  }
  if (!ctx.user || !ctx.isAdmin) {
    throw new Error('Unauthorized. Admin access required.');
  }
  return { supabase: ctx.supabase, user: ctx.user };
}

async function logActivity(
  supabase: NonNullable<Awaited<ReturnType<typeof requireAdminUser>>['supabase']>,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  entityTitle: string
) {
  await supabase.from('activity_logs').insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    entity_title: entityTitle,
  });
}

function revalidateAllPublic() {
  revalidatePath('/');
  revalidatePath('/portfolio');
  revalidatePath('/about');
  revalidatePath('/contact');
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/categories');
  revalidatePath('/admin/projects');
  revalidatePath('/admin/profile');
  revalidatePath('/admin/media');
  revalidatePath('/admin/messages');
}

export async function signOutAdmin() {
  const ctx = await requireAdminUser();
  if (ctx.supabase) {
    await ctx.supabase.auth.signOut();
  }
  redirect('/admin/login');
}

// -----------------------------------------------------------------------------
// CATEGORIES CRUD
// -----------------------------------------------------------------------------
export async function saveCategoryAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase, user } = await assertAdmin();
    const parsed = categorySchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid category data.' };
    }

    const data = {
      ...parsed.data,
      slug: slugify(parsed.data.slug || parsed.data.name),
      cover_image_url: parsed.data.cover_image_url || null,
    };

    if (id) {
      const { error } = await supabase.from('categories').update(data).eq('id', id);
      if (error) return { ok: false, error: error.message };
      await logActivity(supabase, user.id, `Updated (${data.status})`, 'category', id, data.name);
      revalidateAllPublic();
      return { ok: true, message: 'Category updated.', data: { id } };
    } else {
      const { data: created, error } = await supabase
        .from('categories')
        .insert(data)
        .select('id')
        .single();
      if (error) return { ok: false, error: error.message };
      await logActivity(supabase, user.id, `Created (${data.status})`, 'category', created.id, data.name);
      revalidateAllPublic();
      return { ok: true, message: 'Category created.', data: { id: created.id } };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save category.' };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await assertAdmin();
    const { data: existing } = await supabase.from('categories').select('name').eq('id', id).maybeSingle();
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    await logActivity(supabase, user.id, 'Deleted', 'category', id, existing?.name || 'Category');
    revalidateAllPublic();
    return { ok: true, message: 'Category deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete category.' };
  }
}

export async function reorderCategoriesAction(orderedIds: string[]): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    await Promise.all(
      orderedIds.map((id, idx) =>
        supabase
          .from('categories')
          .update({ sort_order: idx + 1, index_label: String(idx + 1).padStart(2, '0') })
          .eq('id', id)
      )
    );
    revalidateAllPublic();
    return { ok: true, message: 'Category order saved.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to reorder categories.' };
  }
}

// -----------------------------------------------------------------------------
// SUBCATEGORIES CRUD
// -----------------------------------------------------------------------------
export async function saveSubcategoryAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase, user } = await assertAdmin();
    const parsed = subcategorySchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid subcategory data.' };
    }

    const data = {
      ...parsed.data,
      slug: slugify(parsed.data.slug || parsed.data.name),
      cover_image_url: parsed.data.cover_image_url || null,
    };

    if (id) {
      const { error } = await supabase.from('subcategories').update(data).eq('id', id);
      if (error) return { ok: false, error: error.message };
      await logActivity(supabase, user.id, `Updated (${data.status})`, 'subcategory', id, data.name);
      revalidateAllPublic();
      return { ok: true, message: 'Subcategory updated.', data: { id } };
    } else {
      const { data: created, error } = await supabase
        .from('subcategories')
        .insert(data)
        .select('id')
        .single();
      if (error) return { ok: false, error: error.message };
      await logActivity(supabase, user.id, `Created (${data.status})`, 'subcategory', created.id, data.name);
      revalidateAllPublic();
      return { ok: true, message: 'Subcategory created.', data: { id: created.id } };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save subcategory.' };
  }
}

export async function deleteSubcategoryAction(id: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await assertAdmin();
    const { data: existing } = await supabase.from('subcategories').select('name').eq('id', id).maybeSingle();
    const { error } = await supabase.from('subcategories').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    await logActivity(supabase, user.id, 'Deleted', 'subcategory', id, existing?.name || 'Subcategory');
    revalidateAllPublic();
    return { ok: true, message: 'Subcategory deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete subcategory.' };
  }
}

// -----------------------------------------------------------------------------
// PROJECTS CRUD
// -----------------------------------------------------------------------------
export async function saveProjectAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase, user } = await assertAdmin();
    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid project data.' };
    }

    const { media, ...fields } = parsed.data;
    const baseData = {
      ...fields,
      slug: slugify(fields.slug || fields.title),
      client_name: fields.client_name || null,
      project_date: fields.project_date || null,
      category_id: fields.category_id || null,
      subcategory_id: fields.subcategory_id || null,
      cover_image_url: fields.cover_image_url || media[0]?.url || null,
      external_url: fields.external_url || null,
      published_at: fields.status === 'published' ? new Date().toISOString() : null,
    };

    let projectId = id;
    if (id) {
      const { error } = await supabase.from('projects').update(baseData).eq('id', id);
      if (error) return { ok: false, error: error.message };
      await logActivity(supabase, user.id, `Updated (${baseData.status})`, 'project', id, baseData.title);
    } else {
      const { data: created, error } = await supabase
        .from('projects')
        .insert(baseData)
        .select('id')
        .single();
      if (error) return { ok: false, error: error.message };
      projectId = created.id;
      await logActivity(supabase, user.id, `Created (${baseData.status})`, 'project', projectId, baseData.title);
    }

    // Replace project_media atomically
    if (projectId) {
      await supabase.from('project_media').delete().eq('project_id', projectId);
      if (media.length > 0) {
        const mediaRows = media.map((m, idx) => ({
          project_id: projectId!,
          media_type: m.media_type,
          url: m.url,
          thumbnail_url: m.thumbnail_url || null,
          alt_text: m.alt_text || baseData.title,
          caption: m.caption || '',
          is_external_embed: Boolean(m.is_external_embed),
          sort_order: idx + 1,
        }));
        const { error: mediaErr } = await supabase.from('project_media').insert(mediaRows);
        if (mediaErr) return { ok: false, error: mediaErr.message };
      }
    }

    revalidateAllPublic();
    return {
      ok: true,
      message: id ? 'Project saved.' : 'Project created.',
      data: { id: projectId! },
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save project.' };
  }
}

export async function updateProjectStatusAction(
  id: string,
  status: PublishStatus
): Promise<ActionResult> {
  try {
    const { supabase, user } = await assertAdmin();
    const { data: updated, error } = await supabase
      .from('projects')
      .update({
        status,
        published_at: status === 'published' ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .select('title')
      .single();
    if (error) return { ok: false, error: error.message };
    await logActivity(supabase, user.id, `Set ${status}`, 'project', id, updated.title);
    revalidateAllPublic();
    return { ok: true, message: `Project marked as ${status}.` };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update status.' };
  }
}

export async function duplicateProjectAction(id: string): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase, user } = await assertAdmin();
    const { data: original, error: fetchErr } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !original) return { ok: false, error: 'Project not found.' };

    const { data: origMedia } = await supabase
      .from('project_media')
      .select('*')
      .eq('project_id', id)
      .order('sort_order', { ascending: true });

    const newSlug = `${original.slug}-copy-${Date.now().toString(36).slice(-4)}`;
    const { data: copy, error: copyErr } = await supabase
      .from('projects')
      .insert({
        title: `${original.title} (Copy)`,
        slug: newSlug,
        short_description: original.short_description,
        description: original.description,
        client_name: original.client_name,
        project_date: original.project_date,
        category_id: original.category_id,
        subcategory_id: original.subcategory_id,
        cover_image_url: original.cover_image_url,
        cover_alt: original.cover_alt,
        is_featured: false,
        layout_variant: original.layout_variant,
        tags: original.tags,
        external_url: original.external_url,
        status: 'draft',
        sort_order: original.sort_order + 1,
      })
      .select('id, title')
      .single();

    if (copyErr || !copy) return { ok: false, error: copyErr?.message || 'Duplicate failed.' };

    if (origMedia && origMedia.length > 0) {
      await supabase.from('project_media').insert(
        origMedia.map((m) => ({
          project_id: copy.id,
          media_type: m.media_type,
          url: m.url,
          thumbnail_url: m.thumbnail_url,
          alt_text: m.alt_text,
          caption: m.caption,
          is_external_embed: m.is_external_embed,
          sort_order: m.sort_order,
        }))
      );
    }

    await logActivity(supabase, user.id, 'Duplicated (draft)', 'project', copy.id, copy.title);
    revalidateAllPublic();
    return { ok: true, message: 'Project duplicated as draft.', data: { id: copy.id } };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to duplicate project.' };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await assertAdmin();
    const { data: existing } = await supabase.from('projects').select('title').eq('id', id).maybeSingle();
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    await logActivity(supabase, user.id, 'Deleted', 'project', id, existing?.title || 'Project');
    revalidateAllPublic();
    return { ok: true, message: 'Project deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete project.' };
  }
}

export async function reorderProjectsAction(orderedIds: string[]): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    await Promise.all(
      orderedIds.map((id, idx) =>
        supabase.from('projects').update({ sort_order: idx + 1 }).eq('id', id)
      )
    );
    revalidateAllPublic();
    return { ok: true, message: 'Project order updated.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to reorder projects.' };
  }
}

// -----------------------------------------------------------------------------
// MEDIA ASSETS METADATA CRUD (files uploaded directly to Storage bucket)
// -----------------------------------------------------------------------------
export async function registerMediaAssetAction(asset: {
  file_name: string;
  storage_path: string | null;
  public_url: string;
  mime_type: string;
  file_size: number;
  width?: number | null;
  height?: number | null;
  media_type: 'image' | 'video';
  folder: string;
  alt_text?: string;
}): Promise<ActionResult<{ id: string; public_url: string }>> {
  try {
    const { supabase, user } = await assertAdmin();
    const { data, error } = await supabase
      .from('media_assets')
      .insert({
        file_name: asset.file_name,
        storage_path: asset.storage_path,
        public_url: asset.public_url,
        mime_type: asset.mime_type,
        file_size: asset.file_size,
        width: asset.width ?? null,
        height: asset.height ?? null,
        media_type: asset.media_type,
        folder: asset.folder || 'general',
        alt_text: asset.alt_text || '',
        uploaded_by: user.id,
      })
      .select('id, public_url')
      .single();
    if (error) return { ok: false, error: error.message };
    await logActivity(supabase, user.id, 'Uploaded media', 'media', data.id, asset.file_name);
    revalidatePath('/admin/media');
    return { ok: true, message: 'Media asset saved.', data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to register asset.' };
  }
}

export async function updateMediaAssetAction(
  id: string,
  updates: { folder?: string; alt_text?: string; file_name?: string; public_url?: string; storage_path?: string | null; file_size?: number; mime_type?: string }
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from('media_assets').update(updates).eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidatePath('/admin/media');
    return { ok: true, message: 'Media asset updated.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update media asset.' };
  }
}

export async function deleteMediaAssetAction(id: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await assertAdmin();
    const { data: asset } = await supabase
      .from('media_assets')
      .select('storage_path, file_name')
      .eq('id', id)
      .maybeSingle();

    if (asset?.storage_path) {
      await supabase.storage.from('portfolio-media').remove([asset.storage_path]);
    }

    const { error } = await supabase.from('media_assets').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    await logActivity(supabase, user.id, 'Deleted media', 'media', id, asset?.file_name || 'Asset');
    revalidatePath('/admin/media');
    return { ok: true, message: 'Media asset deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete asset.' };
  }
}

// -----------------------------------------------------------------------------
// PROFILE, EXPERIENCE, EDUCATION, SKILLS, SOCIAL LINKS CRUD
// -----------------------------------------------------------------------------
export async function saveProfileAction(payload: unknown): Promise<ActionResult> {
  try {
    const { supabase, user } = await assertAdmin();
    const parsed = profileSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid profile data.' };
    }

    const { error } = await supabase
      .from('profile_settings')
      .upsert({
        id: 1,
        ...parsed.data,
        phone: parsed.data.phone || null,
        profile_image_url: parsed.data.profile_image_url || null,
      });

    if (error) return { ok: false, error: error.message };
    await logActivity(supabase, user.id, 'Updated profile', 'profile', '1', parsed.data.full_name);
    revalidateAllPublic();
    return { ok: true, message: 'Profile settings saved.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save profile.' };
  }
}

export async function saveExperienceAction(id: string | null, payload: unknown): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const parsed = experienceSchema.safeParse(payload);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid experience.' };
    const { error } = id
      ? await supabase.from('experience_entries').update(parsed.data).eq('id', id)
      : await supabase.from('experience_entries').insert(parsed.data);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Experience saved.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save experience.' };
  }
}

export async function deleteExperienceAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from('experience_entries').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Experience deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete experience.' };
  }
}

export async function saveEducationAction(id: string | null, payload: unknown): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const parsed = educationSchema.safeParse(payload);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid education.' };
    const { error } = id
      ? await supabase.from('education_entries').update(parsed.data).eq('id', id)
      : await supabase.from('education_entries').insert(parsed.data);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Education saved.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save education.' };
  }
}

export async function deleteEducationAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from('education_entries').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Education deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete education.' };
  }
}

export async function saveSkillAction(id: string | null, payload: unknown): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const parsed = skillSchema.safeParse(payload);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid skill.' };
    const { error } = id
      ? await supabase.from('skills').update(parsed.data).eq('id', id)
      : await supabase.from('skills').insert(parsed.data);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Skill saved.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save skill.' };
  }
}

export async function deleteSkillAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Skill deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete skill.' };
  }
}

export async function saveSocialLinkAction(id: string | null, payload: unknown): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const parsed = socialLinkSchema.safeParse(payload);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid social link.' };
    const { error } = id
      ? await supabase.from('social_links').update(parsed.data).eq('id', id)
      : await supabase.from('social_links').insert(parsed.data);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Social link saved.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save social link.' };
  }
}

export async function deleteSocialLinkAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from('social_links').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidateAllPublic();
    return { ok: true, message: 'Social link deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete social link.' };
  }
}

// -----------------------------------------------------------------------------
// CONTACT MESSAGES INBOX
// -----------------------------------------------------------------------------
export async function updateMessageAction(
  id: string,
  updates: { is_read?: boolean; is_archived?: boolean }
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from('contact_messages').update(updates).eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidatePath('/admin/messages');
    revalidatePath('/admin');
    return { ok: true, message: 'Message updated.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update message.' };
  }
}

export async function deleteMessageAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidatePath('/admin/messages');
    revalidatePath('/admin');
    return { ok: true, message: 'Message deleted.' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete message.' };
  }
}
