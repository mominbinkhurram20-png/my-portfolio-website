-- =============================================================================
-- Momin bin Khurram — Initial Portfolio Seed Data (Based Strictly on CV)
-- Note: Residential address is intentionally excluded from public profile data.
-- Demo showcase projects can be edited or deleted anytime from /admin.
-- =============================================================================

-- 1. Profile Settings
INSERT INTO public.profile_settings (
  id,
  full_name,
  professional_title,
  hero_headline,
  hero_subheadline,
  intro_summary,
  about_content,
  design_philosophy,
  experience_years,
  location,
  email,
  phone,
  show_phone,
  availability_status,
  availability_text,
  show_availability
)
VALUES (
  1,
  'Momin bin Khurram',
  'Graphic Designer & Visual Creative',
  'VISUALS THAT STOP THE SCROLL.',
  'Graphic Designer · Social Media · Motion · Brand Identity · UI/UX',
  'I help brands stand out on social feeds and digital screens with sharp campaign visuals, animated reels, memorable identities, and clean UI/UX — backed by 4+ years of hands-on experience.',
  'I am a creative and detail-oriented Graphic Designer based in Lahore, Pakistan with 4+ years of experience crafting social media designs, brand identities, marketing visuals, promotional creatives, and motion graphics.

My strongest area is social media design, where I have created engaging campaign visuals across diverse niches and industries — maintaining brand consistency while turning ideas into clear, strategic visual storytelling.

Alongside Adobe Photoshop and Adobe Illustrator, I work across motion graphics, video editing, and UI/UX design to deliver cohesive digital experiences.',
  'Great design balances clarity, consistency, and emotion. Every post, identity system, frame, and interface should communicate an unmistakable idea — stripping away visual noise until only purpose and craft remain.',
  '4+ Years',
  'Lahore, Pakistan',
  'mominbinkhurram20@gmail.com',
  '+92 321 846 0150',
  true,
  'available',
  'Available for Work',
  true
)
ON CONFLICT (id) DO NOTHING;

-- 2. Work Experience (Exact entries from CV)
INSERT INTO public.experience_entries (company, location, role, period_label, highlights, sort_order, status)
VALUES
  (
    'Matrix Digital Ltd.',
    'Remote',
    'Graphic Designer',
    'January 2026 – Present',
    ARRAY[
      'Design engaging social media posts, promotional creatives, and digital marketing materials.',
      'Create animated reels and motion graphics for social media campaigns.',
      'Develop creative visual concepts while maintaining brand consistency.',
      'Collaborate with the team to deliver high-quality designs for digital platforms.'
    ],
    1,
    'published'
  ),
  (
    'Abrahamsoft Pvt. Ltd.',
    'Lahore',
    'Graphic Designer',
    'July 2026 – December 2026',
    ARRAY[
      'Lead the creation of professional social media designs and promotional marketing materials.',
      'Design and manage property listings for Land.com.',
      'Produce engaging video content and edit promotional videos.',
      'Maintain visual consistency across digital platforms and marketing campaigns.',
      'Ensure high-quality creative output while meeting project deadlines.'
    ],
    2,
    'published'
  ),
  (
    'Technology Brainz',
    'Lahore',
    'Graphic Designer',
    'June 2025 – December 2025',
    ARRAY[
      'Designed creative social media posts, marketing materials, and promotional graphics.',
      'Created engaging reels and motion graphics for digital campaigns.',
      'Developed UI/UX designs with a focus on usability and visual consistency.',
      'Applied branding guidelines to maintain a consistent visual identity across projects.'
    ],
    3,
    'published'
  ),
  (
    'Freelance',
    'Remote',
    'Independent Graphic Designer',
    'June 2024 – June 2025',
    ARRAY[
      'Created social media posts, logos, and visual branding materials for clients.',
      'Designed custom brand identities tailored to individual business requirements.',
      'Edited promotional videos and produced engaging digital content.',
      'Managed multiple client projects while ensuring quality and timely delivery.'
    ],
    4,
    'published'
  );

-- 3. Education (Exact entry from CV)
INSERT INTO public.education_entries (degree, institution, location, period_label, description, sort_order, status)
VALUES (
  'Bachelor of Graphic Design',
  'NCBA&E, Lahore',
  'Lahore, Pakistan',
  'Oct 2025 – Expected Oct 2029',
  'Undergraduate studies focused on visual communication, typography, brand identity systems, digital media, and design strategy.',
  1,
  'published'
);

