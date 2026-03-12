import { pool as dbPool } from "@workspace/db";

export const pool = dbPool;

export interface Blog {
  blog_id: number;
  title: string;
  slug: string;
  short_description: string;
  content: string;
  tags: string[];
  author: string;
  cover_image: string | null;
  is_published: boolean;
  view_count: number;
  created_date: Date;
  updated_date: Date;
}

export interface AdminUser {
  id: number;
  username: string;
  password_hash: string;
}

export function mapBlog(row: Blog) {
  return {
    blogId: row.blog_id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.short_description,
    content: row.content,
    tags: Array.isArray(row.tags) ? row.tags : [],
    author: row.author,
    coverImage: row.cover_image,
    isPublished: row.is_published,
    viewCount: row.view_count,
    createdDate: row.created_date,
    updatedDate: row.updated_date,
  };
}
