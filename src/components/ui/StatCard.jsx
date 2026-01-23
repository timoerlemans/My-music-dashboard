/**
 * Reusable stat card component
 */
export default function StatCard({ label, value, icon, color }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
      padding: '24px', border: '1px solid rgba(255,255,255,0.08)',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{icon}</div>
      <div style={{ color: color, fontSize: '2rem', fontWeight: '700' }}>{value}</div>
      <div style={{ color: '#888', fontSize: '0.9rem' }}>{label}</div>
    </div>
  );
}
