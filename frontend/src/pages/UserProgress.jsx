import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUserHistory } from '../services/api';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from 'recharts';

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const UserProgress = () => {
  const { username } = useParams();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getUserHistory(username)
      .then(res => {
        setHistory(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load history.');
        setLoading(false);
      });
  }, [username]);

  if (loading) return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading progress...</div>;
  if (error) return <div style={{ padding: '2rem', color: 'var(--hard)' }}>{error}</div>;

  const chartData = history.map(s => ({
    date: formatDate(s.snapshotDate),
    score: s.score,
    mediumPoints: s.mediumSolved * 3,
    hardPoints: s.hardSolved * 5,
    easy: s.easySolved,
    medium: s.mediumSolved,
    hard: s.hardSolved,
  }));

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/leaderboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.875rem' }}>
          ← Back to Leaderboard
        </Link>
      </div>

      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
        📈 {username}'s Progress
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>
        Weekly score history and difficulty breakdown
      </p>

      {chartData.length < 2 ? (
        <div className="glass glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗓️</div>
          <h3 style={{ marginBottom: '0.5rem' }}>Not enough data yet</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Progress chart will appear after your first weekly snapshot.<br />
            Come back next Sunday!
          </p>
        </div>
      ) : (
        <>
          {/* Score Line Chart */}
          <div className="glass glass-card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-muted)' }}>Score Over Time</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-color-light)', border: '1px solid var(--border)', borderRadius: '8px' }}
                  labelStyle={{ color: 'var(--text-color)' }}
                />
                <Legend />
                <Line type="monotone" dataKey="score" stroke="#0a84ff" strokeWidth={2} dot={{ r: 4 }} name="Total Score" />
                <Line type="monotone" dataKey="mediumPoints" stroke="#ffc01e" strokeWidth={2} dot={{ r: 4 }} name="Medium pts" />
                <Line type="monotone" dataKey="hardPoints" stroke="#ff375f" strokeWidth={2} dot={{ r: 4 }} name="Hard pts" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Difficulty Bar Chart */}
          <div className="glass glass-card" style={{ padding: '1.5rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-muted)' }}>Problems Solved by Difficulty</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-color-light)', border: '1px solid var(--border)', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="easy" stackId="a" fill="#00b8a3" name="Easy" />
                <Bar dataKey="medium" stackId="a" fill="#ffc01e" name="Medium" />
                <Bar dataKey="hard" stackId="a" fill="#ff375f" name="Hard" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
};

export default UserProgress;
