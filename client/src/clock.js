import socket from './socket'

// Reloj compartido con el servidor. La hora de cada equipo puede estar adelantada o atrasada
// varios segundos, así que nunca se compara Date.now() con una hora que mandó el servidor.
// Se usa performance.now() porque no salta si el sistema corrige su hora a mitad de la carrera.
const SAMPLES = 7

let offset = null
let bestRtt = Infinity

export function serverNow() {
  return offset === null ? Date.now() : performance.now() + offset
}

function takeSample() {
  return new Promise((resolve) => {
    const sent = performance.now()
    socket.timeout(2000).emit('sync-time', (err, serverTime) => {
      if (!err) {
        const received = performance.now()
        const rtt = received - sent
        // La muestra con el viaje más corto es la que menos error tiene
        if (rtt < bestRtt) {
          bestRtt = rtt
          offset = serverTime - (sent + received) / 2
        }
      }
      resolve()
    })
  })
}

export async function syncClock() {
  bestRtt = Infinity
  for (let i = 0; i < SAMPLES; i++) await takeSample()
}

// Respaldo si la carrera empieza antes de la primera medición: solo falla por lo que tardó el mensaje
export function seedClock(serverTime) {
  if (offset === null) offset = serverTime - performance.now()
}

socket.on('connect', syncClock)
