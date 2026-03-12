import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { pool, mapBlog } from "../lib/db.js";
import {
  requireAuth,
  validateAdminCredentials,
  createSession,
  deleteSession,
  getSessionAdmin,
  setSessionCookie,
  clearSessionCookie,
} from "../lib/auth.js";

const router: IRouter = Router();

const uploadDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    cb(null, name);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post("/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body as { username: string; password: string };
    if (!username || !password) {
      res.status(400).json({ error: "Bad Request", message: "Username and password required" });
      return;
    }
    const admin = await validateAdminCredentials(username, password);
    if (!admin) {
      res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
      return;
    }
    const sessionId = await createSession(admin.id);
    setSessionCookie(res, sessionId);
    res.json({ success: true, message: "Login successful", admin: { id: admin.id, username: admin.username } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Login failed" });
  }
});

router.post("/admin/logout", async (req, res) => {
  try {
    const sessionId = req.cookies?.["tech_blog_session"];
    if (sessionId) {
      await deleteSession(sessionId);
    }
    clearSessionCookie(res);
    res.json({ success: true, message: "Logged out" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Logout failed" });
  }
});

router.get("/admin/me", async (req, res) => {
  try {
    const sessionId = req.cookies?.["tech_blog_session"];
    if (!sessionId) {
      res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
      return;
    }
    const admin = await getSessionAdmin(sessionId);
    if (!admin) {
      res.status(401).json({ error: "Unauthorized", message: "Session expired" });
      return;
    }
    res.json({ id: admin.id, username: admin.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to get admin info" });
  }
});

router.get("/admin/blogs", requireAuth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const search = String(req.query.search ?? "").trim();
    const offset = (page - 1) * limit;

    let conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR short_description ILIKE $${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*) as total FROM blogs ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT blog_id, title, slug, short_description, tags, author, cover_image, is_published, view_count, created_date, updated_date, '' as content
       FROM blogs ${whereClause}
       ORDER BY created_date DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      blogs: result.rows.map(mapBlog),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to fetch blogs" });
  }
});

router.post("/admin/blogs", requireAuth, async (req, res) => {
  try {
    const { title, slug, shortDescription, content, tags, author, coverImage, isPublished } = req.body as {
      title: string;
      slug?: string;
      shortDescription: string;
      content: string;
      tags: string[];
      author: string;
      coverImage?: string;
      isPublished?: boolean;
    };

    if (!title || !shortDescription || !content || !author) {
      res.status(400).json({ error: "Bad Request", message: "Missing required fields" });
      return;
    }

    const finalSlug = slug || generateSlug(title);

    const result = await pool.query(
      `INSERT INTO blogs (title, slug, short_description, content, tags, author, cover_image, is_published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, finalSlug, shortDescription, content, tags || [], author, coverImage || null, isPublished ?? false]
    );

    res.status(201).json(mapBlog(result.rows[0]));
  } catch (err: any) {
    if (err?.code === "23505") {
      res.status(409).json({ error: "Conflict", message: "Slug already exists" });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to create blog" });
  }
});

router.get("/admin/blogs/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pool.query("SELECT * FROM blogs WHERE blog_id = $1", [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Not Found", message: "Blog not found" });
      return;
    }
    res.json(mapBlog(result.rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to fetch blog" });
  }
});

router.put("/admin/blogs/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, slug, shortDescription, content, tags, author, coverImage, isPublished } = req.body as {
      title?: string;
      slug?: string;
      shortDescription?: string;
      content?: string;
      tags?: string[];
      author?: string;
      coverImage?: string | null;
      isPublished?: boolean;
    };

    const existing = await pool.query("SELECT * FROM blogs WHERE blog_id = $1", [id]);
    if (existing.rows.length === 0) {
      res.status(404).json({ error: "Not Found", message: "Blog not found" });
      return;
    }

    const current = existing.rows[0];
    const result = await pool.query(
      `UPDATE blogs SET
        title = $1, slug = $2, short_description = $3, content = $4,
        tags = $5, author = $6, cover_image = $7, is_published = $8,
        updated_date = NOW()
       WHERE blog_id = $9
       RETURNING *`,
      [
        title ?? current.title,
        slug ?? current.slug,
        shortDescription ?? current.short_description,
        content ?? current.content,
        tags ?? current.tags,
        author ?? current.author,
        coverImage !== undefined ? coverImage : current.cover_image,
        isPublished !== undefined ? isPublished : current.is_published,
        id,
      ]
    );

    res.json(mapBlog(result.rows[0]));
  } catch (err: any) {
    if (err?.code === "23505") {
      res.status(409).json({ error: "Conflict", message: "Slug already exists" });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to update blog" });
  }
});

router.delete("/admin/blogs/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pool.query("DELETE FROM blogs WHERE blog_id = $1 RETURNING blog_id", [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Not Found", message: "Blog not found" });
      return;
    }
    res.json({ success: true, message: "Blog deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to delete blog" });
  }
});

router.patch("/admin/blogs/:id/publish", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { isPublished } = req.body as { isPublished: boolean };

    const result = await pool.query(
      "UPDATE blogs SET is_published = $1, updated_date = NOW() WHERE blog_id = $2 RETURNING *",
      [isPublished, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Not Found", message: "Blog not found" });
      return;
    }

    res.json(mapBlog(result.rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to toggle publish" });
  }
});

router.post("/admin/upload", requireAuth, upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "Bad Request", message: "No image uploaded" });
      return;
    }
    const url = `/api/uploads/${req.file.filename}`;
    res.json({ url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Upload failed" });
  }
});

router.get("/admin/tags", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT DISTINCT unnest(tags) as tag FROM blogs ORDER BY tag"
    );
    res.json({ tags: result.rows.map((r: { tag: string }) => r.tag) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to fetch tags" });
  }
});

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .slice(0, 100);
}

export default router;
