import { useState } from 'react'
import socket from '../socket'
import { CHARACTERS, findCharacter, trackColors } from '../constants'
import Character from './Character'
import Icon from './Icon'

const CODE_LENGTH = 5

export default function JoinRoom({ onBack, onJoined }) {
  const [step, setStep]           = useState('code')
  const [code, setCode]           = useState('')
  const [name, setName]           = useState('')
  const [character, setCharacter] = useState(() => CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)].id)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  function handleCodeSubmit(e) {
    e.preventDefault()
    if (code.length < CODE_LENGTH) { setError(`El código tiene ${CODE_LENGTH} caracteres.`); return }
    setError('')
    setStep('profile')
  }

  function handleJoin(e) {
    e.preventDefault()
    if (!name.trim()) { setError('Escribe tu nombre.'); return }
    setLoading(true)
    setError('')
    socket.emit('join-room', { code, name: name.trim(), character }, ({ ok, text, error: err }) => {
      setLoading(false)
      if (ok) onJoined({ text, code })
      else setError(err || 'No se pudo entrar a la sala. Inténtalo de nuevo.')
    })
  }

  const errorLine = error && <p className="error" role="alert"><Icon name="alert" size={17} /> {error}</p>

  if (step === 'code') {
    return (
      <main className="screen screen-narrow">
        <button className="back" onClick={onBack}><Icon name="back" /> Volver</button>
        <h2>¿Cuál es el código?</h2>
        <form className="case" onSubmit={handleCodeSubmit}>
          <label htmlFor="room-code">Te lo da quien creó la sala</label>
          <div className="code-entry">
            {Array.from({ length: CODE_LENGTH }, (_, i) => (
              <span key={i} className={`code-key ${code[i] ? 'filled' : ''} ${i === code.length ? 'next' : ''}`} aria-hidden="true">
                {code[i] ?? ''}
              </span>
            ))}
            <input
              id="room-code"
              value={code}
              onChange={e => { setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH)); setError('') }}
              placeholder="ABCDE"
              autoFocus autoComplete="off" autoCorrect="off" autoCapitalize="characters" spellCheck={false}
            />
          </div>
          {errorLine}
          <button type="submit" className="key key-enter key-wide" disabled={code.length < CODE_LENGTH}>Continuar</button>
        </form>
      </main>
    )
  }

  return (
    <main className="screen">
      <button className="back" onClick={() => { setStep('code'); setError('') }}><Icon name="back" /> Volver</button>
      <h2>¿Quién corre?</h2>
      <form className="case" onSubmit={handleJoin}>
        <div className="profile">
          <div className="chosen">
            <Character id={character} />
            <b>{name.trim() || 'Tu nombre'}</b>
            <span>{findCharacter(character).label}</span>
          </div>
          <div>
            <label htmlFor="player-name">Tu nombre</label>
            <input
              id="player-name"
              className="field"
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              maxLength={20}
              placeholder="Ej.: María"
              autoFocus autoComplete="off"
            />
            <div className="picker" role="group" aria-label="Personaje">
              {CHARACTERS.map(c => (
                <button
                  key={c.id} type="button" data-id={c.id}
                  aria-pressed={character === c.id}
                  style={trackColors(c)}
                  onClick={() => setCharacter(c.id)}
                >
                  <Character id={c.id} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        {errorLine}
        <button type="submit" className="key key-enter key-wide" disabled={loading || !name.trim()}>
          {loading ? 'Entrando…' : 'Entrar a la sala'}
        </button>
      </form>
    </main>
  )
}
