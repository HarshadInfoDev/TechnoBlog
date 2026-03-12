import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import { Code2, Github, Twitter, Linkedin } from "lucide-react";

export function PublicLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col font-sans bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 w-full glass transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <img 
              src={`${import.meta.env.BASE_URL}images/tech-blog-logo.png`} 
              alt="ByteStream Logo" 
              className="w-8 h-8 group-hover:scale-110 transition-transform duration-300"
            />
            <span className="font-display font-bold text-xl tracking-tight">ByteStream</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              href="/" 
              className={`text-sm font-medium transition-colors hover:text-primary ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              Home
            </Link>
            <Link 
              href="/blogs" 
              className={`text-sm font-medium transition-colors hover:text-primary ${location === '/blogs' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              Articles
            </Link>
          </nav>
          
          <div className="flex items-center gap-4">
            <Link 
              href="/admin/login" 
              className="hidden sm:flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Admin
            </Link>
            <Link 
              href="/blogs" 
              className="px-5 py-2 text-sm font-semibold rounded-full bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-md hover:shadow-primary/20 transition-all hover:-translate-y-0.5"
            >
              Read Now
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="border-t bg-muted/30 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <Code2 className="w-6 h-6 text-primary" />
                <span className="font-display font-bold text-xl">ByteStream</span>
              </Link>
              <p className="text-muted-foreground max-w-sm mb-6 leading-relaxed">
                The forefront of software engineering, system design, and coding practices. Deep dives by the engineers building the future.
              </p>
              <div className="flex items-center gap-4 text-muted-foreground">
                <a href="#" className="hover:text-primary transition-colors"><Twitter className="w-5 h-5" /></a>
                <a href="#" className="hover:text-primary transition-colors"><Github className="w-5 h-5" /></a>
                <a href="#" className="hover:text-primary transition-colors"><Linkedin className="w-5 h-5" /></a>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 font-display">Navigation</h4>
              <ul className="space-y-3 text-muted-foreground text-sm">
                <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li><Link href="/blogs" className="hover:text-primary transition-colors">All Articles</Link></li>
                <li><Link href="/admin/login" className="hover:text-primary transition-colors">Admin Login</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 font-display">Legal</h4>
              <ul className="space-y-3 text-muted-foreground text-sm">
                <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} ByteStream. All rights reserved.</p>
            <p className="mt-2 md:mt-0 flex items-center gap-1">
              Built with precision.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
