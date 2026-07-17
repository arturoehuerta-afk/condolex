import { createContext, useContext, useState, useCallback } from 'react'

const ChatContext = createContext()
export const useChat = () => useContext(ChatContext)

const ahora = () => new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })

const FORO_INIT = [
  { id: 1, tipo: 'otro', autor: 'Condómino #12', color: '#7B4FA6', texto: 'La calle interior de la zona poniente sigue completamente oscura de noche. Tres tropiezos en dos meses. ¿A alguien más le preocupa?', hora: '10:42', importa: 34, sello: true },
  { id: 2, tipo: 'otro', autor: 'Condómino #3', color: '#0B6E6E', texto: 'Propongo un área de reciclaje junto a los contenedores. Reduciría la cuota de recolección.', hora: '11:05', importa: 19, sello: true },
  { id: 3, tipo: 'sys', texto: 'El tema "Calle poniente oscura" superó el 20% de interés del padrón — escalado a Votaciones 🗳️', hora: '11:30' },
  { id: 4, tipo: 'otro', autor: 'Condómino #21', color: '#A65D2E', texto: 'El guardia de la puerta norte no está registrando a los proveedores. Vi entrar a dos personas sin identificarse ayer.', hora: '12:14', importa: 11, sello: true },
]

const VOTACION_INIT = {
  titulo: 'Luminarias zona poniente',
  cierre: 'viernes 24 mayo',
  participantes: 31, total: 44,
  opciones: [
    { id: 'A', label: 'A · LED solares en 5 puntos', desc: 'Sin costo eléctrico mensual · $18,000', pct: 52 },
    { id: 'B', label: 'B · Extensión red CFE', desc: 'Mayor consumo mensual · $9,500', pct: 31 },
    { id: 'C', label: 'C · Sensores de movimiento', desc: 'Activación bajo demanda · $7,200', pct: 17 },
  ],
}

const CUENTA_INIT = [
  { id: 1, tipo: 'otro', autor: 'Estado de Cuenta', color: 'var(--ambar)', texto: 'Hola 👋 Soy tu asistente de cuenta. Pregúntame lo que necesites o usa los botones de abajo.', hora: '8:00', sello: false },
  { id: 2, tipo: 'otro', autor: 'Estado de Cuenta', color: 'var(--ambar)', texto: '✓ Recibimos tu pago de mayo: $1,450. ¡Gracias! Tu cuenta está al corriente.', hora: '1 may', sello: true },
]

const ADMIN_INIT = [
  { id: 1, tipo: 'otro', autor: 'Administración', color: 'var(--verde)', texto: '📢 Aviso: corte de agua programado el jueves de 9:00 a 13:00 h por mantenimiento de cisterna.', hora: 'lun', sello: true },
  { id: 2, tipo: 'otro', autor: 'Administración', color: 'var(--verde)', texto: 'La reparación de la barda perimetral sur avanza al 60%. Reporte fotográfico en el expediente.', hora: 'mar', sello: true },
  { id: 3, tipo: 'sys', texto: 'Este es un canal informativo del Administrador. Para plantear temas usa el Foro Abierto 📢', hora: '' },
]

