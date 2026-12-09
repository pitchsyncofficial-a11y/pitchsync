"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, Loader2 } from "lucide-react";

interface GoogleLoginButtonProps {
  label?: string;
  size?: "md" | "lg";
  className?: string;
}

export function GoogleLoginButton({
  label = "Googleでログインして始める",
  size = "lg",
  className = "",
}: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          scopes: "https://www.googleapis.com/auth/calendar",
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(`ログインの開始に失敗しました: ${error.message}`);
        setLoading(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `予期しないエラーが発生しました: ${err.message}`
          : "ログインの開始に失敗しました。"
      );
      setLoading(false);
    }
  };

  const sizeClasses =
    size === "lg"
      ? "px-7 py-4 text-base font-semibold gap-3"
      : "px-3 py-1.5 text-xs font-semibold gap-1.5 sm:px-4 sm:py-2.5 sm:text-sm sm:gap-2";

  const iconSizeClasses =
    size === "lg" ? "h-5 w-5 shrink-0" : "h-4 w-4 shrink-0 sm:h-5 sm:w-5";

  return (
    <div className="inline-flex shrink-0 flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleLogin}
        disabled={loading}
        className={`group inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-[0_0_30px_-5px_rgba(16,185,129,0.55)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_40px_-4px_rgba(16,185,129,0.75)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${sizeClasses} ${className}`}
      >
        {loading ? (
          <Loader2 className={`${iconSizeClasses} animate-spin`} />
        ) : (
          <svg
            className={iconSizeClasses}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#020617"
              d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.94 2.29-2 3v2.49h3.23c1.89-1.74 2.98-4.3 2.98-7.35 0-.65-.06-1.28-.3-1.12z"
            />
            <path
              fill="#020617"
              d="M12.17 22c2.7 0 4.96-.9 6.62-2.43l-3.23-2.49c-.9.6-2.05.96-3.39.96-2.6 0-4.81-1.76-5.6-4.12H3.24v2.57C4.89 19.77 8.27 22 12.17 22z"
            />
            <path
              fill="#020617"
              d="M6.57 13.92a5.88 5.88 0 0 1 0-3.84V7.51H3.24a9.98 9.98 0 0 0 0 8.98l3.33-2.57z"
            />
            <path
              fill="#020617"
              d="M12.17 5.96c1.47 0 2.79.5 3.83 1.5l2.87-2.87C17.12 2.97 14.86 2 12.17 2 8.27 2 4.89 4.23 3.24 7.51l3.33 2.57c.79-2.36 3-4.12 5.6-4.12z"
            />
          </svg>
        )}
        <span className="whitespace-nowrap">
          {loading ? "移動中..." : label}
        </span>
        {!loading && (
          <ArrowRight
            className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
              size === "md" ? "hidden sm:inline-block" : ""
            }`}
          />
        )}
      </button>
      {errorMsg && (
        <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-1.5">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
