import { useState } from 'react'

export default function StarRating({ value = 0, onChange, max = 5 }) {
  const [hovered, setHovered] = useState(0)
  const interactive = !!onChange
  const display = interactive && hovered ? hovered : value

  return (
    <div className={`star-rating ${interactive ? 'interactive' : ''}`}>
      {Array.from({ length: max }, (_, i) => {
        const starValue = i + 1
        return (
          <span
            key={i}
            className={`star ${starValue <= display ? 'filled' : ''}`}
            onClick={interactive ? () => onChange(starValue) : undefined}
            onMouseEnter={interactive ? () => setHovered(starValue) : undefined}
            onMouseLeave={interactive ? () => setHovered(0) : undefined}
          >
            ★
          </span>
        )
      })}
    </div>
  )
}
