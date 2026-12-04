// src/components/RepoCard.tsx
import type { RepoItem } from "../utilities/GitHubRepositoryUtilities";
import { getFormattedDates } from "../utilities/GitHubRepositoryUtilities";
import { getLanguageColor } from "../utilities/languageColors";

interface RepoCardProps {
  repo: RepoItem;
}

export function RepoCard({ repo }: RepoCardProps) {
  const formatted = getFormattedDates(repo.updated_at);

  return (
    <article className="repo-card">
      <div className="repo-card-header">
        <img
          className="repo-avatar"
          src={repo.owner.avatar_url}
          alt={`${repo.owner.login}'s avatar`}
          loading="lazy"
        />
        <div className="repo-header-info">
          <a
            className="repo-name-link"
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {repo.full_name}
          </a>
          <span className="repo-owner-tag">by {repo.owner.login}</span>
        </div>
      </div>

      <p className="repo-description">
        {repo.description || "No description provided."}
      </p>

      <div className="repo-card-footer">
        <div className="repo-meta-group">
          {repo.language ? (
            <span className="language-badge">
              <span
                className="lang-color-dot"
                style={{ backgroundColor: getLanguageColor(repo.language) }}
                aria-hidden="true"
              />
              {repo.language}
            </span>
          ) : (
            <span className="star-badge">Language unavailable</span>
          )}

          <span className="repo-stat-badge" title="Stargazers">
            <svg
              className="stat-icon"
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="currentColor"
            >
              <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
            </svg>
            {repo.stargazers_count.toLocaleString()}
          </span>

          <span className="repo-stat-badge" title="Forks">
            <svg
              className="stat-icon"
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="currentColor"
            >
              <path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-4.25 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" />
            </svg>
            {repo.forks_count.toLocaleString()}
          </span>
        </div>

        <time className="repo-updated-at" title={formatted.fullDate}>
          Updated {formatted.relativeTime}
        </time>
      </div>
    </article>
  );
}
