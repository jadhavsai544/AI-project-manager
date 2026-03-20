import { getRiskConfig } from '../utils/helpers';

export default function RiskBadge({ score = 0, showBar = false }) {
  const { color, label, bg } = getRiskConfig(score);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
        background: bg,
        color,
      }}>
        {score >= 60 ? '🔴' : score >= 30 ? '🟡' : '🟢'} {label} {score > 0 ? `(${score})` : ''}
      </span>
      {showBar && (
        <div className="risk-bar">
          <div style={{
            width: `${score}%`,
            height: '100%',
            background: color,
            borderRadius: 2,
            transition: 'width 0.6s ease'
          }} />
        </div>
      )}
    </div>
  );
}
