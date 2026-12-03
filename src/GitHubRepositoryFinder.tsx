import type { Action, UserData, State } from "./GitHubRepositoryUtilities";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { getFormattedDates, assertNever } from "./GitHubRepositoryUtilities";
import "./GitHubRepositoryFinder.css";

// Initial state for useReducer
export const initialState: State = {
  isLoading: false,
  data: null,
  error: null,
  filterTS: false,
  sortBy: "stars",
  query: "",
  currentPage: 1,
};

// Reducer - single source of truth for all app state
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

export function GitHubRepositoryFinder() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Resets everything to initial
  function handleReset() {
    setDebouncedQuery("");
    dispatch({ type: "RESET" });
  }

  function handleKeyDown(value: React.KeyboardEvent<HTMLInputElement>) {
    if (value.key === "Enter") {
      const trimmedSearch = state.query.trim();
      if (!trimmedSearch || trimmedSearch.length < 3) {
        return;
      }
      clearTimeout(timerRef.current);
      setDebouncedQuery(trimmedSearch);
    }
  }
  // Debounce the user's typing - wait 1s before searching
  useEffect(() => {
    timerRef.current = setTimeout(() => {
      const trimmedSearch = state.query.trim();
      if (!trimmedSearch || trimmedSearch.length < 3) {
        return;
      }
      setDebouncedQuery(trimmedSearch);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [state.query]);

  // Fetch when debounced query or filter changes
  useEffect(() => {
    if (!debouncedQuery) return;

    const controller = new AbortController();
    const rawSearch = debouncedQuery;
    const query = state.filterTS
      ? `${rawSearch} language:typescript`
      : rawSearch;
    const url = `/api/github/search/repositories?q=${encodeURIComponent(query)}`;

    // Reset to page 1 on new search/filter
    dispatch({ type: "SET_CURRENT_PAGE", payload: 1 });
    fetchData(url, controller.signal);

    return () => controller.abort();
  }, [debouncedQuery, state.filterTS]);

  // API call
  async function fetchData(url: string, signal: AbortSignal) {
    dispatch({ type: "FETCH_START" });
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        throw new Error(`GitHub API Error ${response.status}`);
      }
      const data = await response.json();
      dispatch({ type: "FETCH_SUCCESS", payload: data as UserData });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      dispatch({
        type: "FETCH_FAILURE",
        payload:
          error instanceof Error
            ? error.message
            : "Failed to search repositories",
      });
    }
  }

  // Sort items based on selected sortBy
  const sortedItems = useMemo(() => {
    const items = state.data?.items ?? [];
    if (state.sortBy === "forks") {
      return items.toSorted((a, b) => b.forks_count - a.forks_count);
    }

    return items.toSorted((a, b) => b.stargazers_count - a.stargazers_count);
  }, [state.data?.items, state.sortBy]);

  // Pagination logic
  const totalItemsPerPage = 10;
  const paginatedRepos = useMemo(() => {
    const startIndex = (state.currentPage - 1) * totalItemsPerPage;
    const endIndex = startIndex + totalItemsPerPage;
    return sortedItems.slice(startIndex, endIndex);
  }, [sortedItems, state.currentPage]);

  const totalPages = Math.ceil(sortedItems.length / totalItemsPerPage);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const isPrevDisabled = state.currentPage <= 1;
  const isNextDisabled = state.currentPage >= totalPages || totalPages === 0;

  return (
    <div className="container-wrapper">
      <div className="search-reset-container">
        <div className="search-container">
          <input
            name="searchBox"
            id="searchBox"
            placeholder="Search for any repos..."
            value={state.query}
            onChange={(e) =>
              dispatch({ type: "SET_QUERY", payload: e.target.value })
            }
            onKeyDown={(e) => handleKeyDown(e)}
          />
          <div
            className={`filter-container ${debouncedQuery ? "" : "disabled"}`}
          >
            <p>filter</p>
            <button
              className={state.filterTS ? "typescript-active" : ""}
              disabled={!debouncedQuery}
              onClick={() =>
                dispatch({ type: "SET_FILTER", payload: !state.filterTS })
              }
            >
              TypeScript
            </button>
            <button
              className={state.sortBy === "stars" ? "stars-active" : ""}
              disabled={!debouncedQuery}
              onClick={() => dispatch({ type: "SORT_BY", payload: "stars" })}
            >
              Stars
            </button>
            <button
              className={state.sortBy === "forks" ? "forks-active" : ""}
              disabled={!debouncedQuery}
              onClick={() => dispatch({ type: "SORT_BY", payload: "forks" })}
            >
              Forks
            </button>
          </div>
        </div>
        <div className="btn-container">
          <button onClick={handleReset} disabled={!state.query}>
            Clear
          </button>
        </div>
      </div>

      {!debouncedQuery && !state.data && !state.isLoading && (
        <div className="empty-state">
          <h2>👋 Discover GitHub Repositories</h2>
          <p>
            Search for any repo like `react`, `vue`, `ai`, `portfolio` to get
            started.
          </p>

          <div className="card-container">
            {/* 3 skeleton cards */}
            {[1, 2, 3].map((n) => (
              <div className="cards skeleton" key={n}>
                <div className="card-inner">
                  <div className="avatar skeleton-box"></div>
                  <div className="card-content">
                    <div
                      className="skeleton-line"
                      style={{ width: "60%" }}
                    ></div>
                    <div
                      className="skeleton-line"
                      style={{ width: "90%" }}
                    ></div>
                    <div
                      className="skeleton-line"
                      style={{ width: "40%" }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {state.isLoading && (
        <div className="empty-state">
          <h2>Loading Repositories...</h2>
          <p>
            Fetching the latest repositories from GitHub. This will only take a
            moment.
          </p>

          <div className="card-container">
            {/* 3 skeleton cards */}
            {[1, 2, 3].map((n) => (
              <div className="cards skeleton" key={n}>
                <div className="card-inner">
                  <div className="avatar skeleton-box"></div>
                  <div className="card-content">
                    <div
                      className="skeleton-line"
                      style={{ width: "60%" }}
                    ></div>
                    <div
                      className="skeleton-line"
                      style={{ width: "90%" }}
                    ></div>
                    <div
                      className="skeleton-line"
                      style={{ width: "40%" }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {state.error && <p className="error-container">Error: {state.error}</p>}

      {state.data && (
        <div className="body-container">
          <h3 className="results-heading">
            Search Results ({state.data.total_count.toLocaleString()} total
            found)
          </h3>

          <div className="card-container">
            {paginatedRepos.map((repo) => {
              const formatted = getFormattedDates(repo.updated_at);

              return (
                <div className="cards" key={repo.id}>
                  <div className="card-inner">
                    <img
                      className="avatar"
                      src={repo.owner?.avatar_url}
                      alt={repo.owner?.login}
                    />
                    <div className="card-content">
                      <a
                        className="repo-link"
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {repo.full_name}
                      </a>
                      <p className="repo-description">
                        {repo.description || "No description provided."}
                      </p>
                      <span className="star-badge">
                        ⭐ {repo.stargazers_count?.toLocaleString()}
                      </span>
                      <span className="star-badge">
                        🍴 {repo.forks_count?.toLocaleString()}
                      </span>
                      <span className="star-badge" title={formatted?.fullDate}>
                        Updated {formatted?.relativeTime}
                      </span>
                      <span className="star-badge">
                        {repo.language || "Language unavailable"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pagination-container">
            <button
              className="pageChange-btn"
              disabled={isPrevDisabled}
              onClick={() =>
                dispatch({
                  type: "SET_CURRENT_PAGE",
                  payload: state.currentPage - 1,
                })
              }
            >
              Previous
            </button>
            <div className="page-container">
              {pageNumbers.map((num) => (
                <button
                  className={`page-number ${num === state.currentPage ? "active" : ""}`}
                  key={num}
                  onClick={() =>
                    dispatch({ type: "SET_CURRENT_PAGE", payload: num })
                  }
                >
                  {num}
                </button>
              ))}
            </div>
            <button
              className="pageChange-btn"
              disabled={isNextDisabled}
              onClick={() =>
                dispatch({
                  type: "SET_CURRENT_PAGE",
                  payload: state.currentPage + 1,
                })
              }
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
