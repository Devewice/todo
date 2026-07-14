import type { TodoFilter, TodoSort } from '../utils/todos';

interface ToolsPanelProps {
  query: string;
  filter: TodoFilter;
  sort: TodoSort;
  selectMode: boolean;
  selectedCount: number;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: TodoFilter) => void;
  onSortChange: (value: TodoSort) => void;
  onCreate: () => void;
  onToggleSelectMode: () => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onDeleteSelected: () => void;
}

const FILTERS: Array<{ value: TodoFilter; label: string }> = [
  { value: 'TODAS', label: 'Todas' },
  { value: 'PENDIENTE', label: 'Pendientes' },
  { value: 'COMPLETADA', label: 'Completadas' },
];

const SORTS: Array<{ value: TodoSort; label: string }> = [
  { value: 'newest', label: 'Mas recientes' },
  { value: 'oldest', label: 'Mas antiguas' },
];

export default function ToolsPanel({
  query,
  filter,
  sort,
  selectMode,
  selectedCount,
  onQueryChange,
  onFilterChange,
  onSortChange,
  onCreate,
  onToggleSelectMode,
  onSelectAll,
  onClearSelection,
  onDeleteSelected,
}: ToolsPanelProps) {
  return (
    <aside className="app-layout__aside">
      <section className="panel glass-card tools-panel">
        <h2>Herramientas</h2>

        <button type="button" className="btn btn--primary btn--lg tools-panel__create" onClick={onCreate}>
          Crear tarea
        </button>

        <label className="field">
          Buscar
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar por titulo o #ID"
          />
        </label>

        <div className="tools-panel__group">
          <p className="tools-panel__label">Estado</p>
          <div className="toolbar">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`filter-btn ${filter === item.value ? 'filter-btn--active' : ''}`}
                onClick={() => onFilterChange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="tools-panel__group">
          <p className="tools-panel__label">Orden por fecha</p>
          <div className="toolbar">
            {SORTS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`filter-btn ${sort === item.value ? 'filter-btn--active' : ''}`}
                onClick={() => onSortChange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="tools-panel__group">
          <p className="tools-panel__label">Seleccion</p>
          <div className="tools-panel__actions">
            <button type="button" className="btn btn--soft" onClick={onToggleSelectMode}>
              {selectMode ? 'Salir de seleccion' : 'Seleccionar'}
            </button>
            {selectMode && (
              <>
                <button type="button" className="btn" onClick={onSelectAll}>
                  Todas visibles
                </button>
                <button type="button" className="btn" onClick={onClearSelection}>
                  Limpiar
                </button>
                <button
                  type="button"
                  className="btn btn--danger"
                  disabled={selectedCount === 0}
                  onClick={onDeleteSelected}
                >
                  Eliminar ({selectedCount})
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </aside>
  );
}
