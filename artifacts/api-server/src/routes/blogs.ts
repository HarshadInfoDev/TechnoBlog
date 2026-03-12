import { Router, type IRouter } from "express";
import { pool, mapBlog } from "../lib/db.js";

const router: IRouter = Router();

router.get("/blogs", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit ?? "10"))));
    const search = String(req.query.search ?? "").trim();
    const tag = String(req.query.tag ?? "").trim();
    const offset = (page - 1) * limit;

    let conditions = ["is_published = true"];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR short_description ILIKE $${params.length})`);
    }

    if (tag) {
      params.push(tag);
      conditions.push(`$${params.length} = ANY(tags)`);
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

router.get("/blogs/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    const result = await pool.query(
      "SELECT * FROM blogs WHERE slug = $1 AND is_published = true",
      [slug]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Not Found", message: "Blog not found" });
      return;
    }

    await pool.query(
      "UPDATE blogs SET view_count = view_count + 1 WHERE slug = $1",
      [slug]
    );

    const blog = result.rows[0];
    blog.view_count += 1;

    res.json(mapBlog(blog));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: "Failed to fetch blog" });
  }
});

export default router;
