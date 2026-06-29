import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, RefreshCw, Trash2, ChevronDown, ChevronUp, TrendingUp } from 'lucide-react';

const UserListItem = ({ user, rank, onRefresh, onRemove }) => {
  const [showSubmissions, setShowSubmissions] = useState(false);
  const navigate = useNavigate();

  let rankClass = '';
  let badgeColor = '';
  if (rank === 1) { rankClass = 'text-gold'; badgeColor = 'var(--gold)'; }
  else if (rank === 2) { rankClass = 'text-silver'; badgeColor = 'var(--silver)'; }
  else if (rank === 3) { rankClass = 'text-bronze'; badgeColor = 'var(--bronze)'; }

  const easyPct = user.totalSolved ? (user.easySolved / user.totalSolved) * 100 : 0;
  const medPct  = user.totalSolved ? (user.mediumSolved / user.totalSolved) * 100 : 0;
  const hardPct = user.totalSolved ? (user.hardSolved / user.totalSolved) * 100 : 0;

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    return new Date(parseInt(timestamp) * 1000).toLocaleString();
  };

  return (
    <div className="glass glass-card" style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '1rem', padding: '1.25rem', gap: '1rem' }}>
      {/* Rank */}
      <div style={{ width: '45px', fontSize: '1.4rem', fontWeight: 'bold', flexShrink: 0 }} className={rankClass}>
        #{rank}
      </div>

      {/* Main info */}
      <div style={{ flex: 1 }}>
        <h4 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {user.username}
          {rank <= 3 && <Trophy size={15} color={badgeColor} />}
        </h4>

        <div style={{ display: 'flex', gap: '15px', marginTop: '6px', fontSize: '0.85rem', flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--easy)' }}>Easy: {user.easySolved}</span>
          <span style={{ color: 'var(--medium)' }}>Medium: {user.mediumSolved}</span>
          <span style={{ color: 'var(--hard)' }}>Hard: {user.hardSolved}</span>
          <span style={{ color: 'var(--text-muted)' }}>Total: {user.totalSolved}</span>
        </div>

        {/* Progress bar */}
        <div className="progress-container" style={{ width: '80%', marginTop: '8px' }}>
          <div className="progress-bar progress-easy"   style={{ width: `${easyPct}%` }} />
          <div className="progress-bar progress-medium" style={{ width: `${medPct}%` }} />
          <div className="progress-bar progress-hard"   style={{ width: `${hardPct}%` }} />
        </div>

        {/* Last solved */}
        {user.recentSubmissions?.length > 0 && (
          <div style={{ marginTop: '8px', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
            Last: {' '}
            <a
              href={`https://leetcode.com/problems/${user.recentSubmissions[0].titleSlug}/`}
              target="_blank" rel="noopener noreferrer"
              style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}
            >
              {user.recentSubmissions[0].title}
            </a>
            <span style={{ marginLeft: '6px', fontSize: '0.75rem' }}>
              ({formatTime(user.recentSubmissions[0].timestamp)})
            </span>
          </div>
        )}

        {/* Action row */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* View Progress */}
          <button
            onClick={() => navigate(`/progress/${user.username}`)}
            style={{
              background: 'rgba(10,132,255,0.1)', border: '1px solid rgba(10,132,255,0.3)',
              color: 'var(--primary)', cursor: 'pointer', padding: '3px 10px',
              borderRadius: '16px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px'
            }}
          >
            <TrendingUp size={12} /> Progress
          </button>

          {/* Toggle submissions */}
          {user.recentSubmissions?.length > 0 && (
            <button
              onClick={() => setShowSubmissions(!showSubmissions)}
              style={{
                background: 'transparent', border: '1px solid var(--border)',
                color: 'var(--text-muted)', cursor: 'pointer', padding: '3px 10px',
                borderRadius: '16px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px'
              }}
            >
              {showSubmissions ? 'Hide' : 'Recent Submissions'}
              {showSubmissions ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          )}
        </div>

        {/* Expanded submissions */}
        {showSubmissions && user.recentSubmissions?.length > 0 && (
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', listStyle: 'none', padding: 0, marginTop: '10px' }}>
            {user.recentSubmissions.map((sub, i) => (
              <li key={i} style={{ background: 'rgba(255,255,255,0.06)', padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem' }}>
                <a
                  href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                  target="_blank" rel="noopener noreferrer"
                  style={{ color: 'inherit', textDecoration: 'none' }}
                >
                  {sub.title}
                </a>
                <span style={{ marginLeft: '5px', fontSize: '0.7rem', opacity: 0.6 }}>
                  {formatTime(sub.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Right: score, streak, actions */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem', flexShrink: 0 }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
          {user.score} pts
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          🔥 {user.streak} streak
        </div>
        <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
          <button
            onClick={() => onRefresh(user.username)}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
            title="Refresh data"
          >
            <RefreshCw size={14} />
          </button>
          <button
            onClick={() => onRemove(user.username)}
            style={{ background: 'transparent', border: 'none', color: 'var(--hard)', cursor: 'pointer', padding: '4px' }}
            title="Remove user"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserListItem;