-- 4. Skills (Exact levels from CV)
INSERT INTO public.skills (name, category, proficiency, proficiency_score, sort_order, status)
VALUES
  ('Social Media Design', 'Core Specialization', 'Advanced', 94, 1, 'published'),
  ('Adobe Photoshop', 'Software', 'Advanced', 92, 2, 'published'),
  ('Adobe Illustrator', 'Software', 'Advanced', 90, 3, 'published'),
  ('Motion Graphics', 'CapCut & Reels', 'Intermediate', 78, 4, 'published'),
  ('CapCut Video Editing', 'Video & Motion', 'Advanced', 85, 5, 'published'),
  ('UI/UX Design', 'Digital Product', 'Intermediate', 70, 6, 'published');

-- 5. Default Social Links (editable from /admin/profile)
INSERT INTO public.social_links (platform, label, url, is_visible, sort_order)
VALUES
  ('Email', 'mominbinkhurram20@gmail.com', 'mailto:mominbinkhurram20@gmail.com', true, 1),
  ('Behance', 'Behance Portfolio', 'https://www.behance.net/', false, 2),
  ('LinkedIn', 'LinkedIn', 'https://www.linkedin.com/', false, 3),
  ('Instagram', 'Instagram', 'https://www.instagram.com/', false, 4);

-- 6. Main Categories (Folders)
INSERT INTO public.categories (id, name, slug, index_label, description, cover_image_url, cover_alt, is_visible, status, sort_order)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Social Media Design',
    'social-media-design',
    '01',
    'Campaign-ready carousels, promotional creatives, and scroll-stopping visual systems engineered across multiple industries and niches.',
    '/demo/cat-social-media.jpg',
    'Social Media Design editorial visual cover',
    true,
    'published',
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Motion Graphics & Video Editing',
    'motion-graphics-video-editing',
    '02',
    'Animated reels, kinetic typography, promotional edits, and short-form video campaigns tailored for modern social platforms.',
    '/demo/cat-motion-graphics.jpg',
    'Motion Graphics and Video Editing editorial visual cover',
    true,
    'published',
    2
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'UI/UX Design',
    'ui-ux-design',
    '03',
    'Usability-first digital interfaces, responsive layouts, and clean component systems designed for visual consistency and clarity.',
    '/demo/cat-ui-ux.jpg',
    'UI/UX Design editorial visual cover',
    true,
    'published',
    3
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Brand Identity & Graphic Design',
    'brand-identity-graphic-design',
    '04',
    'Distinctive logos, cohesive visual identity guidelines, stationery, and bespoke brand collateral built to endure.',
    '/demo/cat-brand-identity.jpg',
    'Brand Identity and Graphic Design editorial visual cover',
    true,
    'published',
    4
  )
ON CONFLICT (slug) DO NOTHING;

-- 7. Subcategories under Social Media Design
INSERT INTO public.subcategories (id, category_id, name, slug, description, cover_image_url, cover_alt, is_visible, status, sort_order)
VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Digital Marketing Agencies',
    'digital-marketing-agencies',
    'High-converting ad creatives, service carousels, and performance campaign visuals.',
    '/demo/sub-digital-marketing.jpg',
    'Digital Marketing Agencies design thumbnail',
    true,
    'published',
    1
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111101',
    'Real Estate & Property Marketing',
    'real-estate-property-marketing',
    'Architectural listing visuals, project launch banners, and developer social feeds.',
    '/demo/sub-real-estate.jpg',
    'Real Estate and Property Marketing design thumbnail',
    true,
    'published',
    2
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111101',
    'Islamic Designs',
    'islamic-designs',
    'Refined geometric compositions, seasonal campaign artwork, and serene editorial posts.',
    '/demo/sub-islamic.jpg',
    'Islamic Designs editorial thumbnail',
    true,
    'published',
    3
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111101',
    'Beauty & Skincare',
    'beauty-skincare',
    'Soft luxury product spotlights, editorial skincare aesthetics, and launch stories.',
    '/demo/sub-beauty.jpg',
    'Beauty and Skincare design thumbnail',
    true,
    'published',
    4
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111101',
    'Land Listings',
    'land-listings',
    'Clean acreage showcases, parcel highlights, and investment-focused listing graphics.',
    '/demo/sub-land-listings.jpg',
    'Land Listings visual thumbnail',
    true,
    'published',
    5
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '11111111-1111-4111-8111-111111111101',
    'Business & Corporate',
    'business-corporate',
    'Structured executive communications, hiring announcements, and brand-aligned decks.',
    '/demo/sub-corporate.jpg',
    'Business and Corporate visual thumbnail',
    true,
    'published',
    6
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    '11111111-1111-4111-8111-111111111101',
    'Other Industries',
    'other-industries',
    'Versatile creative work spanning retail, hospitality, education, and emerging ventures.',
    '/demo/sub-other-industries.jpg',
    'Other Industries graphic design thumbnail',
    true,
    'published',
    7
  )
