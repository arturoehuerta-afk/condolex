import { useState } from 'react'
import { useChat } from '../ChatContext'
import { CabeceraChat, Mensaje, BarraEscribir, CuerpoScroll } from '../ChatShared'
import { generarConstanciaPDF, generarFolio, NOTA_LEGAL_ESTANDAR } from '../../utils/documentGenerator'
import { useApp } from '../../context/AppContext'

const hora = () => new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })

const CUMPLIMIENTO_UNIDAD = [
  { nombre: 'Padrón Estatal de Prestadores de Servicios Turísticos', estado: 'vigente', detalle: 'Registro activo · Q.Roo' },
  { nombre: 'Impuesto Sobre Prestación de Servicios de Hospedaje (3%)', estado: 'por_vencer', detalle: 'Declaración de junio vence en 6 días' },
  { nombre: 'Seguro de responsabilidad civil de la unidad', estado: 'vigente', detalle: 'Cobertura $2,000,000 MXN' },
  { nombre: 'Aviso de privacidad para huéspedes', estado: 'vencido', detalle: 'No se ha firmado — requerido para registrar ocupación' },
]
const CONFIG = {
  vigente: { color: 'var(--verde)', bg: 'var(--verde-c)', icono: '🟢', label: 'Vigente' },
  por_vencer: { color: 'var(--ambar)', bg: 'var(--ambar-c)', icono: '🟡', label: 'Por vencer' },
  vencido: { color: 'var(--rojo)', bg: 'var(--rojo-c)', icono: '🔴', label: 'Pendiente' },
}

