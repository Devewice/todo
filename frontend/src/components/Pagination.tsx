import { PAGE_SIZE_OPTIONS, type PageSize } from '../hooks/useTodoFilters';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  pageSize: PageSize;
  onChange: (page: number) => void;
  onPageSizeChange: (size: PageSize) => void;
}

export default function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onChange,
  onPageSizeChange,
}: PaginationProps) {
  if (total === 0) {
    return null;
  }

  return (
    <div className="pagination">
      <div className="pagination__nav">
        <button
          type="button"
          className="btn"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Anterior
        </button>
        <span className="pagination__info">
          Pagina {page} de {totalPages} · {total} tareas
        </span>
        <button
          type="button"
          className="btn"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Siguiente
        </button>
      </div>

      <label className="pagination__size">
        Ver
        <select
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value) as PageSize)}
          aria-label="Tareas por pagina"
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        por pagina
      </label>
    </div>
  );
}
