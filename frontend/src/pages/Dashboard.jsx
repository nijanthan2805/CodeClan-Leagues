import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Code2, Flame, Trophy, TrendingUp, ChevronRight, RefreshCw } from 'lucide-react';
import { getUserByUsername, addUser, refreshUser, getUserCalendar } from '../services/api';
import SkeletonCard, { SkeletonStatRow } from '../components/SkeletonCard';
import { showToast } from '../components/Toast';

// ── Heatmap helpers ──────────────────────────────────────────
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function buildWeeks(calendarJson) {
  const data = JSON.parse(calendarJson || '{}');

  // All date arithmetic in UTC — LeetCode keys are midnight UTC Unix timestamps
  const now = new Date();
  const todayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()); // ms

  // Align to Sunday of this week in UTC, then go back 52 weeks
  const dayOfWeekUTC = new Date(todayUTC).getUTCDay(); // 0 = Sun
  const startMs = todayUTC - (dayOfWeekUTC + 52 * 7) * 86400000;

  const weeks = [];
  let curMs = startMs;

  while (curMs <= todayUTC) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const tsSeconds = curMs / 1000;          // exact UTC midnight timestamp
      const count = data[tsSeconds] ?? 0;      // LeetCode key match
      week.push({ date: new Date(curMs), count });
      curMs += 86400000;                        // +1 day
    }
    weeks.push(week);
  }
  return weeks;
}

function getColor(count) {
  if (count === 0) return 'rgba(255,255,255,0.07)';
  if (count <= 2)  return '#0e4429';
  if (count <= 5)  return '#006d32';
  if (count <= 9)  return '#26a641';
  return '#39d353';
}

