import { useState, useEffect, useRef } from 'react'
import socket from '../socket'
import { serverNow } from '../clock'
import RaceTrack from './RaceTrack'
import TypingArea from './TypingArea'

const COUNTDOWN_CONFIG = {
  3:    { bg: 'rgba(239,68,68,0.88)',  color: '#ffffff', shadow: 'rgba(239,68,68,0.9)',  ring: '#ef4444' },
  2:    { bg: 'rgba(245,158,11,0.88)', color: '#ffffff', shadow: 'rgba(245,158,11,0.9)', ring: '#f59e0b' },
  1:    { bg: 'rgba(34,197,94,0.88)',  color: '#ffffff', shadow: 'rgba(34,197,94,0.9)',  ring: '#22c55e' },
  'GO!':{ bg: 'rgba(6,182,212,0.88)', color: '#ffffff', shadow: 'rgba(6,182,212,0.9)',  ring: '#06b6d4' },
}

export default function Race({ role, room, roomText, raceStart, onEnd }) {
  const [countdown, setCountdown]   = useState(null)
  const [raceActive, setRaceActive] = useState(false)
  const timerRef    = useRef(null)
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
        setCountdown('GO!')
        setRaceActive(true)
        timerRef.current = setTimeout(() => setCountdown(null), 900)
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

  const isFinished = room?.state === 'finished'
  const cfg = COUNTDOWN_CONFIG[countdown] ?? {}

  return (
    <div className="min-h-screen flex flex-col px-4 py-6 max-w-4xl mx-auto w-full relative">

      <div className="flex items-center justify-between mb-6">
        <h2 className="font-fun text-3xl text-slate-800 dark:text-white flex items-center gap-2">
          🏁 Carrera en curso
        </h2>
        {role === 'host' && !isFinished && (
          <button
            onClick={onEnd}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 dark:bg-red-600/80 dark:hover:bg-red-500 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-red-200/50 dark:shadow-none"
          >
            Terminar carrera
          </button>
        )}
        {role === 'guest' && (
          <div className={`text-sm font-bold px-4 py-2 rounded-xl border ${
            raceActive
              ? 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30 animate-pulse'
              : 'text-slate-500 bg-slate-50 border-slate-200 dark:text-slate-400 dark:bg-white/5 dark:border-white/10'
          }`}>
            {raceActive ? '⌨️ ¡Escribe ya!' : '⏳ Espera...'}
          </div>
        )}
      </div>

      {role === 'guest' && (
        <div className="card-glass p-5 mb-5">
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>⌨️</span> Escribe el texto
          </h3>
          <TypingArea
            text={roomText}
            onProgress={handleProgress}
            startTime={raceStart}
            disabled={!raceActive || isFinished}
          />
          {!raceActive && !isFinished && (
            <p className="text-center text-slate-400 text-sm mt-3 animate-pulse">¡Prepárate para escribir!</p>
          )}
        </div>
      )}

      {role === 'host' && (
        <div className="card-glass p-4 mb-5 text-center text-slate-500 dark:text-slate-400 text-sm">
          👀 Estás viendo la carrera como espectador · {players.length} participantes
        </div>
      )}

      <div className="card-glass p-5">
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
          <span>🛣️</span> Pista de carrera
        </h3>
        <RaceTrack players={players} />
      </div>

      {countdown !== null && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{
            background: cfg.bg ?? 'rgba(15,23,42,0.92)',
            backdropFilter: 'blur(4px)',
          }}
        >
          {(countdown === 'GO!' || (typeof countdown === 'number' && countdown <= 3)) ? (
            <>
              <div
                className="absolute rounded-full animate-ping opacity-40"
                style={{ width: '300px', height: '300px', border: `4px solid ${cfg.ring}` }}
              />
              <div
                key={countdown}
                className="countdown-number font-fun leading-none select-none"
                style={{
                  fontSize: 'clamp(8rem, 20vw, 14rem)',
                  color: cfg.color,
                  textShadow: `0 0 60px ${cfg.shadow}, 0 0 120px ${cfg.shadow}`,
                }}
              >
                {countdown}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="text-6xl animate-bounce">🏁</div>
              <p className="font-fun text-white text-3xl">¡Prepárate!</p>
              <p className="text-white/60 text-lg">La carrera está por comenzar…</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
