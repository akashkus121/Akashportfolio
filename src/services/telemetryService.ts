const COUNTER_NAMESPACE = "akashkushwaha.portfolio";
const LOCAL_VIEWS_KEY = "ak_portfolio_views_cache";
const LOCAL_LIKES_KEY = "ak_portfolio_likes_cache";
const SESSION_VIEWED_KEY = "ak_portfolio_session_viewed";
const USER_LIKED_KEY = "ak_portfolio_user_liked";

interface CounterResponse {
  value?: number;
}

async function fetchCounter(action: "get" | "hit" | "update", key: "views" | "likes", amount?: number): Promise<number | null> {
  try {
    const query = action === "update" && typeof amount === "number" ? `?amount=${amount}` : "";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`https://abacus.jasoncameron.dev/${action}/${COUNTER_NAMESPACE}/${key}${query}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timeout);
    if (!res.ok) return null;
    const data = (await res.json()) as CounterResponse;
    return typeof data.value === "number" ? data.value : null;
  } catch {
    return null;
  }
}

export async function loadPortfolioTelemetry(): Promise<{
  views: number;
  likes: number;
  hasLiked: boolean;
}> {
  const hasLiked = localStorage.getItem(USER_LIKED_KEY) === "1";
  const alreadyViewedSession = sessionStorage.getItem(SESSION_VIEWED_KEY) === "1";

  const [remoteViews, remoteLikes] = await Promise.all([
    fetchCounter(alreadyViewedSession ? "get" : "hit", "views"),
    fetchCounter("get", "likes"),
  ]);

  if (!alreadyViewedSession) {
    sessionStorage.setItem(SESSION_VIEWED_KEY, "1");
  }

  let views = Number(localStorage.getItem(LOCAL_VIEWS_KEY) || "1");
  if (remoteViews !== null) {
    views = remoteViews;
    localStorage.setItem(LOCAL_VIEWS_KEY, String(views));
  } else if (!alreadyViewedSession) {
    views += 1;
    localStorage.setItem(LOCAL_VIEWS_KEY, String(views));
  }

  let likes = Number(localStorage.getItem(LOCAL_LIKES_KEY) || (hasLiked ? "1" : "0"));
  if (remoteLikes !== null) {
    likes = Math.max(0, remoteLikes);
    localStorage.setItem(LOCAL_LIKES_KEY, String(likes));
  }

  return { views, likes, hasLiked };
}

export async function togglePortfolioLike(currentlyLiked: boolean): Promise<{
  likes: number;
  hasLiked: boolean;
}> {
  const nextLiked = !currentlyLiked;
  localStorage.setItem(USER_LIKED_KEY, nextLiked ? "1" : "0");

  const localCurrent = Number(localStorage.getItem(LOCAL_LIKES_KEY) || "0");
  const optimistic = Math.max(0, localCurrent + (nextLiked ? 1 : -1));
  localStorage.setItem(LOCAL_LIKES_KEY, String(optimistic));

  const remoteValue = await fetchCounter(nextLiked ? "hit" : "update", "likes", nextLiked ? undefined : -1);
  const finalLikes = remoteValue !== null ? Math.max(0, remoteValue) : optimistic;
  localStorage.setItem(LOCAL_LIKES_KEY, String(finalLikes));

  return { likes: finalLikes, hasLiked: nextLiked };
}
