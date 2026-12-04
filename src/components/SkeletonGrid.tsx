// src/components/SkeletonGrid.tsx
export function SkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="card-grid">
      {Array.from({ length: count }, (_, i) => i + 1).map((key) => (
        <div className="repo-card skeleton-card" key={key}>
          <div className="repo-card-header">
            <div className="avatar-skeleton skeleton-pulse" />
            <div className="header-text-skeleton">
              <div className="line-skeleton title-line skeleton-pulse" />
              <div className="line-skeleton sub-line skeleton-pulse" />
            </div>
          </div>
          <div className="line-skeleton desc-line skeleton-pulse" />
          <div className="line-skeleton desc-line-short skeleton-pulse" />
          <div className="footer-skeleton">
            <div className="pill-skeleton skeleton-pulse" />
            <div className="pill-skeleton skeleton-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
