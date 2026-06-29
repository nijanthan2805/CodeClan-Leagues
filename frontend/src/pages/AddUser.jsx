import { useState } from 'react';
import { addUser } from '../services/api';
import { showToast } from '../components/Toast';

const AddUser = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    try {
      await addUser(username.trim());
      showToast(`✅ ${username} added to the dashboard!`, 'success');
      setUsername('');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to add user. They might not exist on LeetCode.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>Add LeetCoder</h1>

      <div className="glass glass-card">
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Enter a LeetCode username to add them to the dashboard and start tracking their competitive progress.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>LeetCode Username</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., neal_wu"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading || !username.trim()}>
            {loading ? 'Adding... (fetching from LeetCode)' : 'Add to Dashboard'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(10, 132, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(10, 132, 255, 0.15)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          💡 The first fetch takes 3–6 seconds as we pull live data from LeetCode's API.
        </div>
      </div>
    </div>
  );
};

export default AddUser;
