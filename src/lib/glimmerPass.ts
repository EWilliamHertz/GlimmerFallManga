export const GLIMMER_PASS_API = "https://www.glimmerfall.online";
const PENDING_KEY = "gf_pass_pending_milestones";

export interface GlimmerPassQuest {
  id: string;
  title: string;
  description: string;
  sourceWorld: string;
  sourceUrl: string;
  rewardLabel: string;
  completed?: boolean;
  completedAt?: string | null;
  rewardClaims?: Record<string, string>;
}

export interface GlimmerPassProfile {
  accountId: string;
  username: string | null;
  displayName: string;
  isGuest: boolean;
  faction: string;
  tcgLinked: boolean;
  tcgNickname: string | null;
  quests: GlimmerPassQuest[];
  unlockedSleeves: string[];
  unlockedFamiliars: string[];
  completedCount: number;
  totalQuests: number;
}

export interface GlimmerPassMeResponse {
  ok: boolean;
  authenticated: boolean;
  pass: GlimmerPassProfile | null;
  quests?: GlimmerPassQuest[];
}

function getPending(): Array<{ questId: string; sourceWorld: string; proof?: Record<string, unknown> }> {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addPending(item: { questId: string; sourceWorld: string; proof?: Record<string, unknown> }) {
  if (typeof window === "undefined") return;
  try {
    const list = getPending();
    if (!list.some((x) => x.questId === item.questId)) {
      list.push(item);
      localStorage.setItem(PENDING_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage error
  }
}

function removePending(questId: string) {
  if (typeof window === "undefined") return;
  try {
    const list = getPending().filter((x) => x.questId !== questId);
    localStorage.setItem(PENDING_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function fetchGlimmerPassMe(): Promise<GlimmerPassMeResponse | null> {
  try {
    const res = await fetch(`${GLIMMER_PASS_API}/api/pass/me`, {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as GlimmerPassMeResponse;
    if (data.authenticated) {
      await flushPendingMilestones();
    }
    return data;
  } catch {
    return null;
  }
}

export async function loginOrRegisterPass(
  mode: "login" | "register",
  username: string,
  password: string
): Promise<{ ok: boolean; error?: string; pass?: GlimmerPassProfile }> {
  const res = await fetch(`${GLIMMER_PASS_API}/api/pass/${mode}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, displayName: username }),
  });
  const data = await res.json();
  if (res.ok && data.ok) {
    await flushPendingMilestones();
  }
  return data;
}

export async function logoutPass(): Promise<void> {
  try {
    await fetch(`${GLIMMER_PASS_API}/api/pass/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // ignore
  }
}

export async function completeMilestone(
  questId: string,
  sourceWorld: string,
  proof: Record<string, unknown> = {}
): Promise<boolean> {
  try {
    const res = await fetch(`${GLIMMER_PASS_API}/api/pass/milestones/complete`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questId, sourceWorld, proof }),
    });
    if (res.ok) {
      removePending(questId);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("gf-pass-updated", { detail: { questId } }));
      }
      return true;
    }
    addPending({ questId, sourceWorld, proof });
    return false;
  } catch {
    addPending({ questId, sourceWorld, proof });
    return false;
  }
}

export async function flushPendingMilestones(): Promise<void> {
  const list = getPending();
  for (const item of list) {
    try {
      const res = await fetch(`${GLIMMER_PASS_API}/api/pass/milestones/complete`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      if (res.ok) removePending(item.questId);
    } catch {
      // retry next time
    }
  }
}

let ch1Submitted = false;
export function recordMangaChapter1Read(chapterId: string, totalPages: number): void {
  if (ch1Submitted) return;
  ch1Submitted = true;
  void completeMilestone("manga_ch1_read", "manga", { chapterId, totalPages });
}
