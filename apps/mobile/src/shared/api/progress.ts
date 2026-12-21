import { queryOptions } from "@tanstack/react-query";
import type { ProgressResponse, RankingResponse } from "@pontinho/api-contract";
import { request } from "./client";

export function progressQueryOptions() {
  return queryOptions({
    queryKey: ["progress"],
    queryFn: () => request<ProgressResponse>("/progress"),
  });
}

export function rankingQueryOptions() {
  return queryOptions({
    queryKey: ["ranking"],
    queryFn: () => request<RankingResponse>("/progress/ranking"),
  });
}
