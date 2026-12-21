import { infiniteQueryOptions } from "@tanstack/react-query";
import type { StatementResponse } from "@pontinho/api-contract";
import { request } from "./client";

export function statementQueryOptions() {
  return infiniteQueryOptions({
    queryKey: ["statement"],
    queryFn: ({ pageParam }) => request<StatementResponse>(pageParam ? `/wallet/statement?before=${pageParam}` : "/wallet/statement"),
    initialPageParam: "",
    getNextPageParam: ({ nextBefore }) => nextBefore,
  });
}
