export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon_name: string;
  sort_order: number;
}

export interface SummaryRow {
  label: string;
  value: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Opportunity {
  id: number;
  source_hash: string;
  slug: string;
  category_id: number;
  category_slug: string;
  category_name: string;
  category_icon: string;
  entity_id: number;
  entity_slug: string;
  entity_name: string;
  entity_short_name: string | null;
  external_code: string | null;
  title: string;
  meta_description: string;
  location: string;
  benefit_summary: string;
  modality: string;
  published_at: string;
  deadline_at: string | null;
  editorial_intro: string;
  requirements: string[];
  application_steps: string[];
  contextual_block_title: string;
  contextual_checklist: string[];
  faqs: FaqItem[];
  summary_table: SummaryRow[];
  image_url: string | null;
  official_source_url: string;
  official_source_label: string;
  status: "draft" | "active" | "expired" | "archived";
  noindex_after: string | null;
  is_noindex: boolean;
  source_key: string | null;
  sector_name: string | null;
  contract_type: string | null;
  work_schedule: string | null;
  education_level: string | null;
  experience_years: number | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_period: string | null;
  salary_disclosed: boolean;
  salary_note: string | null;
  department_code: string | null;
  province_code: string | null;
  district_code: string | null;
  department_name: string | null;
  company_logo_url: string | null;
  open_positions: number | null;
  application_url: string | null;
  is_remote: boolean;
}

export interface EvergreenGuide {
  id: number;
  slug: string;
  category_id: number | null;
  category_slug: string | null;
  category_name: string | null;
  title: string;
  meta_description: string;
  excerpt: string;
  image_url: string | null;
  content_markdown: string;
  reading_time_minutes: number;
  word_count: number;
  faqs: FaqItem[];
  published_at: string;
  updated_at: string;
}

export interface OpportunityListItem {
  id: number;
  slug: string;
  category_slug: string;
  category_name: string;
  category_icon: string;
  title: string;
  image_url: string | null;
  status: "draft" | "active" | "expired" | "archived";
  published_at: string;
  deadline_at: string | null;
  entity_name: string;
  entity_short_name: string | null;
  location: string;
  benefit_summary?: string | null;
  source_key: string | null;
  sector_name: string | null;
  contract_type: string | null;
  work_schedule: string | null;
  education_level: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_period: string | null;
  salary_disclosed: boolean;
  salary_note: string | null;
  department_name: string | null;
  company_logo_url: string | null;
  open_positions: number | null;
  is_remote: boolean;
}

export interface FeedPage {
  items: OpportunityListItem[];
  nextCursor: string | null;
  total: number;
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export interface JobFacets {
  departments: FacetOption[];
  contracts: FacetOption[];
  schedules: FacetOption[];
  educations: FacetOption[];
  sectors: FacetOption[];
  salary: FacetOption[];
  total: number;
}

export interface Suggestion {
  slug: string;
  title: string;
  category_slug: string;
  category_name: string;
  entity_short_name: string | null;
}
