import { Link } from "wouter";
import { format, parseISO } from "date-fns";
import { Calendar, Eye } from "lucide-react";
import { Blog } from "@workspace/api-client-react";

export function BlogCard({ blog }: { blog: Blog }) {
  const displayDate = blog.createdDate ? format(parseISO(blog.createdDate), "MMM dd, yyyy") : "Unknown Date";

  return (
    <div className="group relative flex flex-col bg-card rounded-2xl border border-border/50 overflow-hidden hover:shadow-2xl hover:border-primary/20 transition-all duration-300 hover:-translate-y-1">
      <div className="aspect-[16/9] w-full bg-muted relative overflow-hidden">
        {blog.coverImage ? (
          <img 
            src={blog.coverImage} 
            alt={blog.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 text-primary/40 font-display font-bold text-6xl">
            {blog.title.charAt(0)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {blog.tags?.slice(0, 3).map(tag => (
            <span key={tag} className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 bg-primary/10 text-primary rounded-full">
              {tag}
            </span>
          ))}
        </div>
        
        <h3 className="font-display font-bold text-xl mb-3 text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-tight">
          <Link href={`/blog/${blog.slug}`} className="before:absolute before:inset-0">
            {blog.title}
          </Link>
        </h3>
        
        <p className="text-muted-foreground text-sm mb-6 line-clamp-3 flex-grow leading-relaxed">
          {blog.shortDescription}
        </p>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-4 border-t border-border/50">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px]">
              {blog.author?.charAt(0) || 'A'}
            </span>
            {blog.author}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {blog.viewCount || 0}</span>
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {displayDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BlogCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm">
      <div className="aspect-[16/9] w-full bg-muted animate-pulse" />
      <div className="p-6 space-y-4">
        <div className="h-5 w-24 bg-muted animate-pulse rounded-full" />
        <div className="h-7 w-full bg-muted animate-pulse rounded-md" />
        <div className="h-7 w-3/4 bg-muted animate-pulse rounded-md" />
        <div className="space-y-2 pt-2">
          <div className="h-4 w-full bg-muted animate-pulse rounded-md" />
          <div className="h-4 w-5/6 bg-muted animate-pulse rounded-md" />
        </div>
        <div className="pt-4 border-t border-border/50 flex justify-between">
          <div className="h-4 w-20 bg-muted animate-pulse rounded-md" />
          <div className="h-4 w-24 bg-muted animate-pulse rounded-md" />
        </div>
      </div>
    </div>
  );
}
