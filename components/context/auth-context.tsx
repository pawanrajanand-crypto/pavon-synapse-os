"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { Era835AuditReport } from "@/lib/era-835-audit-engine";

const SUPABASE_CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function loadSupabaseBrowserClient() {
  if (!SUPABASE_CONFIGURED) return null;
  const { getSupabaseBrowserClient } = await import("@/lib/supabase");
  return getSupabaseBrowserClient();
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  organization: string | null;
  org_type: string | null;
  plan_tier: "free" | "pro_biller" | "clinic_growth" | "health_system" | "enterprise";
  stripe_customer_id: string | null;
  subscription_status: string | null;
  current_period_end: string | null;
}

export interface SavedAuditRow {
  id: string;
  file_label: string;
  payer_name: string;
  total_claims: number;
  denied_claims: number;
  total_billed: number;
  total_denied: number;
  total_expected_recovery: number;
  total_plb_offsets: number;
  phi_redactions_applied: number;
  safe_harbor_verified: boolean;
  report_json: Era835AuditReport;
  created_at: string;
  storageMode?: "supabase" | "local";
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  supabaseReady: boolean;
  savedAudits: SavedAuditRow[];
  openAuthModal: (defaultTab?: "signin" | "signup") => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshSavedAudits: () => Promise<void>;
  saveAuditReport: (
    report: Era835AuditReport,
    phiRedactionsApplied: number
  ) => Promise<{ ok: boolean; mode: "supabase" | "local"; error?: string }>;
  deleteSavedAudit: (id: string) => Promise<void>;
}

const LOCAL_STORAGE_KEY = "pavon_dcr_local_audits_v1";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [savedAudits, setSavedAudits] = useState<SavedAuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLocalAudits = useCallback((): SavedAuditRow[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as SavedAuditRow[];
    } catch {
      return [];
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const sb = await loadSupabaseBrowserClient();
    if (!sb) return;
    const {
      data: { user: currentUser },
    } = await sb.auth.getUser();
    if (!currentUser) {
      setProfile(null);
      return;
    }
    const { data } = await sb
      .from("profiles")
      .select("*")
      .eq("id", currentUser.id)
      .maybeSingle();
    if (data) {
      setProfile(data as UserProfile);
    } else {
      setProfile({
        id: currentUser.id,
        email: currentUser.email || "",
        full_name: (currentUser.user_metadata?.full_name as string) || null,
        organization: (currentUser.user_metadata?.organization as string) || null,
        org_type: (currentUser.user_metadata?.org_type as string) || null,
        plan_tier: "free",
        stripe_customer_id: null,
        subscription_status: "inactive",
        current_period_end: null,
      });
    }
  }, []);

  const refreshSavedAudits = useCallback(async () => {
    const sb = await loadSupabaseBrowserClient();
    if (sb) {
      const {
        data: { user: currentUser },
      } = await sb.auth.getUser();
      if (currentUser) {
        const { data } = await sb
          .from("saved_audits")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30);
        if (data) {
          setSavedAudits(
            (data as SavedAuditRow[]).map((r) => ({ ...r, storageMode: "supabase" }))
          );
          return;
        }
      }
    }
    setSavedAudits(loadLocalAudits());
  }, [loadLocalAudits]);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    if (!SUPABASE_CONFIGURED) {
      queueMicrotask(() => {
        if (cancelled) return;
        setSavedAudits(loadLocalAudits());
        setLoading(false);
      });
      return () => {
        cancelled = true;
      };
    }

    void loadSupabaseBrowserClient().then((sb) => {
      if (cancelled) return;
      if (!sb) {
        setSavedAudits(loadLocalAudits());
        setLoading(false);
        return;
      }

      sb.auth.getSession().then(({ data }) => {
        if (cancelled) return;
        setUser(data.session?.user ?? null);
        setLoading(false);
        if (data.session?.user) {
          refreshProfile();
          refreshSavedAudits();
        } else {
          setSavedAudits(loadLocalAudits());
        }
      });

      const {
        data: { subscription },
      } = sb.auth.onAuthStateChange((_event, session) => {
        if (cancelled) return;
        setUser(session?.user ?? null);
        if (session?.user) {
          refreshProfile();
          refreshSavedAudits();
        } else {
          setProfile(null);
          setSavedAudits(loadLocalAudits());
        }
      });

      unsubscribe = () => subscription.unsubscribe();
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [loadLocalAudits, refreshProfile, refreshSavedAudits]);

  const openAuthModal = useCallback((defaultTab: "signin" | "signup" = "signin") => {
    window.dispatchEvent(
      new CustomEvent("dcr:open-auth-modal", { detail: { tab: defaultTab } })
    );
  }, []);

  const signOut = useCallback(async () => {
    const sb = await loadSupabaseBrowserClient();
    if (sb) {
      await sb.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    setSavedAudits(loadLocalAudits());
  }, [loadLocalAudits]);

  const saveAuditReport = useCallback(
    async (
      report: Era835AuditReport,
      phiRedactionsApplied: number
    ): Promise<{ ok: boolean; mode: "supabase" | "local"; error?: string }> => {
      const sb = await loadSupabaseBrowserClient();
      if (sb && user) {
        const { error } = await sb.from("saved_audits").insert({
          user_id: user.id,
          file_label: report.fileLabel,
          payer_name: report.payerName,
          total_claims: report.totalClaims,
          denied_claims: report.deniedClaims,
          total_billed: report.totalBilled,
          total_denied: report.totalDenied,
          total_expected_recovery: report.totalExpectedRecovery,
          total_plb_offsets: report.totalPlbOffsets,
          phi_redactions_applied: phiRedactionsApplied,
          safe_harbor_verified: true,
          report_json: report,
        });
        if (error) {
          return { ok: false, mode: "supabase", error: error.message };
        }
        await refreshSavedAudits();
        return { ok: true, mode: "supabase" };
      }

      // Local browser workspace fallback when user is in unauthenticated / local mode
      const localRow: SavedAuditRow = {
        id: `local-${Date.now()}`,
        file_label: report.fileLabel,
        payer_name: report.payerName,
        total_claims: report.totalClaims,
        denied_claims: report.deniedClaims,
        total_billed: report.totalBilled,
        total_denied: report.totalDenied,
        total_expected_recovery: report.totalExpectedRecovery,
        total_plb_offsets: report.totalPlbOffsets,
        phi_redactions_applied: phiRedactionsApplied,
        safe_harbor_verified: true,
        report_json: report,
        created_at: new Date().toISOString(),
        storageMode: "local",
      };
      const next = [localRow, ...loadLocalAudits()].slice(0, 20);
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      setSavedAudits(next);
      return { ok: true, mode: "local" };
    },
    [user, loadLocalAudits, refreshSavedAudits]
  );

  const deleteSavedAudit = useCallback(
    async (id: string) => {
      const sb = await loadSupabaseBrowserClient();
      if (sb && user && !id.startsWith("local-")) {
        await sb.from("saved_audits").delete().eq("id", id);
        await refreshSavedAudits();
        return;
      }
      const filtered = loadLocalAudits().filter((r) => r.id !== id);
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
      } catch {
        // ignore
      }
      setSavedAudits(filtered);
    },
    [user, loadLocalAudits, refreshSavedAudits]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        supabaseReady: SUPABASE_CONFIGURED,
        savedAudits,
        openAuthModal,
        signOut,
        refreshProfile,
        refreshSavedAudits,
        saveAuditReport,
        deleteSavedAudit,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
