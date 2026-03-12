import { useQueryClient } from "@tanstack/react-query";
import { useGetAdminMe, useAdminLogout, getGetAdminMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: user, isLoading, error } = useGetAdminMe({
    query: { 
      retry: false,
      staleTime: 1000 * 60 * 5 // 5 minutes
    }
  });

  const logoutMutation = useAdminLogout({
    mutation: {
      onSuccess: () => {
        queryClient.setQueryData(getGetAdminMeQueryKey(), null);
        toast({ title: "Logged out", description: "You have been securely logged out." });
        setLocation("/admin/login");
      },
      onError: () => {
        toast({ 
          title: "Logout failed", 
          description: "Something went wrong while logging out.", 
          variant: "destructive" 
        });
      }
    }
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    logout: () => logoutMutation.mutate()
  };
}
