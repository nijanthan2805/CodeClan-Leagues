const SkeletonCard = ({ height = '80px', style = {} }) => (
  <div
    className="skeleton"
    style={{
      height,
      borderRadius: '12px',
      marginBottom: '1rem',
      ...style,
    }}
  />
);

export const SkeletonList = ({ count = 4 }) => (
  <div>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} height="90px" style={{ opacity: 1 - i * 0.15 }} />
    ))}
  </div>
);

export const SkeletonStatRow = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
    {[1, 2, 3].map(i => (
      <SkeletonCard key={i} height="100px" style={{ marginBottom: 0 }} />
    ))}
  </div>
);

export default SkeletonCard;