export function MiUnidadRoom() {
  const { rentaPaso, renta, rentaMsgs, avanzarRenta } = useChat()
  const { user } = useApp()
  const [generando, setGenerando] = useState(false)
  const [docInfo, setDocInfo] = useState(null)

  const iniciar = () => avanzarRenta(1, null, [
    { tipo: 'mio', texto: 'Quiero registrar la ocupación de mi unidad', hora: hora(), sello: true },
    { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--azul-m)', texto: '¿Bajo qué modalidad rentas tu unidad?', hora: hora(), sello: false },
  ])

  const elegirModalidad = (m) => avanzarRenta(2, { modalidad: m }, [
    { tipo: 'mio', texto: m, hora: hora(), sello: true },
    { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--azul-m)', texto: 'Datos del huésped u ocupante — nombre y teléfono de contacto (solo lo indispensable para seguridad).', hora: hora(), sello: false },
  ])

  const responderDatos = (texto) => {
    if (rentaPaso === 2) {
      avanzarRenta(2.5, { huesped: texto }, [
        { tipo: 'mio', texto, hora: hora(), sello: true },
        { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--azul-m)', texto: '¿Desde y hasta cuándo estará ocupada la unidad? (ej: "18 al 25 de julio")', hora: hora(), sello: false },
      ])
    } else if (rentaPaso === 2.5) {
      avanzarRenta(3, { periodo: texto }, [
        { tipo: 'mio', texto, hora: hora(), sello: true },
        { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--azul-m)', texto: 'Registrado ✓. Antes de firmar tu responsiva, revisa el cumplimiento de tu unidad:', hora: hora(), sello: false },
      ])
    } else {
      avanzarRenta(rentaPaso, null, [{ tipo: 'mio', texto, hora: hora(), sello: true }])
    }
  }

  const firmarResponsiva = async () => {
    setGenerando(true)
    try {
      const folio = generarFolio('RU')
      const resultado = await generarConstanciaPDF({
        tipoDocumento: 'RESPONSIVA DE PROPIETARIO — UNIDAD EN RENTA',
        folio,
        condominio: 'Residencial Las Palmas · Playa del Carmen',
        declarante: `${user?.condo || 'Condómino'} — ${user?.casa || 'unidad'} (propietario)`,
        contenido: {
          Modalidad: renta.modalidad || '—',
          'Ocupante / huésped': renta.huesped || '—',
          'Periodo de ocupación': renta.periodo || '—',
          Declaración: 'El propietario declara ser responsable solidario del cumplimiento del Reglamento Interno por parte de cualquier ocupante de su unidad, incluyendo el pago de daños a áreas comunes y las consecuencias de infracciones cometidas durante el periodo de ocupación declarado.',
        },
        notaLegal: NOTA_LEGAL_ESTANDAR,
      })
      setDocInfo(resultado)
      avanzarRenta(5, null, [
        { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--azul-m)', texto: `✓ Responsiva firmada · Folio ${resultado.folio} · La caseta de vigilancia fue notificada del huésped y periodo. En caso de emergencia, esta información estará disponible en la sala SOS.`, hora: hora(), sello: true },
      ])
    } catch (err) { console.error(err) }
    setGenerando(false)
  }

  return (
    <>
      <CabeceraChat icono="🔑" iconoBg="var(--azul-c)" titulo="Mi Unidad en Renta" subtitulo="privada · solo tú" />
      <CuerpoScroll>
        {rentaMsgs.map(m => <Mensaje key={m.id} m={m} />)}

        {rentaPaso === 0 && (
          <div className="tarjeta">
            <div className="tarjeta-titulo">¿Rentas tu unidad?</div>
            <div className="tarjeta-sub">Registra la ocupación, revisa tu cumplimiento y firma tu responsiva como propietario.</div>
            <button className="btn-chat" style={{ width: '100%' }} onClick={iniciar}>🔑 Registrar ocupación</button>
          </div>
        )}

        {rentaPaso === 1 && (
          <div className="tarjeta borde-azul">
            <span className="tarjeta-tag tag-verde">MODALIDAD</span>
            <div className="chips">
              <button className="chip azul" onClick={() => elegirModalidad('Plataforma (Airbnb/Vrbo)')}>🏠 Plataforma (Airbnb/Vrbo)</button>
              <button className="chip azul" onClick={() => elegirModalidad('Renta de largo plazo')}>📄 Renta de largo plazo</button>
            </div>
          </div>
        )}

        {rentaPaso === 3 && (
          <>
            <div className="tarjeta">
              <div className="tarjeta-titulo">Cumplimiento de tu unidad</div>
              {CUMPLIMIENTO_UNIDAD.map(d => {
                const c = CONFIG[d.estado]
                return (
                  <div key={d.nombre} style={{ display: 'flex', gap: 9, padding: '7px 0', borderTop: '1px solid var(--g2)' }}>
                    <div style={{ fontSize: 14 }}>{c.icono}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 600 }}>{d.nombre}</div>
                      <div style={{ fontSize: 10, color: 'var(--g5)' }}>{d.detalle}</div>
                    </div>
                    <div style={{ fontSize: 9, fontWeight: 700, color: c.color, background: c.bg, borderRadius: 8, padding: '2px 7px', height: 'fit-content' }}>{c.label}</div>
                  </div>
                )
              })}
            </div>
            <div className="tarjeta borde-azul">
              <span className="tarjeta-tag tag-verde">RESPONSIVA DEL PROPIETARIO</span>
              <div className="tarjeta-sub" style={{ marginBottom: 8 }}>Al firmar, declaras ser responsable solidario del cumplimiento del Reglamento Interno por parte de tu ocupante durante el periodo declarado.</div>
              <button className="btn-chat" style={{ width: '100%' }} onClick={firmarResponsiva} disabled={generando}>
                {generando ? '⏳ Generando documento…' : '🔏 Firmar responsiva y generar constancia PDF'}
              </button>
            </div>
          </>
        )}

        {rentaPaso === 5 && docInfo && (
          <div className="tarjeta borde-verde">
            <div className="confirmado">
              📄 <b>{docInfo.folio}.pdf</b> descargado · hash verificable incluido<br />
              <span style={{ fontSize: 10, color: 'var(--g5)' }}>Ocupación activa: {renta.huesped} · {renta.periodo}</span>
            </div>
          </div>
        )}
      </CuerpoScroll>
      {(rentaPaso === 2 || rentaPaso === 2.5) ? (
        <BarraEscribir onEnviar={responderDatos} placeholder={rentaPaso === 2 ? 'Nombre y teléfono del ocupante…' : 'Periodo de ocupación…'} nota="🔒 Solo lo indispensable para seguridad — no se solicita identificación oficial" />
      ) : (
        <BarraEscribir onEnviar={responderDatos} placeholder="Escribe tu mensaje…" />
      )}
    </>
  )
}
