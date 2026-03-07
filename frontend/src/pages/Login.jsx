import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api.js';
import { AuthContext } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', form);

      // expected: { token, user }
      login(res.data.user, res.data.token);

      navigate('/', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-wrap">
        <div className="panel brand-card">
          <div className="badge">🚀 Social Network</div>
          <div className="brand-title" style={{ marginTop: 10 }}>
            Welcome back
          </div>
          <div className="brand-sub">
            Log in to continue.  
            This is a React + Node + MongoDB + Socket.IO project with posts, friends and real-time chat.
          </div>

          <div className="grid" style={{ marginTop: 14 }}>
            <div className="card">
              <div style={{ fontWeight: 800 }}>Tip</div>
              <small>Use a real email format and a password you remember.</small>
            </div>
            <div className="card">
              <div style={{ fontWeight: 800 }}>Demo</div>
              <small>Create two users → add friends → chat in real-time.</small>
            </div>
          </div>
        </div>

        <div className="panel auth-card">
          <div className="auth-title">Login</div>
          <small>Enter your credentials to access the app.</small>

          {error && <div className="error">{error}</div>}

          <form onSubmit={submit} className="grid" style={{ marginTop: 14 }}>
            <label className="grid" style={{ gap: 6 }}>
              <span style={{ color: 'var(--muted)', fontSize: 13 }}>Email</span>
              <input name="email" value={form.email} onChange={onChange} placeholder="you@email.com" />
            </label>

            <label className="grid" style={{ gap: 6 }}>
              <span style={{ color: 'var(--muted)', fontSize: 13 }}>Password</span>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                placeholder="••••••••"
              />
            </label>

            <div className="auth-actions">
              <Link className="auth-link" to="/register">
                Don’t have an account? Register
              </Link>
              <button type="submit" disabled={loading || !form.email.trim() || !form.password.trim()}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>
          </form>

          <hr />

          <small>
            By logging in, you’ll be able to create posts, add friends, and chat securely.
          </small>
        </div>
      </div>
    </div>
  );
}