function SubmissionHeatmap({ calendarData }) {
  const { submissionCalendar, totalActiveDays, streak } = calendarData;
  const weeks = buildWeeks(submissionCalendar);

  // Build month labels: find the first week each month appears
  const monthLabels = [];
  weeks.forEach((week, wi) => {
    const firstDay = week[0];
    if (firstDay && (wi === 0 || firstDay.date.getDate() <= 7)) {
      const m = firstDay.date.getMonth();
      const last = monthLabels[monthLabels.length - 1];
      if (!last || last.month !== m) {
        monthLabels.push({ month: m, col: wi });
      }
    }
  });

  const totalSubmissions = Object.values(JSON.parse(submissionCalendar || '{}')).reduce((a, b) => a + b, 0);

  const cellSize = 12;
  const gap = 3;

  return (
    <div className="glass glass-card" style={{ marginBottom: '1.5rem', overflowX: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ fontSize: '0.9rem' }}>
          <strong style={{ fontSize: '1.1rem' }}>{totalSubmissions}</strong>
          <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>submissions in the past one year</span>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <span>Total active days: <strong style={{ color: 'var(--text-color)' }}>{totalActiveDays}</strong></span>
          <span>Max streak: <strong style={{ color: 'var(--easy)' }}>{streak}</strong></span>
        </div>
      </div>

      {/* Grid */}
      <div style={{ position: 'relative', paddingTop: '20px' }}>
        {/* Month labels */}
        <div style={{ display: 'flex', position: 'absolute', top: 0, left: '24px', gap: `${gap}px` }}>
          {weeks.map((_, wi) => {
            const label = monthLabels.find(m => m.col === wi);
            return (
              <div key={wi} style={{ width: cellSize, fontSize: '10px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'visible' }}>
                {label ? MONTHS[label.month] : ''}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: `${gap}px` }}>
          {/* Day labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${gap}px`, marginRight: '4px' }}>
            {DAYS.map((d, i) => (
              <div key={d} style={{ height: cellSize, fontSize: '9px', color: 'var(--text-muted)', lineHeight: `${cellSize}px`, opacity: i % 2 === 0 ? 0 : 1 }}>
                {d}
              </div>
            ))}
          </div>

          {/* Cells */}
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: `${gap}px` }}>
              {week.map((day, di) => (
                <div
                  key={di}
                  title={`${day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}: ${day.count} submission${day.count !== 1 ? 's' : ''}`}
                  style={{
                    width: cellSize, height: cellSize,
                    borderRadius: '2px',
                    background: getColor(day.count),
                    cursor: day.count > 0 ? 'pointer' : 'default',
                    transition: 'transform 0.1s',
                  }}
                  onMouseEnter={e => { e.target.style.transform = 'scale(1.3)'; e.target.style.zIndex = 10; }}
                  onMouseLeave={e => { e.target.style.transform = 'scale(1)'; e.target.style.zIndex = 1; }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', justifyContent: 'flex-end', fontSize: '10px', color: 'var(--text-muted)' }}>
          <span>Less</span>
          {[0, 2, 5, 9, 15].map(v => (
            <div key={v} style={{ width: cellSize, height: cellSize, borderRadius: '2px', background: getColor(v) }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

// ── Stat pill ────────────────────────────────────────────────
const StatPill = ({ label, value, color }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '1.25rem', borderRadius: '12px', background: `rgba(${color}, 0.08)`,
    border: `1px solid rgba(${color}, 0.2)`, flex: 1, minWidth: '90px',
  }}>
    <div style={{ fontSize: '1.75rem', fontWeight: '800', color: `rgb(${color})` }}>{value}</div>
    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', fontWeight: 500 }}>{label}</div>
  </div>
);

// ── Dashboard page ───────────────────────────────────────────
const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [calendarData, setCalendarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [noProfile, setNoProfile] = useState(false);
  const navigate = useNavigate();

  const leetcodeId = localStorage.getItem('codeclan_leetcode_id');

  const fetchUser = async (id) => {
    try {
      const res = await getUserByUsername(id);
      setUser(res.data);
      setNoProfile(false);
      fetchCalendar(id);
    } catch {
      try {
        const addRes = await addUser(id);
        setUser(addRes.data);
        setNoProfile(false);
        fetchCalendar(id);
      } catch {
        setNoProfile(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCalendar = async (id) => {
    setCalendarLoading(true);
    try {
      const res = await getUserCalendar(id);
      setCalendarData(res.data);
    } catch {
      // Calendar is optional — don't block the page
    } finally {
      setCalendarLoading(false);
    }
  };

  useEffect(() => {
    if (leetcodeId) {
      fetchUser(leetcodeId);
    } else {
      setLoading(false);
      setNoProfile(true);
    }
  }, [leetcodeId]);

  const handleRefresh = async () => {
    if (!leetcodeId) return;
    setRefreshing(true);
    try {
      const [userRes] = await Promise.all([
        refreshUser(leetcodeId),
      ]);
      setUser(userRes.data);
      // Fetch fresh calendar after stats are refreshed (cache is now evicted)
      fetchCalendar(leetcodeId);
      showToast('Stats refreshed from LeetCode! ✅', 'success');
    } catch {
      showToast('Failed to refresh stats.', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <SkeletonStatRow />
      <SkeletonCard height="160px" />
      <SkeletonCard height="200px" />
    </div>
  );

  // No LeetCode ID linked
  if (noProfile) return (
    <div style={{ maxWidth: '680px', margin: '3rem auto', textAlign: 'center' }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👤</div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Link Your LeetCode Profile</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>
        Your dashboard is ready — just link your LeetCode username to see your personal stats, activity heatmap, and recent submissions.
      </p>
      <div className="glass glass-card" style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Your LeetCode Username
        </label>
        <input id="lc-username-input" type="text" className="input-field"
          placeholder="e.g. neal_wu" style={{ marginBottom: '1rem' }}
          onKeyDown={e => {
            if (e.key === 'Enter' && e.target.value.trim()) {
              localStorage.setItem('codeclan_leetcode_id', e.target.value.trim());
              setLoading(true);
              fetchUser(e.target.value.trim());
            }
          }}
        />
        <button className="btn-primary" style={{ width: '100%', padding: '0.75rem' }}
          onClick={() => {
            const val = document.getElementById('lc-username-input').value.trim();
            if (val) { localStorage.setItem('codeclan_leetcode_id', val); setLoading(true); fetchUser(val); }
          }}>
          Link Profile
        </button>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Or go to <Link to="/add-user" style={{ color: 'var(--primary)' }}>Add User</Link> to add friends to the leaderboard.
      </p>
    </div>
  );

  const totalSolved = user.totalSolved || 0;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--gold))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.5rem', fontWeight: 'bold', color: '#fff', flexShrink: 0,
          }}>
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem', margin: 0 }}>{user.username}</h1>
            <a href={`https://leetcode.com/${user.username}`} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}>
              leetcode.com/{user.username} ↗
            </a>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button onClick={handleRefresh} disabled={refreshing} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
            background: 'rgba(10,132,255,0.1)', border: '1px solid rgba(10,132,255,0.3)',
            color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600,
            opacity: refreshing ? 0.6 : 1, transition: 'all 0.2s',
          }}>
            <RefreshCw size={14} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            {refreshing ? 'Refreshing...' : 'Refresh Stats'}
          </button>
          <Link to={`/progress/${user.username}`} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '0.5rem 1rem', borderRadius: '8px',
            background: 'rgba(255,161,22,0.1)', border: '1px solid rgba(255,161,22,0.3)',
            color: 'var(--gold)', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none',
          }}>
            <TrendingUp size={14} /> View Progress
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="glass glass-card" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <Trophy size={22} color="var(--gold)" style={{ marginBottom: '0.5rem' }} />
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--gold)' }}>{user.score}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Score</div>
        </div>
        <div className="glass glass-card" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <Code2 size={22} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary)' }}>{totalSolved}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Problems Solved</div>
        </div>
        <div className="glass glass-card" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <Flame size={22} color="var(--hard)" style={{ marginBottom: '0.5rem' }} />
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--hard)' }}>{user.streak ?? 0}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Day Streak 🔥</div>
        </div>
      </div>

      {/* Difficulty Breakdown */}
      <div className="glass glass-card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '1.25rem', fontWeight: 600 }}>Problems by Difficulty</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <StatPill label="Easy"   value={user.easySolved   ?? 0} color="0, 184, 163" />
          <StatPill label="Medium" value={user.mediumSolved ?? 0} color="255, 192, 30" />
          <StatPill label="Hard"   value={user.hardSolved   ?? 0} color="255, 55, 95" />
        </div>
        {totalSolved > 0 && (
          <div style={{ marginTop: '1.25rem' }}>
            <div style={{ height: '8px', borderRadius: '99px', background: 'var(--border)', overflow: 'hidden', display: 'flex' }}>
              <div style={{ width: `${((user.easySolved ?? 0) / totalSolved) * 100}%`, background: 'rgb(0,184,163)', transition: 'width 0.6s ease' }} />
              <div style={{ width: `${((user.mediumSolved ?? 0) / totalSolved) * 100}%`, background: 'rgb(255,192,30)', transition: 'width 0.6s ease' }} />
              <div style={{ width: `${((user.hardSolved ?? 0) / totalSolved) * 100}%`, background: 'rgb(255,55,95)', transition: 'width 0.6s ease' }} />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.6rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <span>🟢 Easy {Math.round(((user.easySolved ?? 0) / totalSolved) * 100)}%</span>
              <span>🟡 Medium {Math.round(((user.mediumSolved ?? 0) / totalSolved) * 100)}%</span>
              <span>🔴 Hard {Math.round(((user.hardSolved ?? 0) / totalSolved) * 100)}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Submission Heatmap */}
      {calendarLoading ? (
        <SkeletonCard height="140px" />
      ) : calendarData ? (
        <SubmissionHeatmap calendarData={calendarData} />
      ) : null}

      {/* Recent Submissions */}
      {user.recentSubmissions && user.recentSubmissions.length > 0 && (
        <div className="glass glass-card">
          <h2 style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '1.25rem', fontWeight: 600 }}>
            Recent Accepted Submissions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {user.recentSubmissions.slice(0, 8).map((sub, i) => (
              <a key={i}
                href={`https://leetcode.com/problems/${sub.titleSlug}`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.65rem 0.75rem', borderRadius: '8px',
                  background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)',
                  textDecoration: 'none', color: 'var(--text-color)', transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(10,132,255,0.07)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <ChevronRight size={14} color="var(--primary)" />
                  <span style={{ fontSize: '0.9rem' }}>{sub.title}</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {sub.timestamp ? new Date(parseInt(sub.timestamp) * 1000).toLocaleDateString() : ''}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Dashboard;
