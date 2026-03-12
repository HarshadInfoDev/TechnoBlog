import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, Code2 } from "lucide-react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useAdminLogin, getGetAdminMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { PageTransition } from "@/components/shared/PageTransition";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  });

  const loginMutation = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        toast({ title: "Welcome back!", description: "Access granted to admin panel." });
        queryClient.setQueryData(getGetAdminMeQueryKey(), data.admin);
        setLocation('/admin');
      },
      onError: (err) => {
        toast({ 
          title: "Authentication Failed", 
          description: err.message || "Invalid credentials provided.", 
          variant: "destructive" 
        });
      }
    }
  });

  return (
    <PageTransition className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md bg-card rounded-3xl shadow-2xl border border-border/50 overflow-hidden">
        <div className="p-8 md:p-10">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-primary/10 text-primary flex items-center justify-center rounded-2xl">
              <Code2 className="w-8 h-8" />
            </div>
          </div>
          
          <h1 className="text-2xl font-display font-bold text-center mb-2">Admin Portal</h1>
          <p className="text-muted-foreground text-center mb-8">Sign in to manage the platform.</p>
          
          <form onSubmit={handleSubmit((data) => loginMutation.mutate({ data }))} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2">Username</label>
              <input
                type="text"
                {...register("username")}
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                placeholder="admin"
              />
              {errors.username && <p className="text-destructive text-sm mt-1">{errors.username.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2">Password</label>
              <input
                type="password"
                {...register("password")}
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-destructive text-sm mt-1">{errors.password.message}</p>}
            </div>
            
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loginMutation.isPending ? "Authenticating..." : (
                <>
                  <Lock className="w-5 h-5" />
                  Sign In securely
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}
