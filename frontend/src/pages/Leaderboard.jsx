import { useEffect, useState } from 'react';
import UserListItem from '../components/UserListItem';
import { SkeletonList } from '../components/SkeletonCard';
import { getLeaderboard, refreshUser, removeUser } from '../services/api';
import { showToast } from '../components/Toast';
import { Search, SlidersHorizontal } from 'lucide-react';

const Leaderboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [localRefresh, setLocalRefresh] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('score');

  const fetchUsers = () => {
    setLoading(true);
    getLeaderboard().then(res => {
      setUsers(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRefresh = (username) => {
    setLocalRefresh(username);
    refreshUser(username)
      .then(() => {
        fetchUsers();
        showToast(`${username} refreshed!`, 'success');
      })
      .catch(err => {
        showToast(err.response?.data?.error || 'Error refreshing user.', 'error');
      })
      .finally(() => setLocalRefresh(null));
  };

  const handleRemove = (username) => {
    if (window.confirm(`Are you sure you want to remove ${username} from the dashboard?`)) {
      removeUser(username)
        .then(() => {
          fetchUsers();
          showToast(`${username} removed.`, 'success');
        })
        .catch(err => {
          showToast(err.response?.data?.error || 'Error removing user.', 'error');
        });
    }
  };

  const filteredAndSortedUsers = users
    .filter(u => u.username.toLowerCase().includes(searchQuery.toLowerCase()))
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
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Header and filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: '2rem', margin: 0 }}>Global Leaderboard</h1>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', minWidth: '180px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search user..."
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

      {loading ? (
        <SkeletonList count={5} />
      ) : filteredAndSortedUsers.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', background: 'var(--glass-bg)', padding: '3rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
          <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-color)' }}>
            {searchQuery ? 'No matching users found' : 'No users yet'}
          </h3>
          <p>{searchQuery ? 'Try a different search term.' : 'Add your first LeetCode user to get started.'}</p>
        </div>
      ) : (
        <div>
          {filteredAndSortedUsers.map((user) => {
            // Find global rank in the unsorted/unfiltered list (ranked by score DESC)
            const globalRank = users.findIndex(u => u.id === user.id) + 1;
            return (
              <div key={user.id} style={{ opacity: localRefresh === user.username ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                <UserListItem user={user} rank={globalRank} onRefresh={handleRefresh} onRemove={handleRemove} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
