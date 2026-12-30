import { useState } from 'react'
import socket from '../socket'
import Icon from './Icon'

const MIN_CHARS = 10
const MAX_CHARS = 500

const SAMPLE_TEXTS = [
  { label: 'Amanecer',    text: 'El sol salía despacio por el horizonte, pintando el cielo de colores cálidos mientras los pájaros comenzaban a cantar.' },
  { label: 'Tecnología',  text: 'La tecnología avanza cada día y aprender a escribir rápido es una habilidad muy importante para el futuro.' },
  { label: 'Don Quijote', text: 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo.' },
  { label: 'Código',      text: 'Los computadores procesan información a gran velocidad y los programadores escriben código para darles instrucciones.' },
]

// Los saltos de línea y espacios repetidos no se ven en la pista: se escriben como un solo espacio
const clean = (text) => text.trim().replace(/\s+/g, ' ')

export default function CreateRoom({ onBack, onCreated }) {
  const [text, setText]       = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const length = clean(text).length

  function handleCreate(e) {
    e.preventDefault()
    const raceText = clean(text)
    if (raceText.length < MIN_CHARS) { setError(`El texto debe tener al menos ${MIN_CHARS} caracteres.`); return }
    if (raceText.length > MAX_CHARS) { setError(`El texto no puede superar los ${MAX_CHARS} caracteres.`); return }
    setLoading(true)
    setError('')
    socket.emit('create-room', { text: raceText }, ({ ok, code, error: err }) => {
      setLoading(false)
      if (ok) onCreated({ text: raceText, code })
      else setError(err || 'No se pudo crear la sala. Inténtalo de nuevo.')
    })
  }

  return (
    <main className="screen screen-narrow">
      <button className="back" onClick={onBack}><Icon name="back" /> Volver</button>
      <h2>¿Qué van a escribir?</h2>

      <form className="case" onSubmit={handleCreate}>
        <label htmlFor="race-text">Texto de la carrera</label>
        <textarea
          id="race-text"
          className="field field-text"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Escribe o pega aquí el texto"
          rows={6}
        />
        <div className="field-foot">
          {error ? <p className="error" role="alert"><Icon name="alert" size={17} /> {error}</p> : <span />}
          <span className={length > MAX_CHARS ? 'count count-over' : 'count'}>{length} / {MAX_CHARS}</span>
        </div>

        <p className="label">O usa un ejemplo</p>
        <div className="samples">
          {SAMPLE_TEXTS.map(s => (
            <button key={s.label} type="button" className="key key-small" onClick={() => { setText(s.text); setError('') }}>
              {s.label}
            </button>
          ))}
        </div>

        <button type="submit" className="key key-enter key-wide" disabled={loading || length < MIN_CHARS}>
          {loading ? 'Creando sala…' : 'Crear sala'}
        </button>
      </form>
    </main>
  )
}
