import Character from './Character'

const LINEUP = ['bunny', 'car', 'fox', 'penguin', 'rocket', 'dragon', 'horse', 'unicorn']

export default function Home({ onHost, onGuest }) {
  return (
    <main className="screen home">
      <h1>Carrera de<br />teclas</h1>
      <p className="home-lede">
        Escribe el texto antes que los demás. Cada letra correcta hunde una tecla y te acerca al Enter.
      </p>

      <div className="lineup" aria-hidden="true">
        {LINEUP.map((id, i) => <Character key={id} id={id} style={{ '--i': i }} />)}
      </div>

      <div className="case home-actions">
        <button className="key key-enter" onClick={onGuest}>
          Unirme a una carrera
          <small>Entra con el código de la sala</small>
        </button>
        <button className="key" onClick={onHost}>
          Crear sala
          <small>Elige el texto y da la salida</small>
        </button>
      </div>
    </main>
  )
}
