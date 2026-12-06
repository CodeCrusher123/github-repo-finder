// GitHubRepositoryFinder.tsx
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  initialState,
  reducer,
  type RepoItem,
} from "./utilities/GitHubRepositoryUtilities";
import { RepoCard } from "./components/RepoCard";
import { FilterBar } from "./components/FilterBar";
import { SkeletonGrid } from "./components/SkeletonGrid";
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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.currentPage]);

  async function fetchData(url: string, signal: AbortSignal) {
    dispatch({ type: "FETCH_START" });
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        throw new Error(`GitHub API Error ${response.status}`);
      }
      const data = await response.json();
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
      <FilterBar
        query={state.query}
        filterTS={state.filterTS}
        sortBy={state.sortBy}
        hasActiveSearch={!!debouncedQuery}
        dispatch={dispatch}
        onKeyDown={handleKeyDown}
        onReset={handleReset}
      />

      {!debouncedQuery && !state.data && !state.isLoading && (
        <div className="empty-state">
          <h2>👋 Discover GitHub Repositories</h2>
          <p>
            Search for any repo like 'react', 'vue', 'ai', 'portfolio' to get
            started.
          </p>
          <SkeletonGrid count={3} />
        </div>
      )}

      {state.isLoading && (
        <div className="empty-state">
          <h2>Loading Repositories...</h2>
          <p>
            Fetching the latest repositories from GitHub. This will only take a
            moment.
          </p>
          <SkeletonGrid count={3} />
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
            {paginatedRepos.map((repo: RepoItem) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>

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
