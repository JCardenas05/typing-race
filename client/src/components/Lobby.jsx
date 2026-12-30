import Character from './Character'
import Icon from './Icon'

export default function Lobby({ role, roomCode, roomText, room, onStart, onBack }) {
  const players  = room?.players ?? []
  const canStart = players.length >= 1
  const isHost   = role === 'host'

  return (
    <main className="screen">
      <button className="back" onClick={onBack}><Icon name="back" /> Salir</button>

      <div className="room-code">
        <p>{isHost ? 'Comparte este código' : 'Estás en la sala'}</p>
        <div className="code-keys" role="img" aria-label={`Código de la sala: ${roomCode?.split('').join(' ')}`}>
          {roomCode?.split('').map((letter, i) => <span key={i} className="code-key filled">{letter}</span>)}
        </div>
      </div>

      <div className="case">
        <p className="label">{players.length === 1 ? '1 participante' : `${players.length} participantes`}</p>
        {players.length === 0 ? (
          <p className="empty">Aún no entra nadie. Cuando alguien use el código, aparecerá aquí.</p>
        ) : (
          <ul className="players">
            {players.map(p => (
              <li key={p.id}>
                <Character id={p.character} />
                <span>{p.name}</span>
              </li>
            ))}
          </ul>
        )}

        {isHost ? (
          <>
            <p className="label">Texto de la carrera · {roomText.length} caracteres</p>
            <p className="text-preview">{roomText}</p>
            <button className="key key-enter key-wide" onClick={onStart} disabled={!canStart}>
              {canStart ? 'Dar la salida' : 'Esperando participantes'}
            </button>
          </>
        ) : (
          <p className="waiting"><Icon name="lock" /> El texto aparece cuando el anfitrión dé la salida.</p>
        )}
      </div>
    </main>
  )
}