ON CONFLICT (category_id, slug) DO NOTHING;

-- 8. Replaceable Development Demo Projects (No invented client names/stats)
INSERT INTO public.projects (
  id,
  title,
  slug,
  short_description,
  description,
  client_name,
  project_date,
  category_id,
  subcategory_id,
  cover_image_url,
  cover_alt,
  is_featured,
  layout_variant,
  tags,
  status,
  sort_order,
  published_at
)
VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    'Social Media Campaign Series — Sample Slot',
    'social-media-campaign-series-sample',
    'Replaceable demo entry showcasing a structured digital marketing carousel and promotional feed layout.',
    'Replace this sample project inside the Admin Dashboard with your actual campaign visuals, project brief, and multi-slide exports.',
    'Demo Showcase',
    '2026',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    '/demo/sub-digital-marketing.jpg',
    'Sample digital marketing campaign cover',
    true,
    'wide',
    ARRAY['Social Media', 'Campaign', 'Carousel'],
    'published',
    1,
    now()
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'Property & Land Showcase Visuals — Sample Slot',
    'property-land-showcase-sample',
    'Replaceable demo entry highlighting editorial property listings and visual storytelling for land marketing.',
    'Upload actual property and Land.com listing visuals, maps, and layout variations directly via /admin/projects.',
    'Demo Showcase',
    '2026',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222205',
    '/demo/sub-land-listings.jpg',
    'Sample land listing marketing visual',
    true,
    'grid',
    ARRAY['Land Listings', 'Real Estate', 'Visual Layout'],
    'published',
    2,
    now()
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'Kinetic Reel & Motion Visual — Sample Slot',
    'kinetic-reel-motion-sample',
    'Replaceable demo entry prepared for short-form reels, animated typography, and promo video embeds.',
    'Use the video uploader or paste a YouTube/Vimeo/MP4 URL in the Admin Dashboard to replace this slot with your motion graphics reel.',
    'Demo Showcase',
    '2026',
    '11111111-1111-4111-8111-111111111102',
    NULL,
    '/demo/cat-motion-graphics.jpg',
    'Sample motion graphics visual cover',
    true,
    'masonry',
    ARRAY['Motion Graphics', 'Reels', 'Video Editing'],
    'published',
    3,
    now()
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'Geometric Editorial Artwork — Sample Slot',
    'geometric-editorial-artwork-sample',
    'Replaceable demo entry representing contemporary Islamic geometric art direction for social media.',
    'Swap this placeholder cover and add multi-image exports from /admin/projects when ready.',
    'Demo Showcase',
    '2025',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222203',
    '/demo/sub-islamic.jpg',
    'Sample Islamic geometric editorial cover',
    true,
    'grid',
    ARRAY['Islamic Design', 'Geometry', 'Editorial'],
    'published',
    4,
    now()
  )
ON CONFLICT (slug) DO NOTHING;

-- 9. Sample Media Gallery entries for the first demo project
INSERT INTO public.project_media (project_id, media_type, url, alt_text, caption, sort_order)
VALUES
  ('33333333-3333-4333-8333-333333333301', 'image', '/demo/sub-digital-marketing.jpg', 'Campaign cover frame', 'Primary campaign composition (demo visual)', 1),
  ('33333333-3333-4333-8333-333333333301', 'image', '/demo/cat-social-media.jpg', 'Feed layout overview', 'Secondary carousel frame (demo visual)', 2);
