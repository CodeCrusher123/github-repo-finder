export interface RepoItem {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  language: string;
  html_url: string;
  owner: {
    login: string;
    avatar_url: string;
  };
}

export interface UserData {
  total_count: number;
  items: RepoItem[];
}

export type SortBy = "stars" | "forks";

export interface State {
  isLoading: boolean;
  data: UserData | null;
  error: string | null;
  query: string;
  filterTS: boolean;
  sortBy: SortBy;
  currentPage: number;
}

export type Action =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: UserData }
  | { type: "FETCH_FAILURE"; payload: string }
  | { type: "RESET" }
  | { type: "SET_FILTER"; payload: boolean }
  | { type: "SET_QUERY"; payload: string }
  | { type: "SORT_BY"; payload: SortBy }
  | { type: "SET_CURRENT_PAGE"; payload: number };

//EXHAUSTIVENESS
export function assertNever(value: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
}

// utils/formatDate.ts

export function getFormattedDates(isoString: string) {
  const date = new Date(isoString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  // 1. Full Localized Date (for hover tooltip)
  // Example in India: "Tue, Jul 28, 2026, 11:51 AM"
  const fullDate = date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // 2. Relative Time (for main UI display)
  let relativeTime = "";
  if (diffInSeconds < 60) {
    relativeTime = "just now";
  } else if (diffInSeconds < 3600) {
    const mins = Math.floor(diffInSeconds / 60);
    relativeTime = `${mins}m ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    relativeTime = `${hours}h ago`;
  } else if (diffInSeconds < 2592000) {
    const days = Math.floor(diffInSeconds / 86400);
    relativeTime = `${days}d ago`;
  } else {
    // For older dates, relative time falls back to short date like "Jul 28"
    relativeTime = date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }

  return { relativeTime, fullDate };
}
