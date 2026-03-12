import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const blogsTable = pgTable("blogs", {
  blogId: serial("blog_id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  shortDescription: text("short_description").notNull(),
  content: text("content").notNull(),
  tags: text("tags").array().notNull().default([]),
  author: text("author").notNull(),
  coverImage: text("cover_image"),
  isPublished: boolean("is_published").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0),
  createdDate: timestamp("created_date", { withTimezone: true }).notNull().defaultNow(),
  updatedDate: timestamp("updated_date", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBlogSchema = createInsertSchema(blogsTable).omit({
  blogId: true,
  createdDate: true,
  updatedDate: true,
  viewCount: true,
});

export type InsertBlog = z.infer<typeof insertBlogSchema>;
export type Blog = typeof blogsTable.$inferSelect;

export const adminUsersTable = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userSessionsTable = pgTable("user_sessions", {
  sessionId: text("session_id").primaryKey(),
  adminId: integer("admin_id").notNull().references(() => adminUsersTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export type AdminUser = typeof adminUsersTable.$inferSelect;
export type UserSession = typeof userSessionsTable.$inferSelect;
