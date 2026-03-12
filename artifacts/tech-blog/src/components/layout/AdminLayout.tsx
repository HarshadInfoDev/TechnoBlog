import { Link, useLocation } from "wouter";
import { ReactNode, useEffect } from "react";
import { 
  LayoutDashboard, 
  FileText, 
  LogOut, 
  PlusSquare,
  Globe
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { PageLoader } from "../shared/StateBlocks";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation('/admin/login');
    }
  }, [isLoading, isAuthenticated, setLocation]);

  if (isLoading || !isAuthenticated) return <PageLoader />;

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/blogs", label: "Manage Blogs", icon: FileText },
    { href: "/admin/blogs/new", label: "Create Post", icon: PlusSquare },
  ];

  return (
    <div className="flex h-screen bg-muted/30 text-foreground font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r flex flex-col hidden md:flex shrink-0 shadow-sm z-10">
        <div className="h-16 flex items-center px-6 border-b">
          <Link href="/admin" className="flex items-center gap-2 font-display font-bold text-xl tracking-tight text-primary">
            ByteStream<span className="text-foreground">Admin</span>
          </Link>
        </div>
        
        <div className="p-4 flex items-center gap-3 border-b border-border/50 bg-muted/10">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            {user?.username?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="overflow-hidden">
            <p className="font-semibold text-sm truncate">{user?.username}</p>
            <p className="text-xs text-muted-foreground">Administrator</p>
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto hide-scrollbar">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <item.icon className={`w-4 h-4 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t space-y-2">
          <Link 
            href="/" 
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            <Globe className="w-4 h-4" />
            View Public Site
          </Link>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 md:hidden flex items-center justify-between px-4 border-b bg-card">
          <span className="font-display font-bold text-lg">Admin</span>
          <button onClick={logout} className="text-sm font-medium text-destructive">Logout</button>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
