import { useEffect, useMemo, useState, useContext } from 'react';
import api from '../api/api.js';
import { AuthContext } from '../context/AuthContext.jsx';
import Container from '../components/Container.jsx';
import TopNav from '../components/TopNav.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Feed() {
  const { user, logout } = useContext(AuthContext);

  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [commentDrafts, setCommentDrafts] = useState({});
  const [error, setError] = useState('');

  const myId = useMemo(() => user?.id, [user]);

  const loadFeed = async () => {
    const res = await api.get('/posts/feed');
    setPosts(res.data);
  };

  useEffect(() => {
    loadFeed().catch(() => setError('Failed to load feed'));
  }, []);

  const createPost = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/posts', { content: newPostContent });
      setNewPostContent('');
      await loadFeed();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create post');
    }
  };

  const toggleLike = async (postId) => {
    setError('');
    try {
      await api.post(`/posts/${postId}/like`);
      await loadFeed();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to like post');
    }
  };

  const submitComment = async (postId) => {
    setError('');
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;

    try {
      await api.post(`/posts/${postId}/comment`, { text });
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      await loadFeed();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add comment');
    }
  };

  const deletePost = async (postId) => {
    setError('');
    try {
      await api.delete(`/posts/${postId}`);
      await loadFeed();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete post');
    }
  };

  const isAuthor = (post) => {
    const authorMongoId = post?.authorId?._id;
    return myId && authorMongoId && myId === authorMongoId;
  };

  const likedByMe = (post) => {
    if (!myId) return false;
    return (post.likes || []).some((id) => id === myId || id?._id === myId);
  };

  return (
    <Container>
      <TopNav
        title="Feed"
        right={
          <button
            className="secondary"
            onClick={() => {
              logout();
              window.location.href = '/login';
            }}
          >
            Logout
          </button>
        }
      />

      <div className="panel">
        <div className="flex-between">
          <div className="badge">
            👤 Logged in as <b style={{ color: 'var(--text)' }}>{user?.name || 'Unknown'}</b>
          </div>
          <div className="badge">📰 Latest posts</div>
        </div>

        <ErrorBanner error={error} />

        <form onSubmit={createPost} className="grid" style={{ marginTop: 12 }}>
          <textarea
            placeholder="Write a post..."
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            rows={3}
          />
          <div className="flex-between">
            <small>Tip: keep it short and clear.</small>
            <button type="submit" disabled={!newPostContent.trim()}>
              Post
            </button>
          </div>
        </form>
      </div>

      <div className="grid" style={{ marginTop: 14 }}>
        {posts.map((p) => (
          <div key={p._id} className="card">
            <div className="flex-between" style={{ alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 800 }}>{p.authorId?.name || 'Unknown'}</div>
                <small>{new Date(p.createdAt).toLocaleString()}</small>
              </div>

              <div className="flex" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <span className="badge">❤️ {p.likes?.length || 0}</span>
                <span className="badge">💬 {p.comments?.length || 0}</span>

                {isAuthor(p) && (
                  <button className="danger" onClick={() => deletePost(p._id)} title="Delete this post">
                    Delete
                  </button>
                )}
              </div>
            </div>

            <div style={{ marginTop: 12, lineHeight: 1.65 }}>{p.content}</div>

            <div className="flex" style={{ marginTop: 12 }}>
              <button className="secondary" onClick={() => toggleLike(p._id)}>
                {likedByMe(p) ? 'Unlike' : 'Like'}
              </button>
            </div>

            <div style={{ marginTop: 12 }}>
              <div className="flex">
                <input
                  placeholder="Write a comment..."
                  value={commentDrafts[p._id] || ''}
                  onChange={(e) =>
                    setCommentDrafts((prev) => ({ ...prev, [p._id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      submitComment(p._id);
                    }
                  }}
                />
                <button
                  onClick={() => submitComment(p._id)}
                  disabled={!(commentDrafts[p._id] || '').trim()}
                >
                  Send
                </button>
              </div>

              <div className="grid" style={{ marginTop: 12 }}>
                {(p.comments || []).map((c, idx) => (
                  <div key={idx} className="card" style={{ padding: 10 }}>
                    <small>
                      {c.userId?.name ? c.userId.name : 'User'} •{' '}
                      {c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}
                    </small>
                    <div style={{ marginTop: 6, lineHeight: 1.55 }}>{c.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
