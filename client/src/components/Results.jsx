import { useMemo } from 'react'
import { CHARACTERS, findCharacter, trackColors } from '../constants'
import Character from './Character'

const CONFETTI = 36

function rank(players) {
  return [...players].sort((a, b) => {
    if (a.finished && b.finished) return (a.position ?? 99) - (b.position ?? 99)
    if (a.finished !== b.finished) return a.finished ? -1 : 1
    return b.progress - a.progress
  })
}

const detail = (p) => p.finished ? `${p.wpm} PPM` : `${Math.round(p.progress)}% del texto`

export default function Results({ players, role, onPlayAgain }) {
  const confetti = useMemo(() => Array.from({ length: CONFETTI }, (_, i) => ({
    left:            `${Math.random() * 100}%`,
    animationDelay:  `${Math.random() * 1.6}s`,
    animationDuration: `${2.8 + Math.random() * 2}s`,
    '--turn':        `${Math.random() * 720 - 360}deg`,
    ...trackColors(CHARACTERS[i % CHARACTERS.length]),
  })), [])

  if (!players) return null
  const sorted = rank(players)
  const winner = sorted[0]
  const podium = sorted.slice(0, 3)

  return (
    <main className="screen results">
      {winner?.finished && (
        <div className="confetti" aria-hidden="true">{confetti.map((style, i) => <i key={i} style={style} />)}</div>
      )}

      <h2>{!winner ? 'Carrera terminada' : winner.finished ? `¡Gana ${winner.name}!` : 'Nadie llegó al Enter'}</h2>

      <ol className="podium">
        {podium.map((p, i) => (
          <li key={p.id} className={`step step-${i + 1}`} style={trackColors(findCharacter(p.character))}>
            <Character id={p.character} />
            <div className="step-key">
              <strong>{i + 1}</strong>
              <b>{p.name}</b>
              <span>{detail(p)}</span>
            </div>
          </li>
        ))}
      </ol>

      <div className="case">
        {sorted.length > 3 && (
          <ol className="rest" start={4}>
            {sorted.slice(3).map((p, i) => (
              <li key={p.id}>
                <span className="place">{i + 4}.º</span>
                <Character id={p.character} />
                <b>{p.name}</b>
                <span>{detail(p)}</span>
              </li>
            ))}
          </ol>
        )}
        {role === 'host' ? (
          <button className="key key-enter key-wide" onClick={onPlayAgain}>Correr otra vez</button>
        ) : (
          <>
            <p className="waiting">Si el anfitrión repite la carrera, volverás a la sala automáticamente.</p>
            <button className="key key-wide" onClick={onPlayAgain}>Salir al inicio</button>
          </>
        )}
      </div>
    </main>
  )
}
