import { useState, useRef } from 'react'
import { useChat } from './ChatContext'
import { useApp } from '../context/AppContext'

const ahora = () => new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })

export default function RoomList() {
  const { salaActiva, setSalaActiva, foro, sosActivo, activarSos } = useChat()
  const { user, logout } = useApp()
  const [sosMenu, setSosMenu] = useState(false)
  const holdTimer = useRef(null)

  const iniciarHold = () => {
    holdTimer.current = setTimeout(() => setSosMenu(true), 1200)
  }
  const cancelarHold = () => { if (holdTimer.current) clearTimeout(holdTimer.current) }

  const salas = [
    { id: 'foro', nombre: 'Foro Abierto', icono: '📢', bg: 'var(--azul-c)', ultimo: foro[foro.length - 1]?.texto?.slice(0, 48) + '…', hora: '12:14', badge: 3 },
    { id: 'votaciones', nombre: 'Votaciones', icono: '🗳️', bg: 'var(--verde-c)', ultimo: 'Escoge la propuesta de luminarias', hora: '9:15', badge: 1, pin: '📌 ABIERTA' },
    { id: 'asamblea', nombre: 'Asamblea', icono: '🏛️', bg: 'var(--morado-c)', ultimo: 'Extraordinaria — 30 mayo, 19:00', hora: 'lun', pin: '⚖️ CONVOCATORIA', pinLegal: true },
    { id: 'quejas', nombre: 'Mis Quejas', icono: '⚖️', bg: 'var(--rojo-c)', ultimo: 'QJ-089: apercibimiento emitido', hora: 'ayer', check: true },
    { id: 'cumplimiento', nombre: 'Cumplimiento', icono: '📁', bg: 'var(--azul-c)', ultimo: '⚠ 3 documentos requieren atención', hora: 'hoy', badge: '!', badgeRojo: true },
    { id: 'mi-unidad', nombre: 'Mi Unidad en Renta', icono: '🔑', bg: 'var(--azul-c)', ultimo: 'Registra ocupación y responsiva', hora: '' },
    { id: 'cuenta', nombre: 'Estado de Cuenta', icono: '💰', bg: 'var(--ambar-c)', ultimo: 'Pago de mayo recibido — $1,450', hora: '1 may', check: true },
    { id: 'admin', nombre: 'Administración', icono: '📋', bg: 'var(--g2)', ultimo: 'Aviso: corte de agua jueves 9–13 h', hora: 'lun' },
  ]
  if (sosActivo) {
    salas.push({ id: 'sos', nombre: 'Incidente activo · SOS', icono: '🚨', bg: 'var(--rojo-c)', ultimo: 'Sala temporal de emergencia', hora: ahora(), badge: '!', badgeRojo: true })
  }

  return (
    <div className={`panel-lista ${salaActiva ? 'oculta' : ''}`}>
      <div className="lista-appbar">
        <div className="lista-appbar-linea">
          <div className="marca">
            <img src="/brand/emblema.png" alt="CONDOLEX" className="marca-emblema" />
            <div className="lista-logo">CONDOLEX</div>
          </div>
          <div className="firma-pill" onClick={logout} title="Cerrar sesión">
            <div className="firma-punto" />
            Firma activa · {user?.condo || 'C7'}
          </div>
        </div>
      </div>

      <div style={{ position: 'relative' }}>
        <button
          className="sos-btn"
          onMouseDown={iniciarHold} onMouseUp={cancelarHold} onMouseLeave={cancelarHold}
          onTouchStart={iniciarHold} onTouchEnd={cancelarHold}
          onClick={() => setSosMenu(true)}
        >
          <div className="sos-icono">🚨</div>
          <div className="sos-txt">
            <b>Emergencia SOS</b>
            <span>Mantén presionado para alertar a todo el condominio</span>
          </div>
        </button>

        {sosMenu && (
          <div style={{ position: 'absolute', top: '100%', left: 12, right: 12, background: '#fff', borderRadius: 14, boxShadow: '0 10px 30px rgba(0,0,0,.25)', zIndex: 100, padding: 10, border: '1.5px solid var(--rojo)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--rojo)', marginBottom: 8, textAlign: 'center' }}>¿Qué tipo de emergencia?</div>
            {[['🛡️ Seguridad', 'seguridad'], ['🚑 Médica', 'emergencia médica'], ['🔥 Incendio', 'incendio'], ['💧 Daño grave en área común', 'daño grave']].map(([label, tipo]) => (
              <button key={tipo} className="btn-chat rojo" style={{ width: '100%', marginBottom: 5, justifyContent: 'center', display: 'flex' }}
                onClick={() => { activarSos(tipo); setSosMenu(false) }}>
                {label}
              </button>
            ))}
            <button className="btn-chat" style={{ width: '100%', background: 'var(--g2)', color: 'var(--g5)' }} onClick={() => setSosMenu(false)}>Cancelar</button>
          </div>
        )}
      </div>

      <div className="salas-scroll">
        {salas.map(s => (
          <button key={s.id} className={`sala-item ${salaActiva === s.id ? 'activa' : ''}`} onClick={() => setSalaActiva(s.id)}>
            <div className="sala-av" style={{ background: s.bg }}>{s.icono}</div>
            <div className="sala-body">
              <div className="sala-top">
                <span className="sala-nombre">{s.nombre}</span>
                <span className="sala-hora">{s.hora}</span>
              </div>
              <div className="sala-msg">
                {s.pin && <span className={`sala-pin ${s.pinLegal ? 'legal' : ''}`}>{s.pin} ·</span>}
                {s.check && <span className="check-azul">✓✓</span>}
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.ultimo}</span>
                {s.badge && <span className={`sala-badge ${s.badgeRojo ? 'rojo' : ''}`}>{s.badge}</span>}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
