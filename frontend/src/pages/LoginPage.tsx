import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import AmbientBackground from '../components/AmbientBackground';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';

const DEMO_EMAIL = 'admin@todo.local';
const DEMO_PASSWORD = 'admin123';

export default function LoginPage() {
  const { token, login } = useAuth();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  if (token) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setPending(true);

    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      setError(getErrorMessage(error, 'No se pudo iniciar sesion'));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <AmbientBackground />
      <div className="login-page">
        <div className="login-card">
          <p className="login-card__eyebrow">TODO System</p>
          <h1>Acceso</h1>
          <p>Inicia sesion para gestionar tus tareas.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label className="field">
              Email
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="field">
              Contrasena
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn btn--primary btn--lg" disabled={pending}>
              {pending ? 'Entrando…' : 'Entrar'}
            </button>
          </form>

          <aside className="login-alert" role="note">
            <span className="login-alert__icon" aria-hidden="true">
              i
            </span>
            <div>
              <p className="login-alert__title">Usuario de prueba</p>
              <p className="login-alert__text">
                Email: <strong>{DEMO_EMAIL}</strong>
              </p>
              <p className="login-alert__text">
                Contrasena: <strong>{DEMO_PASSWORD}</strong>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
