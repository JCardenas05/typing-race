import { useEffect, useState } from 'react'
import { findCharacter, trackColors } from '../constants'
import Character from './Character'
import Icon from './Icon'

const COMPACT_FROM = 7      // a partir de aquí los carriles se encogen para que quepa un salón entero
const ENTER_WIDTH  = 1.9    // ancho de la meta, en teclas normales (coincide con .lane-key-enter)

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const list = matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

function Lane({ player, place, isMe, keyCount }) {
  const step   = Math.floor((player.progress / 100) * (keyCount - 1) + 1e-6)
  const units  = keyCount - 1 + ENTER_WIDTH
  const center = step === keyCount - 1 ? keyCount - 1 + ENTER_WIDTH / 2 : step + 0.5

  return (
    <div className={isMe ? 'lane lane-me' : 'lane'}>
      <div className="lane-who">
        <span className="lane-name">{player.name}</span>
        {isMe && <span className="lane-tag">Tú</span>}
        <small>{player.wpm} PPM</small>
      </div>
      <div
        className="lane-track" style={trackColors(findCharacter(player.character))}
        role="progressbar" aria-label={player.name} aria-valuenow={Math.round(player.progress)}
      >
        <div className="lane-keys">
          {Array.from({ length: keyCount - 1 }, (_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}
          <i className="lane-key-enter"><Icon name="enter" size={17} /></i>
          <div className="racer" style={{ left: `${(center / units) * 100}%` }}>
            {/* la key reinicia el salto en cada tecla */}
            <Character key={step} id={player.character} className={player.finished ? 'racer-won' : 'racer-hop'} />
          </div>
        </div>
      </div>
      <div className={place === 1 ? 'place place-1' : 'place'}>{place}.º</div>
    </div>
  )
}

export default function RaceTrack({ players, myId }) {
  const narrow   = useMediaQuery('(max-width: 640px)')
  if (!players?.length) return null

  const compact  = players.length >= COMPACT_FROM
  const keyCount = narrow || compact ? 13 : 24

  // Los carriles no cambian de sitio al adelantar: solo cambia el número de la derecha
  const ranking = [...players].sort((a, b) =>
    (a.position ?? 999) - (b.position ?? 999) || b.progress - a.progress)
  const lanes = [...players].sort((a, b) => (b.id === myId) - (a.id === myId))

  return (
    <div className={`case lanes ${compact ? 'lanes-compact' : ''}`}>
      {lanes.map(p => (
        <Lane key={p.id} player={p} place={ranking.indexOf(p) + 1} isMe={p.id === myId} keyCount={keyCount} />
      ))}
    </div>
  )
}
