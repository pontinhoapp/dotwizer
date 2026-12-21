import { queryOptions } from "@tanstack/react-query";
import type { StatsResponse } from "@pontinho/api-contract";
import { request } from "./client";

export function statsQueryOptions() {
  return queryOptions({
    queryKey: ["stats"],
    queryFn: () => request<StatsResponse>("/stats"),
  });
}