export function ChatProvider({ children }) {
  const [salaActiva, setSalaActiva] = useState(null)
  const [foro, setForo] = useState(FORO_INIT)
  const [misImporta, setMisImporta] = useState(new Set())
  const [votacion] = useState(VOTACION_INIT)
  const [miVotoProp, setMiVotoProp] = useState(null)
  const [asistenciaReg, setAsistenciaReg] = useState(false)
  const [quorumPct, setQuorumPct] = useState(66)
  const [miVotoFormal, setMiVotoFormal] = useState(null)
  const [quejaPaso, setQuejaPaso] = useState(0) // 0=inicio 1=cat 2=lugar 3=desc 4=evid 5=declaracion 6=folio
  const [queja, setQueja] = useState({ categoria: null, lugar: '', desc: '', evidencia: false })
  const [quejaMsgs, setQuejaMsgs] = useState([
    { id: 1, tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: 'Esta sala es privada — solo tú y el sistema. Tu identidad nunca se muestra al infractor. Escribe "queja" para iniciar una, o consulta el estado de las anteriores.', hora: '—', sello: false },
    { id: 2, tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: '✓✓ Tu queja QJ-2026-089 (ruido, Casa 8-A) generó un apercibimiento formal. Te aviso si hay reincidencia.', hora: 'ayer', sello: true },
  ])
  const [cuentaMsgs, setCuentaMsgs] = useState(CUENTA_INIT)
  const [adminMsgs] = useState(ADMIN_INIT)
  const [sosActivo, setSosActivo] = useState(false)
  const [sosMsgs, setSosMsgs] = useState([])
  const [rentaPaso, setRentaPaso] = useState(0) // 0=inicio 1=modalidad 2=ocupacion 3=cumplimiento 4=responsiva 5=listo
  const [renta, setRenta] = useState({ modalidad: null, huesped: '', desde: '', hasta: '', tel: '' })
  const [rentaMsgs, setRentaMsgs] = useState([
    { id: 1, tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--azul-m)', texto: 'Esta sala es privada — solo tú. Si rentas tu unidad (plataforma o largo plazo), aquí registras la ocupación, revisas tu cumplimiento y firmas tu responsiva como propietario.', hora: '—', sello: false },
  ])

  const enviarForo = useCallback((texto) => {
    setForo(prev => [...prev, { id: Date.now(), tipo: 'mio', texto, hora: ahora(), sello: true, importa: 0 }])
  }, [])

  const toggleImporta = useCallback((msgId) => {
    setMisImporta(prev => { const n = new Set(prev); n.has(msgId) ? n.delete(msgId) : n.add(msgId); return n })
    setForo(prev => prev.map(m => m.id === msgId ? { ...m, importa: misImporta.has(msgId) ? m.importa - 1 : m.importa + 1 } : m))
  }, [misImporta])

  const registrarAsistencia = useCallback(() => {
    setAsistenciaReg(true)
    setQuorumPct(p => Math.min(p + 2.3, 100))
  }, [])

  const avanzarQueja = useCallback((paso, datos, mensajesNuevos) => {
    setQuejaPaso(paso)
    if (datos) setQueja(prev => ({ ...prev, ...datos }))
    if (mensajesNuevos) setQuejaMsgs(prev => [...prev, ...mensajesNuevos.map((m, i) => ({ ...m, id: Date.now() + i }))])
  }, [])

  const enviarCuenta = useCallback((pregunta) => {
    const respuestas = {
      saldo: 'Tu cuota de mayo está pagada ✓. Próximo cargo: $1,450 el 1 de junio. Adeudo actual: $0.',
      historial: 'Historial 2026: Ene ✓ · Feb ✓ · Mar ✓ · Abr ✓ · May ✓ — todos por $1,450. Al corriente desde hace 14 meses. 🎉',
      comprobante: '📄 Comprobante_Mayo_2026.pdf — descarga lista. Hash con sello NOM-151 incluido.',
      fondo: 'El fondo de reserva del condominio tiene $84,300. Último movimiento: -$12,000 (barda sur, aprobado en asamblea AV-2026-008).',
    }
    setCuentaMsgs(prev => [...prev,
      { id: Date.now(), tipo: 'mio', texto: pregunta === 'saldo' ? '¿Cuánto debo?' : pregunta === 'historial' ? 'Mi historial de pagos' : pregunta === 'comprobante' ? 'Descargar mi comprobante' : '¿Cómo va el fondo de reserva?', hora: ahora(), sello: true },
      { id: Date.now() + 1, tipo: 'otro', autor: 'Estado de Cuenta', color: 'var(--ambar)', texto: respuestas[pregunta], hora: ahora(), sello: true },
    ])
  }, [])

  const avanzarRenta = useCallback((paso, datos, mensajesNuevos) => {
    setRentaPaso(paso)
    if (datos) setRenta(prev => ({ ...prev, ...datos }))
    if (mensajesNuevos) setRentaMsgs(prev => [...prev, ...mensajesNuevos.map((m, i) => ({ ...m, id: Date.now() + i }))])
  }, [])

  const activarSos = useCallback((tipoEmergencia) => {
    setSosActivo(true)
    setSosMsgs([
      { id: 1, tipo: 'sys-rojo', texto: `🚨 ALERTA DE ${tipoEmergencia.toUpperCase()} · ${ahora()} — Origen: Arturo Huerta — Casa 14-B. Notificados: 44 condóminos + caseta + administrador.`, hora: ahora() },
      { id: 2, tipo: 'otro', autor: 'Caseta de Vigilancia', color: 'var(--rojo)', texto: 'Recibido. El guardia va en camino. 🏃', hora: ahora(), sello: true },
    ])
    setSalaActiva('sos')
  }, [])

  const enviarSos = useCallback((texto) => {
    setSosMsgs(prev => [...prev, { id: Date.now(), tipo: 'mio', texto, hora: ahora(), sello: true }])
    setTimeout(() => {
      setSosMsgs(prev => [...prev, { id: Date.now(), tipo: 'otro', autor: 'María González — Casa 12-C', color: '#0B6E6E', texto: 'Los veo desde mi ventana. Ya llamé al 911.', hora: ahora(), sello: true }])
    }, 2500)
  }, [])

  return (
    <ChatContext.Provider value={{
      salaActiva, setSalaActiva,
      foro, enviarForo, misImporta, toggleImporta,
      votacion, miVotoProp, setMiVotoProp,
      asistenciaReg, registrarAsistencia, quorumPct, miVotoFormal, setMiVotoFormal,
      quejaPaso, queja, quejaMsgs, avanzarQueja,
      rentaPaso, renta, rentaMsgs, avanzarRenta,
      cuentaMsgs, enviarCuenta,
      adminMsgs,
      sosActivo, sosMsgs, activarSos, enviarSos,
    }}>
      {children}
    </ChatContext.Provider>
  )
}
