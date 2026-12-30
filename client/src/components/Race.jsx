import { useState, useEffect, useRef } from 'react'
import socket from '../socket'
import { serverNow } from '../clock'
import RaceTrack from './RaceTrack'
import TypingArea from './TypingArea'

export default function Race({ role, room, roomText, raceStart, onEnd }) {
  const [countdown, setCountdown]   = useState(null)
  const [raceActive, setRaceActive] = useState(false)
  const [stats, setStats]           = useState({ progress: 0, wpm: 0 })
  const timerRef     = useRef(null)
  const sentProgress = useRef({ progress: -1, wpm: 0 })
  const players = room?.players ?? []

  useEffect(() => {
    if (!raceStart) return
    function tick() {
      const msLeft = raceStart - serverNow()
      if (msLeft > 0) {
        setCountdown(Math.ceil(msLeft / 1000))
        // Despierta justo en el próximo cambio de número, no cada 200 ms: así todos salen a la vez
        timerRef.current = setTimeout(tick, (msLeft % 1000) || 1000)
      } else {
        setCountdown('¡Ya!')
        setRaceActive(true)
        timerRef.current = setTimeout(() => setCountdown(null), 700)
      }
    }
    tick()
    return () => clearTimeout(timerRef.current)
  }, [raceStart])

  function handleProgress(progress, wpm) {
    if (!raceActive) return
    if (progress === sentProgress.current.progress && wpm === sentProgress.current.wpm) return
    sentProgress.current = { progress, wpm }
    socket.emit('typing-progress', { progress, wpm })
  }

  const isHost     = role === 'host'
  const isFinished = room?.state === 'finished'
  const iAmDone    = stats.progress >= 100

  return (
    <main className={isHost ? 'screen screen-wide race' : 'screen race'}>
      <header className="race-head">
        <h2>{iAmDone ? '¡Llegaste!' : 'Carrera en curso'}</h2>
        {isHost ? (
          !isFinished && <button className="key key-small" onClick={onEnd}>Terminar carrera</button>
        ) : (
          <dl className="stats">
            <div><dd>{stats.wpm}</dd><dt>PPM</dt></div>
            <div><dd>{Math.round(stats.progress)}%</dd><dt>avance</dt></div>
          </dl>
        )}
      </header>

      {!isHost && (
        <TypingArea
          text={roomText}
          onProgress={handleProgress}
          onStats={setStats}
          startTime={raceStart}
          disabled={!raceActive || isFinished}
        />
      )}

      <RaceTrack players={players} myId={isHost ? null : socket.id} />

      {countdown !== null && (
        <div className={raceActive ? 'countdown countdown-go' : 'countdown'} role="status">
          {typeof countdown === 'number' && countdown > 3
            ? <p>Prepara los dedos</p>
            : <span key={countdown} className="countdown-key">{countdown}</span>}
        </div>
      )}
    </main>
  )
}
