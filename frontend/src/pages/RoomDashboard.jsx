import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRoom, getRoomMembers, getRoomActivity, removeRoomMember, getRoomHistory, refreshUser } from '../services/api';
import UserListItem from '../components/UserListItem';
import SkeletonCard, { SkeletonList } from '../components/SkeletonCard';
import { showToast } from '../components/Toast';
import { Search, SlidersHorizontal, TrendingUp } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const CHART_COLORS = [
  '#0a84ff', // primary blue
  '#ffa116', // gold
  '#00b8a3', // teal
  '#ff375f', // red
  '#bf5af2', // purple
  '#5e5ce6', // indigo
  '#64d2ff', // cyan
  '#34c759'  // green
];

const RoomDashboard = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('score');

  const myLeetcodeUsername = localStorage.getItem('codeclan_leetcode_id');

  // Persist room code so sidebar always links back here
  useEffect(() => {
    localStorage.setItem('codeclan_room_code', code);
  }, [code]);

  const fetchRoomData = async () => {
    try {
      const [roomRes, membersRes, activityRes] = await Promise.all([
        getRoom(code),
        getRoomMembers(code),
        getRoomActivity(code)
      ]);
      setRoom(roomRes.data);
      setMembers(membersRes.data);
      setActivities(activityRes.data);
    } catch {
      setError('Failed to load room data. Invalid invite code.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomHistory = async () => {
    try {
      const res = await getRoomHistory(code);
      setHistoryData(res.data);
    } catch (err) {
      console.error("Failed to load room history:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setHistoryLoading(true);
    fetchRoomData();
    fetchRoomHistory();
  }, [code]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(room.inviteCode).then(() => {
      setCopied(true);
      showToast(`Invite code "${room.inviteCode}" copied to clipboard!`, 'success');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleRefresh = async (username) => {
    try {
      await refreshUser(username);
      fetchRoomData();
      fetchRoomHistory();
      showToast(`${username}'s stats refreshed! 🔄`, 'success');
    } catch {
      showToast(`Failed to refresh stats for ${username}.`, 'error');
    }
  };

  const handleRemove = async (username) => {
    const isSelf = username.toLowerCase() === myLeetcodeUsername?.toLowerCase();
    const msg = isSelf 
      ? "Are you sure you want to leave this league?" 
      : `Are you sure you want to remove ${username} from this league?`;

    if (window.confirm(msg)) {
      try {
        await removeRoomMember(room.inviteCode, username);
        if (isSelf) {
          localStorage.removeItem('codeclan_room_code');
          showToast('Left the league. See you next time!', 'success');
          navigate('/rooms/join');
        } else {
          fetchRoomData();
          fetchRoomHistory();
          showToast(`${username} removed from league.`, 'success');
        }
      } catch (err) {
        showToast(err.response?.data?.error || 'Failed to remove member.', 'error');
      }
    }
  };

  const handleLeaveRoom = () => {
    if (myLeetcodeUsername) {
      handleRemove(myLeetcodeUsername);
    } else {
      localStorage.removeItem('codeclan_room_code');
      showToast('Left the league.', 'success');
      navigate('/rooms/join');
    }
  };

  if (loading) return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <div className="skeleton" style={{ height: '2rem', width: '200px', borderRadius: '8px', marginBottom: '1rem' }} />
      <SkeletonList count={4} />
    </div>
  );
  if (error) return <div style={{ color: 'var(--hard)', padding: '2rem' }}>{error}</div>;
  if (!room) return <div>Room not found.</div>;

  const memberNames = members.map(m => m.username);

  const filteredAndSortedMembers = members
    .filter(m => m.username.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'streak') return b.streak - a.streak;
      if (sortBy === 'total') return b.totalSolved - a.totalSolved;
      if (sortBy === 'easy') return b.easySolved - a.easySolved;
      if (sortBy === 'medium') return b.mediumSolved - a.mediumSolved;
      if (sortBy === 'hard') return b.hardSolved - a.hardSolved;
      return 0;
    });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', maxWidth: '1100px', margin: '0 auto' }}>

      {/* Main Column */}
      <div>
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{room.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Invite code: <strong style={{ color: 'var(--primary)', letterSpacing: '2px', fontFamily: 'monospace', fontSize: '1rem' }}>{room.inviteCode}</strong>
              </p>
              <button
                onClick={handleCopyCode}
                style={{
                  background: copied ? 'rgba(0,184,163,0.1)' : 'rgba(10,132,255,0.1)',
                  border: `1px solid ${copied ? 'var(--easy)' : 'var(--primary)'}`,
                  color: copied ? 'var(--easy)' : 'var(--primary)',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  transition: 'all 0.2s ease',
                }}
              >
                {copied ? '✓ Copied!' : '📋 Copy Code'}
              </button>
              <button
                onClick={handleLeaveRoom}
                style={{
                  background: 'rgba(255,55,95,0.08)',
                  border: '1px solid rgba(255,55,95,0.3)',
                  color: 'var(--hard)',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  transition: 'all 0.2s ease',
                }}
              >
                🚪 Leave League
              </button>
            </div>
          </div>
          <div className="glass glass-card" style={{ padding: '1rem', minWidth: '110px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Members</p>
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--primary)' }}>{members.length}</div>
          </div>
        </div>

        {/* Progress History Comparison Chart */}
        <div className="glass glass-card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.25rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="var(--primary)" /> League Progress History
          </h2>
          {historyLoading ? (
            <SkeletonCard height="220px" />
          ) : historyData.length < 2 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p>Not enough history data yet. Progress lines will display as snapshots accumulate weekly.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={historyData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis 
                  dataKey="date" 
                  stroke="var(--text-muted)" 
                  tick={{ fontSize: 11 }}
                  tickFormatter={(str) => {
                    const d = new Date(str);
                    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                  }} 
                />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-color-light)', border: '1px solid var(--border)', borderRadius: '8px' }}
                  labelStyle={{ color: 'var(--text-color)' }}
                />
                <Legend />
                {memberNames.map((name, idx) => (
                  <Line
                    key={name}
                    type="monotone"
                    dataKey={name}
                    stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                    name={name}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Search and Sort Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--text-color)', margin: 0 }}>League Leaderboard</h2>
          
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', minWidth: '180px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search username..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '32px', height: '36px', fontSize: '0.85rem' }}
              />
            </div>

            {/* Sort Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-color-light)', border: '1px solid var(--border)', borderRadius: '6px', padding: '0 8px', height: '36px' }}>
              <SlidersHorizontal size={14} color="var(--text-muted)" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-color)', fontSize: '0.85rem', outline: 'none', cursor: 'pointer', height: '100%', fontFamily: 'inherit' }}
              >
                <option value="score" style={{ background: 'var(--bg-color-light)' }}>Sort by Score</option>
                <option value="streak" style={{ background: 'var(--bg-color-light)' }}>Sort by Streak</option>
                <option value="total" style={{ background: 'var(--bg-color-light)' }}>Sort by Total Solved</option>
                <option value="easy" style={{ background: 'var(--bg-color-light)' }}>Sort by Easy</option>
                <option value="medium" style={{ background: 'var(--bg-color-light)' }}>Sort by Medium</option>
                <option value="hard" style={{ background: 'var(--bg-color-light)' }}>Sort by Hard</option>
              </select>
            </div>
          </div>
        </div>

        {filteredAndSortedMembers.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem', background: 'var(--glass-bg)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔍</div>
            <p>{searchQuery ? 'No matching members found.' : 'No members yet. Share the invite code!'}</p>
          </div>
        ) : (
          filteredAndSortedMembers.map((user, index) => {
            const globalRank = members.slice().sort((a, b) => b.score - a.score).findIndex(m => m.id === user.id) + 1;
            return (
              <UserListItem
                key={user.id}
                user={user}
                rank={globalRank}
                onRefresh={handleRefresh}
                onRemove={handleRemove}
              />
            );
          })
        )}
      </div>

      {/* Sidebar: Activity Feed */}
      <div style={{ background: 'var(--bg-color-light)', borderRadius: '16px', padding: '1.5rem', border: '1px solid var(--border)', height: 'fit-content', position: 'sticky', top: '2rem' }}>
        <h2 style={{ fontSize: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
          🔥 Activity Feed
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto', paddingRight: '4px' }}>
          {activities.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No recent activity.</p>
          ) : (
            activities.slice(0, 15).map((activity, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{
                  width: '30px', height: '30px', borderRadius: '50%',
                  background: 'rgba(10,132,255,0.15)', color: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 'bold', fontSize: '0.8rem', flexShrink: 0
                }}>
                  {activity.username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ fontSize: '0.8rem', margin: 0 }}>
                    <strong>{activity.username}</strong> solved
                  </p>
                  <a
                    href={`https://leetcode.com/problems/${activity.submission.titleSlug}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}
                  >
                    {activity.submission.title}
                  </a>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {new Date(parseInt(activity.submission.timestamp) * 1000).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};

export default RoomDashboard;
