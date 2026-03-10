const COLORS = [
  '#00f5ff', '#ff0090', '#7b2fff', '#ffd700',
  '#00ff9f', '#ff6644', '#4499ff', '#ff44aa',
  '#88dd00', '#ff9900', '#aa44ff', '#00ddaa',
]

export { COLORS }

export default function PieChart({ data, size = 200 }) {
  if (!data || data.length === 0) {
    return (
      <div style={{
        width: size, height: size,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)',
        border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)',
      }}>
        No data
      </div>
    )
  }

  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return null

  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 8

  let angle = -Math.PI / 2
  const slices = data.map((d, i) => {
    const sweep = (d.value / total) * 2 * Math.PI
    const x1 = cx + r * Math.cos(angle)
    const y1 = cy + r * Math.sin(angle)
    angle += sweep
    const x2 = cx + r * Math.cos(angle)
    const y2 = cy + r * Math.sin(angle)
    const largeArc = sweep > Math.PI ? 1 : 0
    return {
      ...d,
      color: d.color || COLORS[i % COLORS.length],
      path: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
      pct: Math.round((d.value / total) * 100),
    }
  })

  return (
    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0 }}>
        {slices.map((s, i) => (
          <path
            key={i}
            d={s.path}
            fill={s.color}
            stroke="var(--bg-primary)"
            strokeWidth="2"
          />
        ))}
      </svg>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {slices.map((s, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{
              width: 10, height: 10, borderRadius: '2px',
              background: s.color, flexShrink: 0,
            }} />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{s.label}</span>
            <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', marginLeft: 'auto', paddingLeft: '0.75rem' }}>
              {s.value} ({s.pct}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
