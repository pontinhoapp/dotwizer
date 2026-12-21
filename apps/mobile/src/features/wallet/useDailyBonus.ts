import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/shared/api/client";
import { progressQueryOptions } from "@/shared/api/progress";
import { claimDailyBonus, walletQueryOptions } from "@/shared/api/wallet";

function visibleError(error: Error | null) {
  if (!error) {
    return "";
  }
  if (error instanceof ApiError && error.code === "dailyBonusAlreadyClaimed") {
    return "";
  }
  return error.message;
}

export function useDailyBonus({ onClaimed }: { onClaimed: () => void }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: claimDailyBonus,
    onSuccess: async ({ balance }) => {
      await queryClient.invalidateQueries(progressQueryOptions());
      queryClient.setQueryData(walletQueryOptions().queryKey, { balance, dailyBonusAvailable: false });
      onClaimed();
    },
    onSettled: () => queryClient.invalidateQueries(walletQueryOptions()),
  });

  return {
    claim: () => mutation.mutate(),
    pending: mutation.isPending,
    error: visibleError(mutation.error),
  };
}
