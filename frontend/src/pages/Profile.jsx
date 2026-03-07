import { useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/api.js';
import { AuthContext } from '../context/AuthContext.jsx';
import Container from '../components/Container.jsx';
import TopNav from '../components/TopNav.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Profile() {
  const { user, login } = useContext(AuthContext);

  const [form, setForm] = useState({ name: '', bio: '', avatar: '' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const hasAvatar = useMemo(() => Boolean(form.avatar?.trim()), [form.avatar]);

  useEffect(() => {
    setForm({
      name: user?.name || '',
      bio: user?.bio || '',
      avatar: user?.avatar || ''
    });
  }, [user]);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');

    try {
      const res = await api.put(`/users/${user.id}`, form);

      const storedToken = localStorage.getItem('token');
      login(
        {
          id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          avatar: res.data.avatar,
          bio: res.data.bio
        },
        storedToken
      );

      setStatus('Profile saved ✅');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save profile');
    }
  };

  return (
    <Container>
      <TopNav title="Profile" />
      <ErrorBanner error={error} />
      {status && <p style={{ color: 'var(--success)', marginTop: 10 }}>{status}</p>}

      <div className="panel" style={{ marginTop: 12 }}>
        <div className="flex-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="badge">👤 Account</div>
            <div style={{ marginTop: 10, fontSize: 22, fontWeight: 800 }}>
              {user?.name || 'User'}
            </div>
            <small>{user?.email}</small>
          </div>

          <div className="badge">🛠️ Edit profile</div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: '220px 1fr', marginTop: 16 }}>
          {/* Avatar */}
          <div className="card" style={{ padding: 14 }}>
            <div
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                borderRadius: 14,
                border: '1px solid rgba(255,255,255,0.10)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(2,6,23,0.45)'
              }}
            >
              {hasAvatar ? (
                <img
                  src={form.avatar}
                  alt="avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span style={{ color: 'var(--muted)' }}>No Avatar</span>
              )}
            </div>
            <small style={{ display: 'block', marginTop: 10 }}>
              Tip: paste an image URL.
            </small>
          </div>

          {/* Form */}
          <form onSubmit={saveProfile} className="card" style={{ padding: 14 }}>
            <div className="grid">
              <label className="grid" style={{ gap: 6 }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>Name</span>
                <input name="name" value={form.name} onChange={handleChange} />
              </label>

              <label className="grid" style={{ gap: 6 }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>Avatar URL</span>
                <input name="avatar" value={form.avatar} onChange={handleChange} />
              </label>

              <label className="grid" style={{ gap: 6 }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>Bio</span>
                <textarea name="bio" value={form.bio} onChange={handleChange} rows={5} />
              </label>

              <div className="flex-between">
                <small>Changes are saved to MongoDB.</small>
                <button type="submit">Save</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Container>
  );
}
