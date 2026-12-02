import { queryOptions } from "@tanstack/react-query";
import { fetchWorkspace } from "./workspace.functions";
export const workspaceQuery = (userId: string) =>
  queryOptions({
    queryKey: ["workspace", userId],
    queryFn: () => fetchWorkspace(),
    staleTime: 30_000,
  });
