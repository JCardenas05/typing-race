import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { serverNow } from '../clock'
import Icon from './Icon'

const SEND_EVERY_MS = 150
const LONG_WORD = 18

// Divide el texto en palabras (con su espacio final) para que nunca se partan entre dos líneas
function splitWords(text) {
  let start = 0
  return (text.match(/[^ ]+ ?| /g) ?? []).map((word) => {
    const item = { word, start }
    start += word.length
    return item
  })
}

export default function TypingArea({ text, onProgress, onStats, startTime, disabled }) {
  const [typed, setTyped]        = useState('')
  const [capsLock, setCapsLock]  = useState(false)
  const [shake, setShake]        = useState(false)
  const [focused, setFocused]    = useState(false)
  const textareaRef              = useRef(null)
  const progressSentAt           = useRef(0)
  const pendingSend              = useRef(null)
  const lastReported             = useRef({ progress: -1, wpm: 0 })
  const composingRef             = useRef(false)

  useEffect(() => {
    if (!disabled) textareaRef.current?.focus()
  }, [disabled])

  useEffect(() => () => clearTimeout(pendingSend.current), [])

  const computeStats = useCallback((value) => {
    let correct = 0
    for (let i = 0; i < value.length; i++) {
      if (value[i] === text[i]) correct++
      else break
    }
    const progress = (correct / text.length) * 100
    const elapsed  = startTime ? (serverNow() - startTime) / 60000 : 0
    const wpm      = elapsed > 0.01 ? Math.round((correct / 5) / elapsed) : 0
    return { progress, wpm, correct }
  }, [text, startTime])

  function handleKeyDown(e) {
    if (e.getModifierState) setCapsLock(e.getModifierState('CapsLock'))
  }

  function triggerShake() {
    setShake(false)
    requestAnimationFrame(() => setShake(true))
    setTimeout(() => setShake(false), 400)
  }

  function handleChange(e) {
    if (disabled) return
    const value = e.target.value
    if (value.length > text.length) return
    if (!composingRef.current && value.length > typed.length && value[value.length - 1] !== text[value.length - 1]) {
      triggerShake()
      return
    }
    setTyped(value)

    // Se envía como mucho cada 150 ms, pero el último estado siempre sale: si no,
    // quien termina rápido se queda en 95 % para el servidor y nunca gana.
    clearTimeout(pendingSend.current)
    const wait = SEND_EVERY_MS - (performance.now() - progressSentAt.current)
    if (wait <= 0 || value === text) report(value)
    else pendingSend.current = setTimeout(() => report(value), wait)
  }

  function report(value) {
    progressSentAt.current = performance.now()
    const { progress, wpm } = computeStats(value)
    if (progress !== lastReported.current.progress || wpm !== lastReported.current.wpm) {
      lastReported.current = { progress, wpm }
      onStats({ progress, wpm })
      onProgress(progress, wpm)
    }
  }

  const words = useMemo(() => splitWords(text), [text])
  const { correct } = computeStats(typed)

  function charClass(i) {
    if (i < typed.length) return i < correct ? 'char-ok' : 'char-bad'
    return i === typed.length ? 'char-next' : undefined
  }

  return (
    <div className={shake ? 'typing typing-shake' : 'typing'}>
      <p className="typing-text" aria-hidden="true">
        {words.map(({ word, start }) => (
          <span key={start} className={word.length > LONG_WORD ? 'word word-long' : 'word'}>
            {[...word].map((char, j) => <span key={j} className={charClass(start + j)}>{char}</span>)}
          </span>
        ))}
      </p>

      {capsLock && <p className="typing-note"><Icon name="alert" size={17} /> Tienes las mayúsculas activadas</p>}
      {!disabled && !focused && correct < text.length && <p className="typing-note">Toca aquí para seguir escribiendo</p>}

      {/* Recibe el teclado; cubre el texto para que tocarlo abra el teclado en el celular */}
      <textarea
        ref={textareaRef}
        value={typed}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onCompositionStart={() => { composingRef.current = true }}
        onCompositionEnd={() => { composingRef.current = false }}
        disabled={disabled}
        aria-label={`Escribe: ${text}`}
        autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
      />
    </div>
  )
}
