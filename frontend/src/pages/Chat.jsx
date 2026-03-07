import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api/api.js';
import { AuthContext } from '../context/AuthContext.jsx';
import Container from '../components/Container.jsx';
import TopNav from '../components/TopNav.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Chat() {
  const { user } = useContext(AuthContext);

  const [friends, setFriends] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const myId = useMemo(() => user?.id, [user]);

  const loadFriends = async () => {
    const res = await api.get('/friends/list');
    setFriends(res.data);
  };

  const loadConversations = async () => {
    const res = await api.get('/chat/conversations');
    setConversations(res.data);
  };

  const openConversation = async (convo) => {
    setActiveConvo(convo);
    setError('');
    try {
      const res = await api.get(`/chat/conversations/${convo._id}/messages`);
      setMessages(res.data);

      socketRef.current?.emit('joinRoom', convo._id);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load messages');
    }
  };

  const startConversationWithFriend = async (friendId) => {
    setError('');
    try {
      const res = await api.post('/chat/conversations', { participantIds: [friendId] });
      await loadConversations();
      await openConversation(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create conversation');
    }
  };

  const sendMessage = async () => {
    const content = draft.trim();
    if (!content || !activeConvo?._id) return;

    setDraft('');
    socketRef.current?.emit('sendMessage', { roomId: activeConvo._id, content });
  };

  useEffect(() => {
    const token = localStorage.getItem('token');

    socketRef.current = io('http://localhost:5000', { auth: { token } });

    socketRef.current.on('connect_error', (err) => {
      setError(err?.message || 'Socket connection error');
    });

    socketRef.current.on('receiveMessage', (msg) => {
      if (msg?.conversationId === activeConvo?._id) {
        setMessages((prev) => [...prev, msg]);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      }
    });

    return () => socketRef.current?.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConvo?._id]);

  useEffect(() => {
    loadFriends().catch(() => setError('Failed to load friends'));
    loadConversations().catch(() => setError('Failed to load conversations'));
  }, []);

  const convoTitle = (convo) => {
    const others = (convo.participants || []).filter((p) => p._id !== myId);
    if (others.length === 0) return 'Conversation';
    if (others.length === 1) return others[0].name || others[0].email || 'User';
    return others.map((o) => o.name || o.email || 'User').join(', ');
  };

  return (
    <Container>
      <TopNav title="Chat" />
      <ErrorBanner error={error} />

      <div className="grid" style={{ gridTemplateColumns: '360px 1fr', alignItems: 'stretch', marginTop: 12 }}>
        {/* LEFT SIDEBAR */}
        <div className="panel">
          <div className="flex-between">
            <div>
              <h3 style={{ margin: 0 }}>Start</h3>
              <small>Pick a friend to open chat.</small>
            </div>
            <span className="badge">👥 {friends.length}</span>
          </div>

          <div className="grid" style={{ marginTop: 12 }}>
            {friends.length === 0 && (
              <div className="card">
                <small>No friends yet. Add friends first.</small>
              </div>
            )}

            {friends.map((f) => (
              <button
                key={f._id}
                className="secondary"
                onClick={() => startConversationWithFriend(f._id)}
                style={{ textAlign: 'left' }}
              >
                <div style={{ fontWeight: 800 }}>{f.name}</div>
                <small>{f.email}</small>
              </button>
            ))}
          </div>

          <hr />

          <div className="flex-between">
            <div>
              <h3 style={{ margin: 0 }}>Conversations</h3>
              <small>Re-open existing chats.</small>
            </div>
            <span className="badge">💬 {conversations.length}</span>
          </div>

          <div className="grid" style={{ marginTop: 12 }}>
            {conversations.length === 0 && (
              <div className="card">
                <small>No conversations yet.</small>
              </div>
            )}

            {conversations.map((c) => (
              <button
                key={c._id}
                className="secondary"
                onClick={() => openConversation(c)}
                style={{
                  textAlign: 'left',
                  borderColor: activeConvo?._id === c._id ? 'rgba(96,165,250,0.6)' : undefined
                }}
              >
                <div style={{ fontWeight: 800 }}>{convoTitle(c)}</div>
                <small>{activeConvo?._id === c._id ? 'Active' : 'Click to open'}</small>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT CHAT */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', minHeight: 560 }}>
          <div className="flex-between" style={{ marginBottom: 12 }}>
            <div>
              <div className="badge">💬 Conversation</div>
              <div style={{ marginTop: 8, fontSize: 18, fontWeight: 900 }}>
                {activeConvo ? convoTitle(activeConvo) : 'Select a conversation'}
              </div>
            </div>
            {activeConvo && <span className="badge">✅ Connected</span>}
          </div>

          <div
            className="card"
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 12
            }}
          >
            {messages.length === 0 && (
              <div className="card" style={{ background: 'transparent' }}>
                <small>No messages yet. Say hi 👋</small>
              </div>
            )}

            {messages.map((m) => {
              const mine = m.senderId === myId || m.senderId?._id === myId;
              return (
                <div
                  key={m._id || `${m.conversationId}-${m.createdAt}-${Math.random()}`}
                  style={{
                    display: 'flex',
                    justifyContent: mine ? 'flex-end' : 'flex-start',
                    marginBottom: 10
                  }}
                >
                  <div
                    style={{
                      maxWidth: '72%',
                      padding: '10px 12px',
                      borderRadius: 14,
                      border: '1px solid rgba(255,255,255,0.10)',
                      background: mine ? 'rgba(96,165,250,0.18)' : 'rgba(255,255,255,0.06)'
                    }}
                  >
                    <small>
                      {mine ? 'You' : (m.senderId?.name || 'User')} •{' '}
                      {m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}
                    </small>
                    <div style={{ marginTop: 6, lineHeight: 1.5 }}>{m.content}</div>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <div className="flex" style={{ marginTop: 12 }}>
            <input
              placeholder={activeConvo ? 'Type a message...' : 'Select a conversation first'}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!activeConvo}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendMessage();
              }}
            />
            <button onClick={sendMessage} disabled={!activeConvo || !draft.trim()}>
              Send
            </button>
          </div>
        </div>
      </div>
    </Container>
  );
}
