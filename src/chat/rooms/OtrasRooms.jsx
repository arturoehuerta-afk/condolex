import { useChat } from '../ChatContext'
import { CabeceraChat, Mensaje, BarraEscribir, CuerpoScroll } from '../ChatShared'

// ═══ ESTADO DE CUENTA ═══
export function CuentaRoom() {
  const { cuentaMsgs, enviarCuenta } = useChat()
  return (
    <>
      <CabeceraChat icono="💰" iconoBg="var(--ambar-c)" titulo="Estado de Cuenta" subtitulo="tu asistente personal · privado" color="#8F5A0A" />
      <CuerpoScroll>
        {cuentaMsgs.map(m => <Mensaje key={m.id} m={m} />)}
      </CuerpoScroll>
      <div className="acciones-rapidas">
        <button className="chip azul" onClick={() => enviarCuenta('saldo')}>💵 ¿Cuánto debo?</button>
        <button className="chip azul" onClick={() => enviarCuenta('historial')}>📊 Mi historial</button>
        <button className="chip azul" onClick={() => enviarCuenta('comprobante')}>📄 Comprobante</button>
        <button className="chip azul" onClick={() => enviarCuenta('fondo')}>🏦 Fondo de reserva</button>
      </div>
      <BarraEscribir onEnviar={() => enviarCuenta('saldo')} placeholder="Pregunta sobre tu cuenta…" color="#8F5A0A" nota="🔒 Sala privada — solo tú ves tu información financiera" />
    </>
  )
}

// ═══ ADMINISTRACIÓN ═══
export function AdminRoom() {
  const { adminMsgs } = useChat()
  return (
    <>
      <CabeceraChat icono="📋" iconoBg="var(--g2)" titulo="Administración" subtitulo="canal informativo oficial" color="var(--verde)" />
      <CuerpoScroll>
        {adminMsgs.map(m => <Mensaje key={m.id} m={m} />)}
      </CuerpoScroll>
      <div className="nota-firma" style={{ padding: '10px 0' }}>📢 Canal de solo lectura — para plantear temas usa el Foro Abierto</div>
    </>
  )
}

// ═══ SALA DE INCIDENTE SOS ═══
export function SosRoom() {
  const { sosMsgs, enviarSos } = useChat()
  return (
    <>
      <CabeceraChat icono="🚨" iconoBg="var(--rojo-c)" titulo="Incidente activo · Emergencia" subtitulo="sala temporal · vecinos conectados en vivo" color="#B71C1C" />
      <CuerpoScroll>
        {sosMsgs.map(m => <Mensaje key={m.id} m={m} />)}
        <div className="msj-sys rojo">En emergencias la identidad es visible: nombre y casa aparecen completos. Todo el incidente queda certificado con sello NOM-151 — evidencia válida ante MP o aseguradora.</div>
      </CuerpoScroll>
      <BarraEscribir onEnviar={enviarSos} placeholder="Coordina con tus vecinos…" color="#B71C1C" nota="🔒 Registro certificado del incidente en tiempo real" />
    </>
  )
}
