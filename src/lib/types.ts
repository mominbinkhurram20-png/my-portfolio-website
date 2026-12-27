export type PublishStatus = 'draft' | 'published' | 'unpublished';
export type MediaKind = 'image' | 'video';
export type AvailabilityKind = 'available' | 'limited' | 'booked';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type LayoutVariant = 'grid' | 'masonry' | 'wide';

export interface ProfileSettings {
  id: number;
  full_name: string;
  professional_title: string;
  hero_headline: string;
  hero_subheadline: string;
  intro_summary: string;
  about_content: string;
  design_philosophy: string;
  experience_years: string;
  location: string;
  email: string;
  phone: string | null;
  show_phone: boolean;
  profile_image_url: string | null;
  availability_status: AvailabilityKind;
  availability_text: string;
  show_availability: boolean;
  updated_at?: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  location: string;
  role: string;
  period_label: string;
  highlights: string[];
  sort_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period_label: string;
  description: string;
  sort_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface SkillEntry {
  id: string;
  name: string;
  category: string;
  proficiency: SkillLevel;
  proficiency_score: number;
  sort_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  is_visible: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface PortfolioCategory {
  id: string;
  name: string;
  slug: string;
  index_label: string;
  description: string;
  cover_image_url: string | null;
  cover_alt: string;
  is_visible: boolean;
  status: PublishStatus;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  subcategories?: PortfolioSubcategory[];
  project_count?: number;
}

export interface PortfolioSubcategory {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  cover_image_url: string | null;
  cover_alt: string;
  is_visible: boolean;
  status: PublishStatus;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  project_count?: number;
}

export interface ProjectMedia {
  id: string;
  project_id: string;
  media_type: MediaKind;
  url: string;
  thumbnail_url: string | null;
  alt_text: string;
  caption: string;
  is_external_embed: boolean;
  sort_order: number;
  created_at?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  client_name: string | null;
  project_date: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  cover_image_url: string | null;
  cover_alt: string;
  is_featured: boolean;
  layout_variant: LayoutVariant;
  tags: string[];
  external_url: string | null;
  status: PublishStatus;
  sort_order: number;
  published_at: string | null;
  created_at?: string;
  updated_at?: string;
  category?: PortfolioCategory | null;
  subcategory?: PortfolioSubcategory | null;
  media?: ProjectMedia[];
}

export interface MediaAsset {
  id: string;
  file_name: string;
  storage_path: string | null;
  public_url: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  media_type: MediaKind;
  folder: string;
  alt_text: string;
  uploaded_by: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  entity_title: string;
  created_at: string;
}

export interface SiteDataBundle {
  configured: boolean;
  profile: ProfileSettings;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: SkillEntry[];
  socialLinks: SocialLink[];
  categories: PortfolioCategory[];
  projects: PortfolioProject[];
}
