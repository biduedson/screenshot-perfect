import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { workspaceQuery } from "./queries";
import { demoCalibrations, demoInstruments } from "./demo";
import type { Calibration, Instrument, Profile } from "./model";
type Workspace = {
  user: User | null;
  instruments: Instrument[];
  calibrations: Calibration[];
  profile: Profile | null;
  demo: boolean;
  loading: boolean;
  error: string | null;
  today: string;
  recovery: boolean;
  refresh: () => Promise<void>;
};
const WorkspaceContext = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState("2026-12-02");
  const queryClient = useQueryClient();
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-CA"));
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) {
        setUser(data.user);
        setReady(true);
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      if (
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "USER_UPDATED" ||
        event === "PASSWORD_RECOVERY"
      ) {
        setUser(session?.user ?? null);
        setReady(true);
        if (event === "SIGNED_OUT") queryClient.removeQueries({ queryKey: ["workspace"] });
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [queryClient]);
  const query = useQuery({ ...workspaceQuery(user?.id ?? ""), enabled: ready && !!user });
  const value: Workspace = {
    user,
    instruments: user ? (query.data?.instruments ?? []) : demoInstruments,
    calibrations: user ? (query.data?.calibrations ?? []) : demoCalibrations,
    profile: query.data?.profile ?? null,
    demo: !user,
    loading: !ready || (!!user && query.isPending),
    error: query.error?.message ?? null,
    today,
    recovery,
    refresh: async () => {
      await queryClient.invalidateQueries({ queryKey: ["workspace"] });
    },
  };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("WorkspaceProvider ausente");
  return ctx;
}
