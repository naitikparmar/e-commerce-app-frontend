interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function Pagination({
  meta,
  onPageChange,
}: {
  meta: PaginationMeta;
  onPageChange: (nextPage: number) => void;
}) {
  const canPrev = meta.page > 1;
  const canNext = meta.page < meta.totalPages;

  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
      <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
        Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> · <strong>{meta.total}</strong> items
      </span>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!canPrev}
          onClick={() => onPageChange(meta.page - 1)}
          aria-label="Previous page"
          title="Previous"
        >
          Previous
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!canNext}
          onClick={() => onPageChange(meta.page + 1)}
          aria-label="Next page"
          title="Next"
        >
          Next
        </button>
      </div>
    </div>
  );
}

