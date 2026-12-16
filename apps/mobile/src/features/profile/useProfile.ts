import { useQuery } from "@tanstack/react-query";
import { profileQueryOptions } from "@/shared/api/profile";

export function useProfile({ signedIn }: { signedIn: boolean }) {
  const query = useQuery({ ...profileQueryOptions(), enabled: signedIn });

  return {
    profile: query.data,
    loading: signedIn && query.isLoading,
    failed: signedIn && query.isLoadingError,
    retry: () => query.refetch(),
  };
}
