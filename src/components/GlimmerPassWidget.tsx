"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  fetchGlimmerPassMe,
  loginOrRegisterPass,
  logoutPass,
  type GlimmerPassMeResponse,
} from "@/lib/glimmerPass";

export function GlimmerPassWidget() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<GlimmerPassMeResponse | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetchGlimmerPassMe();
    if (res) setData(res);
  }, []);

  useEffect(() => {
    void refresh();
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (detail?.questId === "manga_ch1_read") {
        setBanner("Quest Complete: Solari Card Sleeve unlocked for www.glimmerfalltcg.com!");
        setTimeout(() => setBanner(null), 7000);
      }
      void refresh();
    };
    window.addEventListener("gf-pass-updated", onUpdate);
    return () => window.removeEventListener("gf-pass-updated", onUpdate);
  }, [refresh]);

  const handleAuth = async (mode: "login" | "register") => {
    setError("");
    if (!username.trim() || !password) {
      setError("Enter both username and password.");
      return;
    }
    setBusy(true);
    try {
      const res = await loginOrRegisterPass(mode, username.trim(), password);
      if (!res.ok) {
        setError(res.error || "Authentication failed.");
      } else {
        setPassword("");
        await refresh();
      }
    } catch {
      setError("Unable to reach Glimmer Pass.");
    } finally {
      setBusy(false);
    }
  };

  const pass = data?.pass || null;
  const quests = pass?.quests || data?.quests || [];

  return (
    <>
      {banner && (
        <div className="fixed top-4 right-4 z-[90] max-w-sm rounded-xl border border-amber-400/60 bg-[#140f24]/95 px-4 py-3 text-xs font-semibold text-amber-200 shadow-2xl">
          ✦ {banner}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen(true);
          void refresh();
        }}
        className="fixed right-4 bottom-4 z-[80] flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-[#120e24]/95 px-3.5 py-2 text-xs font-bold text-amber-200 shadow-lg hover:border-amber-300 transition"
      >
        <span>✦</span>
        <span>{pass ? `Glimmer Pass (${pass.completedCount}/${pass.totalQuests})` : "Glimmer Pass"}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl border border-amber-400/35 bg-[#0f1222] p-5 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-extrabold text-amber-400">✦ Glimmer Pass</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-white text-xl leading-none"
              >
                &times;
              </button>
            </div>

            {pass ? (
              <div className="flex items-center justify-between rounded-xl bg-slate-900/80 border border-emerald-500/35 p-3 mb-4">
                <div>
                  <div className="text-xs font-bold text-amber-200">{pass.displayName}</div>
                  <div className="text-[11px] text-slate-400">
                    Signed in across .glimmerfall.online • {pass.completedCount}/{pass.totalQuests} Quests
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await logoutPass();
                    await refresh();
                  }}
                  className="px-2.5 py-1 rounded-md bg-slate-800 text-[11px] font-semibold text-slate-200 border border-slate-600/50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-3 mb-4">
                <p className="text-xs text-slate-300 mb-2.5">
                  Sign in once to sync your Glimmer Pass across all 6 worlds and unlock the <strong>Solari Card Sleeve</strong> by reading Chapter 1.
                </p>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="GlimmerFall Username"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white mb-2"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white mb-2"
                />
                {error && <div className="text-[11px] text-rose-300 mb-2">{error}</div>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleAuth("login")}
                    className="flex-1 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleAuth("register")}
                    className="flex-1 py-2 rounded-lg bg-slate-800 text-slate-100 border border-slate-600 font-bold text-xs"
                  >
                    Create ID
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {quests.map((q) => (
                <div
                  key={q.id}
                  className={`rounded-xl border p-3 ${
                    q.completed ? "border-emerald-500/40 bg-emerald-950/20" : "border-slate-700/60 bg-slate-900/70"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{q.completed ? "✅" : "✦"} {q.title}</span>
                    <span className={q.completed ? "text-emerald-400" : "text-slate-400"}>
                      {q.completed ? "Completed" : "In Progress"}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1">{q.description}</div>
                  <div className="flex items-center justify-between mt-1.5 text-[11px]">
                    <span className="text-amber-300">Reward: {q.rewardLabel}</span>
                    <a
                      href={q.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-300 hover:underline font-semibold"
                    >
                      Open &rarr;
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
