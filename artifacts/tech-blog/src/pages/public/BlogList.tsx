import { useState, FormEvent } from "react";
import { Search, Hash, ChevronLeft, ChevronRight } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { BlogCard, BlogCardSkeleton } from "@/components/blog/BlogCard";
import { useGetPublishedBlogs } from "@workspace/api-client-react";
import { PageTransition } from "@/components/shared/PageTransition";
import { ErrorState } from "@/components/shared/StateBlocks";

export default function BlogList() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  
  const { data, isLoading, error, isFetching } = useGetPublishedBlogs({ 
    page, 
    limit: 9, 
    search: appliedSearch || undefined 
  });

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setPage(1); // Reset to first page on new search
  };

  const clearSearch = () => {
    setSearchInput("");
    setAppliedSearch("");
    setPage(1);
  };

  if (error) return <PublicLayout><ErrorState /></PublicLayout>;

  return (
    <PublicLayout>
      <PageTransition className="pt-8 pb-24">
        {/* Header & Search */}
        <div className="bg-card border-b pb-12 pt-8 mb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-6">Explore the Archives</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Discover articles on system architecture, web development, and engineering best practices.
            </p>
            
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-muted-foreground" />
              <input 
                type="text" 
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search articles by title or tag..." 
                className="w-full pl-12 pr-24 py-4 rounded-full border-2 border-border bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg shadow-sm outline-none"
              />
              <button 
                type="submit"
                className="absolute right-2 px-5 py-2 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary/90 transition-colors"
              >
                Search
              </button>
            </form>
            
            {appliedSearch && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <span className="text-muted-foreground">Showing results for:</span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">
                  <Hash className="w-3.5 h-3.5" />
                  {appliedSearch}
                </span>
                <button onClick={clearSearch} className="text-sm underline text-muted-foreground hover:text-foreground">Clear</button>
              </div>
            )}
          </div>
        </div>

        {/* Blog Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading || (isFetching && !data) ? (
              Array.from({ length: 6 }).map((_, i) => <BlogCardSkeleton key={i} />)
            ) : data?.blogs.length === 0 ? (
              <div className="col-span-full py-20 text-center text-muted-foreground">
                <p className="text-xl font-medium mb-2">No articles found.</p>
                <p>Try adjusting your search criteria.</p>
              </div>
            ) : (
              data?.blogs.map((blog) => (
                <BlogCard key={blog.blogId} blog={blog} />
              ))
            )}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="mt-16 flex items-center justify-center gap-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || isFetching}
                className="p-3 rounded-full border bg-card hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-medium text-muted-foreground">
                Page <span className="text-foreground">{page}</span> of {data.totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages || isFetching}
                className="p-3 rounded-full border bg-card hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </PageTransition>
    </PublicLayout>
  );
}
