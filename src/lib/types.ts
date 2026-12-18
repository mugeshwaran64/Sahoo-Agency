export type Settings = {
  brand_name: string;
  tagline: string;
  logo_url: string | null;
  favicon_url: string | null;
  whatsapp: string; // digits with country code, e.g. 918123192020
  email: string;
  address: string;
  site_url: string;
  default_title: string;
  default_description: string;
  og_image: string | null;
  ga_id: string | null; // G-XXXX
  gtm_id: string | null; // GTM-XXXX
  meta_pixel_id: string | null;
  gsc_verification: string | null;
  instagram: string | null;
  linkedin: string | null;
  behance: string | null;
  facebook?: string | null;
  youtube?: string | null;
  bing_verification?: string | null;
  fb_domain_verification?: string | null;
  clarity_id?: string | null;
  gads_id?: string | null; // AW-XXXXXXXXX
  gads_lead_label?: string | null;
};

export type Project = {
  id: string;
  name: string;
  category: string;
  url: string;
  image_url: string;
  logo_url: string | null;
  color: string;
  sort: number;
  published: boolean;
};

export type Theme = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  customers_label: string;
  likes: number;
  logo_text: string;
  logo_bg: string;
  logo_fg: string;
  fade: string;
  ink: string;
  preview_image: string | null;
  demo_url: string | null;
  live_stores: { label: string; url: string }[];
  sort: number;
  published: boolean;
};

export type Review = {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar_url: string | null;
  rating: number;
  featured: boolean;
  sort: number;
  published: boolean;
};

export type Job = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  type: string;
  location: string;
  description: string;
  sort: number;
  published: boolean;
};

export type InstaPost = { id: string; image_url: string; link: string; caption: string; sort: number; published: boolean };

export type PageSeo = { path: string; title: string | null; description: string | null; og_image: string | null };

export type Lead = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email: string | null;
  service: string | null;
  message: string | null;
  page: string | null;
  status: 'new' | 'contacted' | 'won' | 'lost';
  notes: string | null;
};

export type Application = {
  id: string;
  created_at: string;
  job_id: string | null;
  job_title: string | null;
  name: string;
  email: string;
  phone: string | null;
  portfolio: string | null;
  resume_path: string | null;
  message: string | null;
  status: 'new' | 'shortlisted' | 'rejected' | 'hired';
};

export type MediaFile = { path: string; url: string; name: string; size: number; created: string; folder: string };
