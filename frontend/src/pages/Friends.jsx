import { useEffect, useMemo, useState } from 'react';
import api from '../api/api.js';
import Container from '../components/Container.jsx';
import TopNav from '../components/TopNav.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Friends() {
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [friends, setFriends] = useState([]);
  const [error, setError] = useState('');

  const incomingCount = useMemo(() => incoming.length, [incoming]);

  const loadFriends = async () => {
    const res = await api.get('/friends/list');
    setFriends(res.data);
  };

  const loadIncoming = async () => {
    const res = await api.get('/friends/incoming');
    setIncoming(res.data);
  };

  const runSearch = async () => {
    setError('');
    setSearchResults([]);
    const q = search.trim();
    if (!q) return;

    try {
      const res = await api.get(`/users?search=${encodeURIComponent(q)}`);
      setSearchResults(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Search failed');
    }
  };

  const sendRequest = async (toUserId) => {
    setError('');
    try {
      await api.post('/friends/request', { toUserId });
      alert('Friend request sent!');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to send request');
    }
  };

  const acceptRequest = async (requestId) => {
    setError('');
    try {
      await api.post('/friends/accept', { requestId });
      await loadIncoming();
      await loadFriends();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to accept request');
    }
  };

  const rejectRequest = async (requestId) => {
    setError('');
    try {
      await api.post('/friends/reject', { requestId });
      await loadIncoming();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to reject request');
    }
  };

  useEffect(() => {
    loadFriends().catch(() => setError('Failed to load friends'));
    loadIncoming().catch(() => setError('Failed to load incoming requests'));
  }, []);

  return (
    <Container>
      <TopNav title="Friends" />
      <ErrorBanner error={error} />

      <div className="grid" style={{ gridTemplateColumns: '1.15fr 0.85fr', alignItems: 'start' }}>
        {/* LEFT: Search + results */}
        <div className="panel">
          <div className="flex-between">
            <div>
              <h3 style={{ margin: 0 }}>Find people</h3>
              <small>Search by name or email and send a request.</small>
            </div>
            <span className="badge">🔎 Search</span>
          </div>

          <div className="flex" style={{ marginTop: 12 }}>
            <input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runSearch();
              }}
            />
            <button onClick={runSearch} disabled={!search.trim()}>
              Search
            </button>
          </div>

          <div className="grid" style={{ marginTop: 12 }}>
            {search.trim() && searchResults.length === 0 && (
              <div className="card">
                <small>No users found.</small>
              </div>
            )}

            {searchResults.map((u) => (
              <div key={u._id} className="card">
                <div className="flex-between">
                  <div>
                    <div style={{ fontWeight: 700 }}>{u.name}</div>
                    <small>{u.email}</small>
                  </div>
                  <button onClick={() => sendRequest(u._id)}>Send</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Incoming + Friends */}
        <div className="grid">
          <div className="panel">
            <div className="flex-between">
              <div>
                <h3 style={{ margin: 0 }}>Incoming requests</h3>
                <small>Approve or reject.</small>
              </div>
              <span className="badge">📩 {incomingCount}</span>
            </div>

            <div className="grid" style={{ marginTop: 12 }}>
              {incoming.length === 0 && (
                <div className="card">
                  <small>No incoming requests.</small>
                </div>
              )}

              {incoming.map((r) => (
                <div key={r._id} className="card">
                  <div className="flex-between" style={{ alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{r.fromUserId?.name || 'Unknown'}</div>
                      <small>{r.fromUserId?.email || ''}</small>
                    </div>

                    <div className="flex">
                      <button onClick={() => acceptRequest(r._id)}>Accept</button>
                      <button className="secondary" onClick={() => rejectRequest(r._id)}>
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="flex-between">
              <div>
                <h3 style={{ margin: 0 }}>My friends</h3>
                <small>Your current connections.</small>
              </div>
              <span className="badge">👥 {friends.length}</span>
            </div>

            <div className="grid" style={{ marginTop: 12 }}>
              {friends.length === 0 && (
                <div className="card">
                  <small>No friends yet.</small>
                </div>
              )}

              {friends.map((f) => (
                <div key={f._id} className="card">
                  <div style={{ fontWeight: 700 }}>{f.name}</div>
                  <small>{f.email}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
