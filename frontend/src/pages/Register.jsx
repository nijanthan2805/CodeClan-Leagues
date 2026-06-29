import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trophy, Code2 } from 'lucide-react';
import { registerUser, addUser } from '../services/api';
import { showToast } from '../components/Toast';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [leetcodeUsername, setLeetcodeUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await registerUser(username, email, password, leetcodeUsername || null);
      localStorage.setItem('codeclan_token', res.data.token);
      localStorage.setItem('codeclan_username', res.data.username);

      // Auto-add the user to the LeetCode tracker
      localStorage.setItem('codeclan_leetcode_id', leetcodeUsername.trim());
      try {
        await addUser(leetcodeUsername.trim());
      } catch {
        // Already exists or invalid — not fatal, dashboard will handle it
      }

      showToast(`Account created! Welcome, ${res.data.username} 🎉`, 'success');
      navigate('/');
    } catch (err) {
      showToast(err.response?.data?.error || 'Registration failed. Try a different email or username.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = { display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-muted)' };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-color)',
    }}>
      <div className="glass" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem', borderRadius: '16px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Trophy size={40} color="var(--gold)" style={{ marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Join CodeClan</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Create your free account</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={labelStyle}>Username</label>
            <input type="text" className="input-field" placeholder="your_name"
              value={username} onChange={e => setUsername(e.target.value)} required disabled={loading} />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" className="input-field" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required disabled={loading} />
          </div>
          <div>
            <label style={labelStyle}>Password</label>
            <input type="password" className="input-field" placeholder="Min. 6 characters"
              value={password} onChange={e => setPassword(e.target.value)} required disabled={loading} />
          </div>

          {/* LeetCode username field */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Code2 size={14} /> LeetCode Username
            </label>
            <input type="text" className="input-field" placeholder="e.g. neal_wu"
              value={leetcodeUsername} onChange={e => setLeetcodeUsername(e.target.value)}
              required disabled={loading} />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Your LeetCode profile username — used to track your stats on the dashboard.
            </p>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}
            style={{ marginTop: '0.5rem', padding: '0.75rem', fontSize: '1rem' }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
