const StatsCard = ({ title, value, icon, color }) => {
  return (
    <div className="glass glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 500 }}>{title}</p>
        <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-color)' }}>{value}</h3>
      </div>
      <div style={{ padding: '1rem', background: `rgba(${color}, 0.1)`, borderRadius: '12px' }}>
        {icon}
      </div>
    </div>
  );
};
export default StatsCard;
