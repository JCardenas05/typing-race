import { findCharacter } from '../constants'

export default function Character({ id, className, style }) {
  const c = findCharacter(id)
  return (
    <svg
      viewBox="-6 -28 112 134"
      role="img"
      aria-label={c.label}
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: c.draw(c.color, c.shade) }}
    />
  )
}
