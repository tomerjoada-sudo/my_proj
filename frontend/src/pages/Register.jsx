import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api.js';

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/register', form);
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Register failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-wrap">
        <div className="panel brand-card">
          <div className="badge">🧩 Project: Social Network</div>
          <div className="brand-title" style={{ marginTop: 10 }}>
            Create your account
          </div>
          <div className="brand-sub">
            Register once, then you can:  
            post updates, add friends, and use real-time chat.
          </div>

          <div className="grid" style={{ marginTop: 14 }}>
            <div className="card">
              <div style={{ fontWeight: 800 }}>Design points</div>
              <small>Consistent theme, clean layout, responsive pages.</small>
            </div>
            <div className="card">
              <div style={{ fontWeight: 800 }}>Tech points</div>
              <small>JWT auth, MongoDB models, REST + Socket.IO.</small>
            </div>
          </div>
        </div>

        <div className="panel auth-card">
          <div className="auth-title">Register</div>
          <small>Create a new user in MongoDB.</small>

          {error && <div className="error">{error}</div>}

          <form onSubmit={submit} className="grid" style={{ marginTop: 14 }}>
            <label className="grid" style={{ gap: 6 }}>
              <span style={{ color: 'var(--muted)', fontSize: 13 }}>Name</span>
              <input name="name" value={form.name} onChange={onChange} placeholder="Your name" />
            </label>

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
                placeholder="Create a password"
              />
            </label>

            <div className="auth-actions">
              <Link className="auth-link" to="/login">
                Already have an account? Login
              </Link>
              <button
                type="submit"
                disabled={
                  loading ||
                  !form.name.trim() ||
                  !form.email.trim() ||
                  !form.password.trim()
                }
              >
                {loading ? 'Creating...' : 'Create account'}
              </button>
            </div>
          </form>

          <hr />

          <small>
            After registration you’ll be redirected to login.
          </small>
        </div>
      </div>
    </div>
  );
}
