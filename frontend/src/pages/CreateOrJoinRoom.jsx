import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom, joinRoom } from '../services/api';
import { showToast } from '../components/Toast';

const CreateOrJoinRoom = () => {
  const [tab, setTab] = useState('create');
  const [roomName, setRoomName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // If already in a room, go straight there
  useEffect(() => {
    const existing = localStorage.getItem('codeclan_room_code');
    if (existing) navigate(`/rooms/${existing}`, { replace: true });
  }, [navigate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createRoom(roomName);
      localStorage.setItem('codeclan_room_code', res.data.inviteCode);
      showToast(`Room "${roomName}" created! 🎉`, 'success');
      navigate(`/rooms/${res.data.inviteCode}`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create room. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await joinRoom(inviteCode.toUpperCase(), username);
      localStorage.setItem('codeclan_room_code', inviteCode.toUpperCase());
      showToast(`Joined room successfully!`, 'success');
      navigate(`/rooms/${inviteCode.toUpperCase()}`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to join. Check code and username.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const tabBtnStyle = (active) => ({
    padding: '0.75rem 2rem',
    background: 'none',
    border: 'none',
    color: active ? 'var(--primary)' : 'var(--text-muted)',
    borderBottom: active ? '2px solid var(--primary)' : '2px solid transparent',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
    transition: 'color 0.2s',
    fontFamily: 'inherit',
  });

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>CodeClan Leagues</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Create a private league with your friends or join one using an invite code.
      </p>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '2rem' }}>
        <button onClick={() => setTab('create')} style={tabBtnStyle(tab === 'create')}>
          Create Room
        </button>
        <button onClick={() => setTab('join')} style={tabBtnStyle(tab === 'join')}>
          Join Room
        </button>
      </div>

      {/* Create Tab */}
      {tab === 'create' && (
        <div className="glass glass-card">
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            A unique 6-character invite code will be generated for you to share with teammates.
          </p>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                League Name
              </label>
              <input
                type="text"
                className="input-field"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g. CS Batch 2026, Weekend Grinders"
                required
                disabled={loading}
              />
            </div>
            <button type="submit" disabled={loading || !roomName.trim()} className="btn-primary"
              style={{ padding: '0.75rem', marginTop: '0.5rem' }}>
              {loading ? 'Creating...' : '🏆 Create League'}
            </button>
          </form>
        </div>
      )}

      {/* Join Tab */}
      {tab === 'join' && (
        <div className="glass glass-card">
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Enter the 6-character code your league admin shared with you.
          </p>
          <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Invite Code
              </label>
              <input
                type="text"
                className="input-field"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="ABCXYZ"
                maxLength={6}
                required
                disabled={loading}
                style={{ letterSpacing: '4px', fontFamily: 'monospace', fontSize: '1.1rem', textTransform: 'uppercase' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Your LeetCode Username
              </label>
              <input
                type="text"
                className="input-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Must already be in the dashboard"
                required
                disabled={loading}
              />
            </div>
            <button type="submit" disabled={loading || !inviteCode.trim() || !username.trim()} className="btn-primary"
              style={{ padding: '0.75rem', marginTop: '0.5rem' }}>
              {loading ? 'Joining...' : '🔗 Join League'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default CreateOrJoinRoom;
