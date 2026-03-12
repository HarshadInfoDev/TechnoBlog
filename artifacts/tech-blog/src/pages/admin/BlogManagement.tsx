import { useState } from "react";
import { Link } from "wouter";
import { format, parseISO } from "date-fns";
import { PlusSquare, Search, Eye, EyeOff, Edit2, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useAdminGetBlogs, useAdminDeleteBlog, useAdminTogglePublish } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function BlogManagement() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useAdminGetBlogs({
    page,
    limit: 15,
    search: appliedSearch || undefined,
  });

  const deleteMutation = useAdminDeleteBlog({
    mutation: {
      onSuccess: () => {
        toast({ title: "Post deleted", description: "The blog post was removed." });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      },
      onError: () => toast({ title: "Delete failed", variant: "destructive" }),
    },
  });

  const togglePublishMutation = useAdminTogglePublish({
    mutation: {
      onSuccess: (data) => {
        toast({ title: data.isPublished ? "Post published!" : "Post unpublished." });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      },
      onError: () => toast({ title: "Failed to update publish status", variant: "destructive" }),
    },
  });

  const handleDelete = (id: number, title: string) => {
    if (window.confirm(`Delete "${title}"? This cannot be undone.`)) {
      deleteMutation.mutate({ id });
    }
  };

  const handleTogglePublish = (id: number, currentStatus: boolean) => {
    togglePublishMutation.mutate({ id, data: { isPublished: !currentStatus } });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setPage(1);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Posts</h1>
            <p className="text-muted-foreground mt-1">{data?.total ?? 0} total posts</p>
          </div>
          <Link
            href="/admin/blogs/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20"
          >
            <PlusSquare className="w-4 h-4" />
            New Post
          </Link>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search posts..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors"
          >
            Search
          </button>
          {appliedSearch && (
            <button
              type="button"
              onClick={() => { setSearchInput(""); setAppliedSearch(""); setPage(1); }}
              className="px-4 py-2.5 rounded-xl border text-sm hover:bg-muted transition-colors"
            >
              Clear
            </button>
          )}
        </form>

        {/* Table */}
        <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left px-6 py-3 font-semibold text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">Author</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden lg:table-cell">Date</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Status</th>
                  <th className="text-right px-6 py-3 font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-muted rounded w-3/4" /></td>
                      <td className="px-4 py-4 hidden md:table-cell"><div className="h-4 bg-muted rounded w-20" /></td>
                      <td className="px-4 py-4 hidden lg:table-cell"><div className="h-4 bg-muted rounded w-24" /></td>
                      <td className="px-4 py-4 hidden sm:table-cell"><div className="h-4 bg-muted rounded w-16" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-muted rounded w-24 ml-auto" /></td>
                    </tr>
                  ))
                ) : data?.blogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                      No blog posts found.
                    </td>
                  </tr>
                ) : (
                  data?.blogs.map((blog) => (
                    <tr key={blog.blogId} className={`hover:bg-muted/20 transition-colors ${isFetching ? "opacity-60" : ""}`}>
                      <td className="px-6 py-4">
                        <p className="font-medium line-clamp-1">{blog.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">/{blog.slug}</p>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell text-muted-foreground">{blog.author}</td>
                      <td className="px-4 py-4 hidden lg:table-cell text-muted-foreground">
                        {blog.createdDate ? format(parseISO(blog.createdDate), "MMM dd, yyyy") : "Unknown"}
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          blog.isPublished ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"
                        }`}>
                          {blog.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleTogglePublish(blog.blogId, blog.isPublished)}
                            disabled={togglePublishMutation.isPending}
                            title={blog.isPublished ? "Unpublish" : "Publish"}
                            className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                          >
                            {blog.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <Link
                            href={`/admin/blogs/${blog.blogId}/edit`}
                            className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-primary"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(blog.blogId, blog.title)}
                            disabled={deleteMutation.isPending}
                            className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="px-6 py-4 border-t flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Page {page} of {data.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isFetching}
                  className="p-2 rounded-lg border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages || isFetching}
                  className="p-2 rounded-lg border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
