// GitHubRepositoryFinder.tsx
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  initialState,
  reducer,
  getFormattedDates,
  type RepoItem,
} from "./utilities/GitHubRepositoryUtilities";
import "./GitHubRepositoryFinder.css";

export function GitHubRepositoryFinder() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function handleReset() {
    setDebouncedQuery("");
    dispatch({ type: "RESET" });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      const trimmedSearch = state.query.trim();
      if (!trimmedSearch || trimmedSearch.length < 3) return;
      clearTimeout(timerRef.current);
      setDebouncedQuery(trimmedSearch);
    }
  }

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      const trimmedSearch = state.query.trim();
      if (!trimmedSearch || trimmedSearch.length < 2) return;
      setDebouncedQuery(trimmedSearch);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [state.query]);

  useEffect(() => {
    if (!debouncedQuery) return;

    const controller = new AbortController();
    const query = state.filterTS
      ? `${debouncedQuery} language:typescript`
      : debouncedQuery;
    const url = `/api/github/search/repositories?q=${encodeURIComponent(query)}`;

    dispatch({ type: "SET_CURRENT_PAGE", payload: 1 });
    fetchData(url, controller.signal);

    return () => controller.abort();
  }, [debouncedQuery, state.filterTS]);

  async function fetchData(url: string, signal: AbortSignal) {
    dispatch({ type: "FETCH_START" });
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        throw new Error(`GitHub API Error ${response.status}`);
      }
      const data = await response.json();
      console.log(data);
      dispatch({ type: "FETCH_SUCCESS", payload: data });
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

  const sortedItems = useMemo(() => {
    const items = state.data?.items ?? [];
    if (state.sortBy === "forks") {
      return items.toSorted((a, b) => b.forks_count - a.forks_count);
    }
    return items.toSorted((a, b) => b.stargazers_count - a.stargazers_count);
  }, [state.data?.items, state.sortBy]);

  const totalItemsPerPage = 10;
  const paginatedRepos = useMemo(() => {
    const startIndex = (state.currentPage - 1) * totalItemsPerPage;
    return sortedItems.slice(startIndex, startIndex + totalItemsPerPage);
  }, [sortedItems, state.currentPage]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedItems.length / totalItemsPerPage),
  );
  const pageNumbers = useMemo(() => {
    if (totalPages <= 1) return [];
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages]);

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
            onKeyDown={handleKeyDown}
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

      {state.data && !state.isLoading && (
        <div className="body-container">
          <h3 className="results-heading">
            Search Results ({state.data.total_count.toLocaleString()} total
            found)
          </h3>

          <div className="card-container">
            {paginatedRepos.map((repo: RepoItem) => {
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
          {/* GUARD: Only render pagination controls if there is more than 1 page */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <button
                className="pageChange-btn"
                disabled={state.currentPage <= 1}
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
                    className={`page-number ${
                      num === state.currentPage ? "active" : ""
                    }`}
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
                disabled={state.currentPage >= totalPages || totalPages === 0}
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
          )}
        </div>
      )}
    </div>
  );
}
