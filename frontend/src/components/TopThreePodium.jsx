const PodiumItem = ({ user, rank }) => {
  if (!user) return null;
  const height = rank === 1 ? '160px' : rank === 2 ? '130px' : '100px';
  const color = rank === 1 ? 'var(--gold)' : rank === 2 ? 'var(--silver)' : 'var(--bronze)';
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '30%' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontWeight: 'bold', fontSize: rank === 1 ? '1.2rem' : '1rem' }}>{user.username}</p>
        <p style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{user.score} pts</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{Math.floor(user.totalSolved)} Qs</p>
      </div>
      <div className="glass" style={{ 
        width: '100%', 
        height, 
        borderTop: `4px solid ${color}`,
        display: 'flex',
        justifyContent: 'center',
        paddingTop: '1rem',
        background: 'var(--bg-color-light)'
      }}>
        <h2 style={{ color, fontSize: '2rem' }}>#{rank}</h2>
      </div>
    </div>
  );
};

const TopThreePodium = ({ users }) => {
  if (!users || users.length === 0) return null;
  
  const top1 = users[0];
  const top2 = users.length > 1 ? users[1] : null;
  const top3 = users.length > 2 ? users[2] : null;

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '1rem', margin: '3rem 0' }}>
      {top2 && <PodiumItem user={top2} rank={2} />}
      {top1 && <PodiumItem user={top1} rank={1} />}
      {top3 && <PodiumItem user={top3} rank={3} />}
    </div>
  );
};

export default TopThreePodium;
