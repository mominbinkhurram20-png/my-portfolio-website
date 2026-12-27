import { z } from 'zod';

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        const parsed = new URL(val);
        return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol);
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid URL (https://, http://, mailto:, or relative path).' }
  );

export const publishStatusSchema = z.enum(['draft', 'published', 'unpublished']);

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  professional_title: z.string().trim().min(2).max(140),
  hero_headline: z.string().trim().min(4).max(160),
  hero_subheadline: z.string().trim().min(2).max(200),
  intro_summary: z.string().trim().min(10).max(1200),
  about_content: z.string().trim().min(10).max(5000),
  design_philosophy: z.string().trim().min(5).max(1500),
  experience_years: z.string().trim().min(1).max(40),
  location: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).nullable().optional(),
  show_phone: z.boolean().default(false),
  profile_image_url: safeUrlSchema.nullable().optional(),
  availability_status: z.enum(['available', 'limited', 'booked']),
  availability_text: z.string().trim().min(2).max(120),
  show_availability: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(100),
  index_label: z.string().trim().min(1).max(10).default('01'),
  description: z.string().trim().max(600).default(''),
  cover_image_url: safeUrlSchema.nullable().optional(),
  cover_alt: z.string().trim().max(200).default(''),
  is_visible: z.boolean().default(true),
  status: publishStatusSchema.default('draft'),
  sort_order: z.number().int().min(0).default(0),
});

export const subcategorySchema = z.object({
  category_id: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(600).default(''),
  cover_image_url: safeUrlSchema.nullable().optional(),
  cover_alt: z.string().trim().max(200).default(''),
  is_visible: z.boolean().default(true),
  status: publishStatusSchema.default('draft'),
  sort_order: z.number().int().min(0).default(0),
});

export const projectMediaInputSchema = z.object({
  id: z.string().optional(),
  media_type: z.enum(['image', 'video']),
  url: safeUrlSchema.refine((v) => v.length > 0, 'Media URL is required'),
  thumbnail_url: safeUrlSchema.nullable().optional(),
  alt_text: z.string().trim().max(240).default(''),
  caption: z.string().trim().max(400).default(''),
  is_external_embed: z.boolean().default(false),
  sort_order: z.number().int().min(0).default(0),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(120),
  short_description: z.string().trim().max(400).default(''),
  description: z.string().trim().max(8000).default(''),
  client_name: z.string().trim().max(120).nullable().optional(),
  project_date: z.string().trim().max(60).nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  subcategory_id: z.string().uuid().nullable().optional(),
  cover_image_url: safeUrlSchema.nullable().optional(),
  cover_alt: z.string().trim().max(240).default(''),
  is_featured: z.boolean().default(false),
  layout_variant: z.enum(['grid', 'masonry', 'wide']).default('grid'),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  external_url: safeUrlSchema.nullable().optional(),
  status: publishStatusSchema.default('draft'),
  sort_order: z.number().int().min(0).default(0),
  media: z.array(projectMediaInputSchema).default([]),
});

export const experienceSchema = z.object({
  company: z.string().trim().min(2).max(140),
  location: z.string().trim().max(100).default(''),
  role: z.string().trim().min(2).max(140),
  period_label: z.string().trim().min(2).max(100),
  highlights: z.array(z.string().trim().min(2).max(400)).default([]),
  sort_order: z.number().int().min(0).default(0),
  status: publishStatusSchema.default('published'),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(2).max(160),
  institution: z.string().trim().min(2).max(160),
  location: z.string().trim().max(100).default(''),
  period_label: z.string().trim().min(2).max(100),
  description: z.string().trim().max(800).default(''),
  sort_order: z.number().int().min(0).default(0),
  status: publishStatusSchema.default('published'),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().max(80).default('Design'),
  proficiency: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']),
  proficiency_score: z.number().int().min(0).max(100),
  sort_order: z.number().int().min(0).default(0),
  status: publishStatusSchema.default('published'),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(100),
  url: safeUrlSchema.refine((v) => v.length > 0, 'URL is required'),
  is_visible: z.boolean().default(true),
  sort_order: z.number().int().min(0).default(0),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  subject: z.string().trim().min(2, 'Please enter a subject').max(200),
  message: z.string().trim().min(10, 'Please share a bit more about your project (min 10 chars)').max(4000),
  website: z.string().max(0).optional(), // Honeypot field
});
