import { useId } from 'react'

// Small trend line with a soft area fill. Paths carry data-draw / data-fill for useReveal.
export default function Spark({ data, color, width = 104, height = 40 }: { data: number[]; color: string; width?: number; height?: number }) {
  const id = useId()
  const min = Math.min(...data)
  const max = Math.max(...data)
  const x = (i: number) => (i / (data.length - 1)) * width
  const y = (v: number) => height - 4 - ((v - min) / (max - min || 1)) * (height - 8)
  // Smooth Catmull-Rom → cubic Bézier.
  let d = `M${x(0)},${y(data[0])}`
  for (let i = 0; i < data.length - 1; i++) {
    const p0 = [x(Math.max(i - 1, 0)), y(data[Math.max(i - 1, 0)])]
    const p1 = [x(i), y(data[i])]
    const p2 = [x(i + 1), y(data[i + 1])]
    const p3 = [x(Math.min(i + 2, data.length - 1)), y(data[Math.min(i + 2, data.length - 1)])]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  const area = `${d} L${width},${height} L0,${height} Z`
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path data-fill d={area} fill={`url(#${id})`} />
      <path data-draw d={d} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
