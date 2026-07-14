interface AppHeaderProps {
  userName?: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onLogout: () => void;
}

export default function AppHeader({
  userName,
  theme,
  onToggleTheme,
  onLogout,
}: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__brand">
        <p className="app-header__eyebrow">TODO System</p>
        <h1>Mis tareas</h1>
        <p className="app-header__user">{userName}</p>
      </div>
      <div className="app-header__actions">
        <button type="button" className="btn" onClick={onToggleTheme}>
          {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        </button>
        <button type="button" className="btn" onClick={onLogout}>
          Cerrar sesion
        </button>
      </div>
    </header>
  );
}
