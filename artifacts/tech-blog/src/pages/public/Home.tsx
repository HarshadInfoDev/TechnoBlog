import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Terminal, FileText } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { BlogCard, BlogCardSkeleton } from "@/components/blog/BlogCard";
import { useGetPublishedBlogs } from "@workspace/api-client-react";
import { PageTransition } from "@/components/shared/PageTransition";

export default function Home() {
  const { data, isLoading } = useGetPublishedBlogs({ page: 1, limit: 3 });

  return (
    <PublicLayout>
      <PageTransition>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-foreground text-background py-24 md:py-32 lg:py-40">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            {/* landing page hero scenic futuristic technology pattern */}
            <img
              src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=80"
              alt="Technology abstract background"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground to-transparent" />
          </div>
          
          <div className="max-w-7xl relative z-10 mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white text-xs font-semibold uppercase tracking-widest mb-8"
            >
              <Terminal className="w-4 h-4 text-primary" />
              Developer Journal
            </motion.div>
            
            <motion.h1
              className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-tight mb-8 leading-[1.1]"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            >
              The Forefront of <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Engineering.</span>
            </motion.h1>
            
            <motion.p
              className="text-xl md:text-2xl text-muted max-w-2xl mx-auto mb-12 leading-relaxed"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
            >
              Deep technical dives into distributed systems, frontend architecture, and the beautiful chaos of software development.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link 
                href="/blogs" 
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all hover:scale-105 hover:shadow-xl hover:shadow-primary/30 active:scale-95"
              >
                Read Latest Articles
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Latest Articles */}
        <section className="py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Latest Writings</h2>
                <p className="text-muted-foreground max-w-xl">
                  Stay updated with our newest technical articles, tutorials, and engineering stories.
                </p>
              </div>
              <Link 
                href="/blogs" 
                className="inline-flex items-center font-semibold text-primary hover:text-primary/80 transition-colors group"
              >
                View all articles
                <ArrowRight className="ml-1 w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading ? (
                <>
                  <BlogCardSkeleton />
                  <BlogCardSkeleton />
                  <BlogCardSkeleton />
                </>
              ) : (
                data?.blogs.map((blog) => (
                  <BlogCard key={blog.blogId} blog={blog} />
                ))
              )}
            </div>
            
            {!isLoading && (!data?.blogs || data.blogs.length === 0) && (
              <div className="text-center py-20 bg-card rounded-3xl border border-dashed">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-foreground">No articles published yet</h3>
                <p className="text-muted-foreground mt-2">Check back soon for new content.</p>
              </div>
            )}
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
