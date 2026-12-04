// src/components/FilterBar.tsx
import type { Dispatch } from "react";
import type { Action, SortBy } from "../utilities/GitHubRepositoryUtilities";

interface FilterBarProps {
  query: string;
  filterTS: boolean;
  sortBy: SortBy;
  hasActiveSearch: boolean;
  dispatch: Dispatch<Action>;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onReset: () => void;
}

export function FilterBar({
  query,
  filterTS,
  sortBy,
  hasActiveSearch,
  dispatch,
  onKeyDown,
  onReset,
}: FilterBarProps) {
  return (
    <div className="filter-bar-wrapper">
      <div className="search-input-group">
        <input
          type="search"
          name="searchBox"
          id="searchBox"
          className="search-input"
          placeholder="Search repositories (e.g. react, vite, neural)..."
          value={query}
          onChange={(e) =>
            dispatch({ type: "SET_QUERY", payload: e.target.value })
          }
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          className="btn-clear"
          onClick={onReset}
          disabled={!query}
        >
          Clear
        </button>
      </div>

      <div
        className={`filter-controls ${hasActiveSearch ? "" : "is-disabled"}`}
      >
        <span className="filter-label">Filter & Sort:</span>

        <button
          type="button"
          className={`filter-chip ${filterTS ? "is-active" : ""}`}
          disabled={!hasActiveSearch}
          onClick={() => dispatch({ type: "SET_FILTER", payload: !filterTS })}
        >
          TypeScript Only
        </button>

        <div className="sort-toggle-group">
          <button
            type="button"
            className={`sort-chip ${sortBy === "stars" ? "is-active" : ""}`}
            disabled={!hasActiveSearch}
            onClick={() => dispatch({ type: "SORT_BY", payload: "stars" })}
          >
            ★ Most Stars
          </button>

          <button
            type="button"
            className={`sort-chip ${sortBy === "forks" ? "is-active" : ""}`}
            disabled={!hasActiveSearch}
            onClick={() => dispatch({ type: "SORT_BY", payload: "forks" })}
          >
            🍴 Most Forks
          </button>
        </div>
      </div>
    </div>
  );
}
