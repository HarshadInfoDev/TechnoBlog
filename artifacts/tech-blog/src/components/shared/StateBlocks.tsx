import { AlertCircle, Loader2 } from "lucide-react";
import { PageTransition } from "./PageTransition";

export function PageLoader() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
      <Loader2 className="w-12 h-12 text-primary animate-spin" />
      <p className="text-muted-foreground font-medium animate-pulse">Loading...</p>
    </div>
  );
}

export function ErrorState({ message }: { message?: string }) {
  return (
    <PageTransition className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 bg-destructive/10 text-destructive flex items-center justify-center rounded-full mb-6 shadow-sm">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h3 className="text-2xl font-display font-bold mb-2">Something went wrong</h3>
      <p className="text-muted-foreground max-w-md">
        {message || "We encountered an unexpected error while loading this content."}
      </p>
    </PageTransition>
  );
}
