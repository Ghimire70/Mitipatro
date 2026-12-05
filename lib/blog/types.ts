export const BLOG_CATEGORIES = [
  'calendar',
  'festivals',
  'culture',
  'guides',
  'updates',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface BlogCoverImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export type BlogContentBlock =
  | { type: 'heading'; level: 2 | 3 | 4; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'unordered-list'; items: string[] }
  | { type: 'ordered-list'; items: string[] }
  | { type: 'blockquote'; text: string }
  | {
      type: 'image';
      src: string;
      alt: string;
      caption?: string;
      width?: number;
      height?: number;
    };

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  publishedAt: string;
  updatedAt?: string;
  authorName: string;
  category: BlogCategory;
  language?: 'en' | 'ne';
  tags?: string[];
  coverImage?: BlogCoverImage;
  readingTimeMinutes?: number;
  noindex?: boolean;
  draft?: boolean;
  featured?: boolean;
  relatedSlugs?: string[];
  content: BlogContentBlock[];
}

export interface BlogPostValidationIssue {
  slug?: string;
  field: string;
  message: string;
}
