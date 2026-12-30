import { useState, useEffect } from 'react'
import socket from './socket'
import { seedClock, syncClock } from './clock'
import Home from './components/Home'
import CreateRoom from './components/CreateRoom'
import JoinRoom from './components/JoinRoom'
import Lobby from './components/Lobby'
import Race from './components/Race'
import Results from './components/Results'
import Icon from './components/Icon'

export default function App() {
  const [view, setView]           = useState('home')
  const [role, setRole]           = useState(null)
  const [roomCode, setRoomCode]   = useState(null)
  const [roomText, setRoomText]   = useState('')
  const [room, setRoom]           = useState(null)
  const [raceStart, setRaceStart] = useState(null)
  const [results, setResults]     = useState(null)
  const [error, setError]         = useState(null)

  // ── Socket events ────────────────────────────────────────────────
  useEffect(() => {
    socket.on('room-update', (data) => {
      setRoom(data)
      // Revancha: el host reinició la sala, los invitados vuelven a ella sin escribir el código otra vez
      if (data.state === 'waiting' && role === 'guest') {
        setResults(null)
        setRaceStart(null)
        setView('lobby-guest')
      }
    })

    socket.on('race-countdown', ({ startTime, serverTime }) => {
      seedClock(serverTime)
      setRaceStart(startTime)
      setView(role === 'host' ? 'race-host' : 'race-guest')
    })

    socket.on('race-finished', ({ players }) => {
      setResults(players)
      setView('results')
    })

    socket.on('room-closed', ({ message }) => {
      setError(message)
      resetState()
    })

    return () => {
      socket.off('room-update')
      socket.off('race-countdown')
      socket.off('race-finished')
      socket.off('room-closed')
    }
  }, [role])

  function resetState() {
    setView('home')
    setRole(null)
    setRoomCode(null)
    setRoomText('')
    setRoom(null)
    setRaceStart(null)
    setResults(null)
  }

  function handleLeave() {
    socket.emit('leave-room')
    resetState()
  }

  function handleHostCreate({ text, code }) {
    syncClock()
    setRole('host')
    setRoomCode(code)
    setRoomText(text)
    setView('lobby-host')
  }

  function handleGuestJoin({ text, code }) {
    syncClock()
    setRole('guest')
    setRoomCode(code)
    setRoomText(text)
    setView('lobby-guest')
  }

  function handleStartRace()  { socket.emit('start-race') }
  function handleEndRace()    { socket.emit('end-race') }

  function handlePlayAgain() {
    if (role === 'host') {
      socket.emit('reset-room')
      setResults(null)
      setRaceStart(null)
      setView('lobby-host')
    } else {
      handleLeave()
    }
  }

  return (
    <>
      {error && (
        <div className="toast" role="alert">
          <span>{error}</span>
          <button onClick={() => setError(null)} aria-label="Cerrar aviso"><Icon name="close" size={18} /></button>
        </div>
      )}

      {view === 'home' && (
        <Home onHost={() => setView('create-room')} onGuest={() => setView('join-room')} />
      )}
      {view === 'create-room' && (
        <CreateRoom onBack={() => setView('home')} onCreated={handleHostCreate} />
      )}
      {view === 'join-room' && (
        <JoinRoom onBack={() => setView('home')} onJoined={handleGuestJoin} />
      )}
      {(view === 'lobby-host' || view === 'lobby-guest') && (
        <Lobby
          role={role} roomCode={roomCode} roomText={roomText}
          room={room} onStart={handleStartRace} onBack={handleLeave}
        />
      )}
      {(view === 'race-host' || view === 'race-guest') && (
        <Race
          role={role} room={room} roomText={roomText}
          raceStart={raceStart} onEnd={handleEndRace}
        />
      )}
      {view === 'results' && (
        <Results players={results} role={role} onPlayAgain={handlePlayAgain} />
      )}
    </>
  )
}
