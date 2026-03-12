import { PublicLayout } from "@/components/layout/PublicLayout";
import { useGetBlogBySlug } from "@workspace/api-client-react";
import { format, parseISO } from "date-fns";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PageLoader, ErrorState } from "@/components/shared/StateBlocks";
import { PageTransition } from "@/components/shared/PageTransition";
import { Calendar, User, Eye, Hash } from "lucide-react";

export default function BlogDetail({ params }: { params: { slug: string } }) {
  const { data: blog, isLoading, error } = useGetBlogBySlug(params.slug, {
    query: { retry: 1 }
  });

  if (isLoading) return <PublicLayout><PageLoader /></PublicLayout>;
  if (error || !blog) return <PublicLayout><ErrorState message="Blog post not found or might be unpublished." /></PublicLayout>;

  return (
    <PublicLayout>
      <PageTransition>
        <article className="pb-24">
          {/* Header */}
          <header className="bg-card border-b pt-16 pb-12 mb-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                 {blog.tags?.map(tag => (
                   <span key={tag} className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider px-3 py-1 bg-primary/10 text-primary rounded-full">
                     <Hash className="w-3 h-3" />
                     {tag}
                   </span>
                 ))}
              </div>
              
              <h1 className="text-4xl md:text-6xl font-display font-extrabold text-foreground mb-6 leading-tight">
                {blog.title}
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto font-light leading-relaxed">
                {blog.shortDescription}
              </p>
              
              <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm font-medium text-muted-foreground border-t pt-8">
                <div className="flex items-center gap-2 text-foreground">
                  <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
                    {blog.author.charAt(0)}
                  </div>
                  {blog.author}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {format(parseISO(blog.createdDate), "MMMM dd, yyyy")}
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  {blog.viewCount || 0} reads
                </div>
              </div>
            </div>
          </header>

          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            {blog.coverImage && (
              <div className="w-full aspect-[2/1] md:aspect-[21/9] rounded-3xl overflow-hidden mb-16 shadow-2xl shadow-black/10 border border-border/50">
                <img 
                  src={blog.coverImage} 
                  alt={blog.title} 
                  className="w-full h-full object-cover" 
                />
              </div>
            )}

            <div className="prose prose-lg md:prose-xl prose-blue dark:prose-invert max-w-none font-sans leading-relaxed text-foreground/90">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {blog.content}
              </ReactMarkdown>
            </div>
          </div>
        </article>
      </PageTransition>
    </PublicLayout>
  );
}
