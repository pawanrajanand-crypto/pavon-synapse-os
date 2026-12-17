"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { useAuth } from "@/components/context/auth-context";
import {
  X,
  Lock,
  Mail,
  User,
  Building2,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

export function AuthModal() {
  const { supabaseReady, refreshProfile, refreshSavedAudits } = useAuth();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onOpen = (ev: Event) => {
      const custom = ev as CustomEvent<{ tab?: "signin" | "signup" }>;
      setTab(custom.detail?.tab || "signin");
      setMessage(null);
      setError(null);
      setOpen(true);
    };
    window.addEventListener("dcr:open-auth-modal", onOpen);
    return () => window.removeEventListener("dcr:open-auth-modal", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError(
        "Supabase cloud auth is ready to activate: add NEXT_PUBLIC_SUPABASE_ANON_KEY in Netlify Environment Variables and redeploy."
      );
      return;
    }

    setLoading(true);
    try {
      if (tab === "signup") {
        const { data: signUpData, error: signUpError } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/account`,
            data: {
              full_name: fullName.trim(),
              organization: organization.trim(),
            },
          },
        });
        if (signUpError) throw signUpError;
        if (signUpData.session) {
          await refreshProfile();
          await refreshSavedAudits();
          setOpen(false);
        } else {
          setMessage(
            "Account created! Check your email for the confirmation link (or sign in immediately if email confirm is off)."
          );
        }
      } else {
        const { error: signInError } = await sb.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        await refreshProfile();
        await refreshSavedAudits();
        setOpen(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    setError(null);
    setMessage(null);
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError(
        "Add NEXT_PUBLIC_SUPABASE_ANON_KEY in Netlify Environment Variables to activate passwordless magic links."
      );
      return;
    }
    if (!email.trim()) {
      setError("Enter your work email first to receive a magic sign-in link.");
      return;
    }
    setLoading(true);
    try {
      const { error: otpErr } = await sb.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/account`,
        },
      });
      if (otpErr) throw otpErr;
      setMessage("Magic sign-in link sent! Check your inbox to open your PavON workspace.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send magic link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="PavON Account Authentication"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#34E8B8]/40 bg-[#070E1C]/98 shadow-[0_32px_100px_rgba(0,0,0,0.92)] overflow-hidden"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-[#34E8B8] via-[#67E3F9] to-[#B8A8FF]" />

            <div className="px-6 py-4 bg-[#060B15] border-b border-white/[0.08] flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#34E8B8] uppercase tracking-widest">
                  <Sparkles className="w-3 h-3" />
                  PavON™ Cloud Workspace
                </div>
                <h3 className="text-lg font-heading font-semibold text-[#F2F6FA] mt-0.5">
                  {tab === "signin" ? "Sign in to Control Plane" : "Create Free RCM Account"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                aria-label="Close auth dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Tab Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B1324] border border-[#1E293B] font-mono text-xs">
                {(["signin", "signup"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTab(t);
                      setError(null);
                      setMessage(null);
                    }}
                    className={`py-2 rounded-lg font-semibold transition-all cursor-pointer ${
                      tab === t
                        ? "bg-[#34E8B8] text-[#060B14]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t === "signin" ? "Sign In" : "Create Account"}
                  </button>
                ))}
              </div>

              {!supabaseReady && (
                <div className="p-3 rounded-xl bg-[#F2C97D]/10 border border-[#F2C97D]/35 text-[11px] font-mono text-[#F2C97D] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Supabase client ready — add <code className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in Netlify Env Vars to activate live cloud logins. Local browser audit saving already works!
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {tab === "signup" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10.5px] font-mono text-slate-400 uppercase block mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Alex Rivera"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-[#34E8B8]/60 text-xs text-[#F2F6FA] outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10.5px] font-mono text-slate-400 uppercase block mb-1">
                        Organization
                      </label>
                      <div className="relative">
                        <Building2 className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          placeholder="Apex Billing LLC"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-[#34E8B8]/60 text-xs text-[#F2F6FA] outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[10.5px] font-mono text-slate-400 uppercase block mb-1">
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@clinic-rcm.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-[#34E8B8]/60 text-xs text-[#F2F6FA] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10.5px] font-mono text-slate-400 uppercase block mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-[#34E8B8]/60 text-xs text-[#F2F6FA] outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-2.5 rounded-xl bg-[#FB7D95]/10 border border-[#FB7D95]/35 text-xs font-mono text-[#FB7D95]">
                    {error}
                  </div>
                )}

                {message && (
                  <div className="p-2.5 rounded-xl bg-[#34E8B8]/12 border border-[#34E8B8]/35 text-xs font-mono text-[#34E8B8] flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{message}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full saas-cta-shimmer py-3 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>{tab === "signin" ? "Sign In to Workspace" : "Create Account"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-slate-500">Prefer passwordless?</span>
                <button
                  type="button"
                  onClick={handleMagicLink}
                  disabled={loading}
                  className="text-[#67E3F9] hover:text-white cursor-pointer"
                >
                  Send Magic Link →
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
