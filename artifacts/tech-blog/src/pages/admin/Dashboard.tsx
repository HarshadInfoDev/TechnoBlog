import { Link } from "wouter";
import { FileText, Eye, CheckCircle, PlusSquare, ArrowRight } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useAdminGetBlogs } from "@workspace/api-client-react";
import { format, parseISO } from "date-fns";

export default function AdminDashboard() {
  const { data, isLoading } = useAdminGetBlogs({ page: 1, limit: 100 });

  const totalBlogs = data?.total ?? 0;
  const publishedBlogs = data?.blogs.filter((b) => b.isPublished).length ?? 0;
  const totalViews = data?.blogs.reduce((acc, b) => acc + (b.viewCount ?? 0), 0) ?? 0;
  const recentBlogs = data?.blogs.slice(0, 5) ?? [];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Overview of your tech blog platform</p>
          </div>
          <Link
            href="/admin/blogs/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20"
          >
            <PlusSquare className="w-4 h-4" />
            New Post
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Posts", value: isLoading ? "—" : totalBlogs, icon: FileText, color: "primary" },
            { label: "Published", value: isLoading ? "—" : publishedBlogs, icon: CheckCircle, color: "green" },
            { label: "Total Views", value: isLoading ? "—" : totalViews, icon: Eye, color: "blue" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card rounded-2xl border p-6 flex items-center gap-4 shadow-sm">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                stat.color === "primary" ? "bg-primary/10 text-primary" :
                stat.color === "green" ? "bg-green-100 text-green-600" :
                "bg-blue-100 text-blue-600"
              }`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Posts */}
        <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h2 className="font-bold text-lg">Recent Posts</h2>
            <Link href="/admin/blogs" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-6 py-4 flex items-center gap-4 animate-pulse">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/4" />
                  </div>
                  <div className="h-6 bg-muted rounded w-20" />
                </div>
              ))
            ) : recentBlogs.length === 0 ? (
              <div className="px-6 py-12 text-center text-muted-foreground">
                <p>No blog posts yet.</p>
                <Link href="/admin/blogs/new" className="text-primary hover:underline text-sm mt-2 inline-block">
                  Create your first post
                </Link>
              </div>
            ) : (
              recentBlogs.map((blog) => (
                <div key={blog.blogId} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{blog.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {blog.createdDate ? format(parseISO(blog.createdDate), "MMM dd, yyyy") : "Unknown"}
                      {" · "}
                      {blog.author}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      blog.isPublished ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"
                    }`}>
                      {blog.isPublished ? "Published" : "Draft"}
                    </span>
                    <Link href={`/admin/blogs/${blog.blogId}/edit`} className="text-xs text-primary hover:underline font-medium">
                      Edit
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
