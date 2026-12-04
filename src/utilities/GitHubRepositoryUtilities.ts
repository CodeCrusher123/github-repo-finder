// GitHubRepositoryUtilities.ts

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

// EXHAUSTIVENESS CHECK
export function assertNever(value: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
}

// DATE FORMATTING UTILITY
export function getFormattedDates(isoString: string) {
  const date = new Date(isoString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  // 1. Full Localized Date (for hover tooltip)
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
    relativeTime = date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }

  return { relativeTime, fullDate };
}

// INITIAL STATE FOR USEREDUCER
export const initialState: State = {
  isLoading: false,
  data: null,
  error: null,
  filterTS: false,
  sortBy: "stars",
  query: "",
  currentPage: 1,
};

// REDUCER FUNCTION
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null, data: null };
    case "FETCH_SUCCESS":
      return { ...state, isLoading: false, data: action.payload };
    case "FETCH_FAILURE":
      return { ...state, isLoading: false, data: null, error: action.payload };
    case "RESET":
      return initialState;
    case "SET_FILTER":
      return { ...state, filterTS: action.payload };
    case "SET_QUERY":
      return { ...state, query: action.payload };
    case "SORT_BY":
      if (state.sortBy === action.payload) return state;
      return { ...state, sortBy: action.payload, currentPage: 1 };
    case "SET_CURRENT_PAGE":
      return { ...state, currentPage: action.payload };
    default:
      return assertNever(action);
  }
}
