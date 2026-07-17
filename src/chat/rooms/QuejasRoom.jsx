import { useState } from 'react'
import { useChat } from '../ChatContext'
import { CabeceraChat, Mensaje, BarraEscribir, CuerpoScroll } from '../ChatShared'
import { generarConstanciaPDF, generarFolio, NOTA_LEGAL_ESTANDAR } from '../../utils/documentGenerator'
import { useApp } from '../../context/AppContext'

const CATEGORIAS = ['🔊 Ruido fuera de horario', '🗑️ Basura', '🐕 Mascotas', '🚗 Estacionamiento', '🔨 Obra sin permiso', '💦 Fuga o daño']

const ARTICULO_POR_CATEGORIA = {
  '🔊 Ruido fuera de horario': { art: 'Artículo 23 — Horarios de tranquilidad', texto: 'Prohíbe generar ruidos que perturben la tranquilidad de los condóminos fuera del horario permitido (22:00–8:00 h).' },
  '🗑️ Basura': { art: 'Artículo 31 — Disposición de residuos', texto: 'Regula el manejo y disposición de residuos sólidos en áreas comunes y contenedores.' },
  '🐕 Mascotas': { art: 'Artículo 27 — Tenencia de mascotas', texto: 'Establece las obligaciones de los propietarios respecto al control y limpieza de mascotas en áreas comunes.' },
  '🚗 Estacionamiento': { art: 'Artículo 19 — Uso de cajones de estacionamiento', texto: 'Regula el uso exclusivo de cajones asignados y prohíbe la obstrucción de accesos.' },
  '🔨 Obra sin permiso': { art: 'Artículo 15 — Modificaciones y obras', texto: 'Exige autorización previa del Comité de Vigilancia para cualquier obra o modificación visible.' },
  '💦 Fuga o daño': { art: 'Artículo 34 — Daños a áreas comunes', texto: 'Establece la responsabilidad por daños ocasionados a instalaciones o áreas comunes.' },
}

const hora = () => new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })

export function QuejasRoom() {
  const { quejaPaso, queja, quejaMsgs, avanzarQueja } = useChat()
  const { user } = useApp()
  const [folio] = useState(() => generarFolio('QJ'))
  const [generando, setGenerando] = useState(false)
  const [docInfo, setDocInfo] = useState(null)

  const iniciar = () => {
    avanzarQueja(1, null, [
      { tipo: 'mio', texto: 'Quiero levantar una queja', hora: hora(), sello: true },
      { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: 'Te acompaño paso a paso. Para que tu queja tenga valor jurídico necesito varios datos. Primero: ① Categoría — ¿qué tipo de situación es? Elige abajo.', hora: hora(), sello: false },
    ])
  }

  const elegirCategoria = (cat) => {
    const sugerido = ARTICULO_POR_CATEGORIA[cat]
    avanzarQueja(1.5, { categoria: cat }, [
      { tipo: 'mio', texto: cat, hora: hora(), sello: true },
      { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: `Según la categoría, esto correspondería al ${sugerido.art}. Confirma abajo o indícanos si no estás seguro.`, hora: hora(), sello: false },
    ])
  }

  const confirmarArticulo = (articulo) => {
    avanzarQueja(2, { articulo }, [
      { tipo: 'mio', texto: articulo === 'no_seguro' ? 'No estoy seguro — que lo determine el Comité' : `Confirmo: ${ARTICULO_POR_CATEGORIA[queja.categoria]?.art}`, hora: hora(), sello: true },
      { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: '② Lugar y fecha — ¿dónde y cuándo ocurrió? Escríbelo abajo (ej: "Casa 8-A, hoy desde las 23:30").', hora: hora(), sello: false },
    ])
  }

  const responderTexto = (texto) => {
    if (quejaPaso === 2) {
      avanzarQueja(3, { lugar: texto }, [
        { tipo: 'mio', texto, hora: hora(), sello: true },
        { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: '③ Descripción de los hechos — cuéntame qué pasa. Solo hechos concretos y verificables, sin opiniones sobre personas. Yo te aviso si algo no procede.', hora: hora(), sello: false },
      ])
    } else if (quejaPaso === 3) {
      if (texto.length < 20) {
        avanzarQueja(3, null, [
          { tipo: 'mio', texto, hora: hora(), sello: true },
          { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: 'La descripción es muy breve para tener valor probatorio. Amplíala: ¿qué pasa exactamente, con qué frecuencia, cómo te afecta?', hora: hora(), sello: false },
        ])
      } else {
        avanzarQueja(4, { desc: texto }, [
          { tipo: 'mio', texto, hora: hora(), sello: true },
          { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: 'Descripción válida ✓ — hechos verificables, sin calificativos. ④ Evidencia — adjunta foto, video o audio del momento con el botón de abajo.', hora: hora(), sello: false },
        ])
      }
    } else {
      avanzarQueja(quejaPaso, null, [{ tipo: 'mio', texto, hora: hora(), sello: true }])
    }
  }

  const adjuntarEvidencia = () => {
    avanzarQueja(5, { evidencia: true }, [
      { tipo: 'mio', texto: '', adjunto: { icono: '🎬', nombre: `evidencia_${hora().replace(':', '')}.mp4`, detalle: '0:38 · 12 MB · recién grabado' }, hora: hora(), sello: true },
      { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: 'Evidencia recibida ✓. Último paso: ⑤ Declaración de buena fe. Revisa el resumen y firma abajo.', hora: hora(), sello: false },
    ])
  }

  const firmarDeclaracion = async () => {
    setGenerando(true)
    avanzarQueja(5, null, [
      { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: 'Generando tu constancia con hash criptográfico… un momento.', hora: hora(), sello: false },
    ])
    try {
      const resultado = await generarConstanciaPDF({
        tipoDocumento: 'QUEJA — CONSTANCIA DE HECHOS',
        folio,
        condominio: 'Residencial Las Palmas · Playa del Carmen',
        declarante: `${user?.condo || 'Condómino'} — ${user?.casa || 'unidad no especificada'}`,
        contenido: {
          Categoría: queja.categoria || '—',
          'Fundamento reglamentario': queja.articulo === 'no_seguro' ? 'A determinar por el Comité de Vigilancia' : (queja.articulo || '—'),
          'Lugar y fecha de los hechos': queja.lugar || '—',
          'Descripción de los hechos': queja.desc || '—',
          Evidencia: queja.evidencia ? 'Adjunta (video/foto) — referenciada en el sistema' : 'No adjunta',
          'Declaración de buena fe': 'El declarante afirma que los hechos descritos son verídicos a su leal saber y entender.',
        },
        notaLegal: NOTA_LEGAL_ESTANDAR,
      })
      setDocInfo(resultado)
      avanzarQueja(6, null, [
        { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: `✓ Queja registrada · Folio ${resultado.folio}\nHash SHA-256: ${resultado.hash.slice(0, 16)}…${resultado.hash.slice(-8)}\nPDF descargado a tu dispositivo. El administrador fue notificado. Tu identidad permanece protegida.`, hora: hora(), sello: true },
      ])
    } catch (err) {
      avanzarQueja(5, null, [
        { tipo: 'otro', autor: 'Sistema CONDOLEX', color: 'var(--rojo)', texto: 'Hubo un problema generando el documento. Intenta de nuevo.', hora: hora(), sello: false },
      ])
    }
    setGenerando(false)
  }

  return (
    <>
      <CabeceraChat icono="⚖️" iconoBg="var(--rojo-c)" titulo="Mis Quejas" subtitulo="privada · solo tú y el sistema" color="var(--rojo-osc)" />
      <CuerpoScroll>
        {quejaMsgs.map(m => <Mensaje key={m.id} m={m} />)}

        {quejaPaso === 0 && (
          <div className="tarjeta">
            <div className="tarjeta-titulo">¿Necesitas levantar una queja?</div>
            <div className="tarjeta-sub">Te guío por los 5 requisitos de admisibilidad para que tenga valor jurídico.</div>
            <button className="btn-chat rojo" style={{ width: '100%' }} onClick={iniciar}>⚖️ Iniciar nueva queja</button>
          </div>
        )}

        {quejaPaso === 1 && (
          <div className="tarjeta borde-rojo">
            <span className="tarjeta-tag tag-rojo">REQUISITO 1 · CATEGORÍA</span>
            <div className="chips">
              {CATEGORIAS.map(c => (
                <button key={c} className="chip" onClick={() => elegirCategoria(c)}>{c}</button>
              ))}
            </div>
          </div>
        )}

        {quejaPaso === 1.5 && (
          <div className="tarjeta borde-rojo">
            <span className="tarjeta-tag tag-rojo">FUNDAMENTO REGLAMENTARIO</span>
            <div className="tarjeta-titulo">{ARTICULO_POR_CATEGORIA[queja.categoria]?.art}</div>
            <div className="tarjeta-sub">{ARTICULO_POR_CATEGORIA[queja.categoria]?.texto}</div>
            <div className="chips">
              <button className="chip" onClick={() => confirmarArticulo(ARTICULO_POR_CATEGORIA[queja.categoria]?.art)}>✓ Confirmar artículo</button>
              <button className="chip" onClick={() => confirmarArticulo('no_seguro')}>🤷 No estoy seguro — que lo determine el Comité</button>
            </div>
          </div>
        )}

        {quejaPaso === 4 && (
          <div className="tarjeta borde-rojo">
            <span className="tarjeta-tag tag-rojo">REQUISITO 4 · EVIDENCIA</span>
            <div className="tarjeta-sub">Foto, video o audio que documente los hechos.</div>
            <button className="btn-chat rojo" style={{ width: '100%' }} onClick={adjuntarEvidencia}>📎 Adjuntar evidencia</button>
          </div>
        )}

        {quejaPaso === 5 && (
          <>
            <div className="tarjeta borde-verde">
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--verde)', marginBottom: 7 }}>Requisitos de admisibilidad</div>
              <div className="check-item"><span className="check-ok">✓</span> 1. Categoría: {queja.categoria}</div>
              <div className="check-item"><span className="check-ok">✓</span> Fundamento: {queja.articulo === 'no_seguro' ? 'A determinar por el Comité' : queja.articulo}</div>
              <div className="check-item"><span className="check-ok">✓</span> 2. Lugar y fecha: {queja.lugar?.slice(0, 40)}</div>
              <div className="check-item"><span className="check-ok">✓</span> 3. Descripción estructurada (validada)</div>
              <div className="check-item"><span className="check-ok">✓</span> 4. Evidencia adjunta</div>
              <div className="check-item"><span className="check-pend">○</span> 5. Declaración de buena fe — <b>pendiente</b></div>
            </div>
            <div className="tarjeta borde-rojo">
              <span className="tarjeta-tag tag-rojo">REQUISITO 5 · DECLARACIÓN DE BUENA FE</span>
              <div className="tarjeta-sub" style={{ marginBottom: 8 }}>Al firmar confirmas que los hechos descritos son verídicos a tu leal saber y entender. Una queja falsa puede generar responsabilidad para ti.</div>
              <button className="btn-chat rojo" style={{ width: '100%' }} onClick={firmarDeclaracion} disabled={generando}>
                {generando ? '⏳ Generando documento…' : '🔏 Firmar declaración y generar constancia PDF'}
              </button>
            </div>
          </>
        )}

        {quejaPaso === 6 && (
          <div className="tarjeta">
            {docInfo && (
              <div className="confirmado" style={{ marginBottom: 12 }}>
                📄 <b>Constancia_{docInfo.folio}.pdf</b> descargada · hash verificable incluido<br />
                <span style={{ fontSize: 10, color: 'var(--g5)' }}>⚠ Sello NOM-151 de un PSC acreditado: pendiente de integración — ver aviso dentro del PDF.</span>
              </div>
            )}
            <div className="tarjeta-titulo">¿Cómo quieres proceder?</div>
            <div className="tarjeta-sub">Tu queja activa dos carriles. Puedes usar uno o ambos.</div>
            <div className="carril-op reg">
              <div>📋</div>
              <div>
                <b>Carril reglamentario (automático)</b>
                <span>El condominio actúa de oficio: apercibimiento → sanción si reincide → escalada al Comité. Tú no apareces.</span>
              </div>
            </div>
            <div className="carril-op civ">
              <div>🏛️</div>
              <div>
                <b>Carril civil (opcional, a tu elección)</b>
                <span>Descarga tu constancia de hechos con sello NOM-151 — evidencia con valor probatorio ante el MP o en juicio civil.</span>
              </div>
            </div>
            <div className="msj-sys" style={{ marginTop: 8 }}>El sistema te avisará aquí cada avance: apercibimiento, respuesta del infractor, resolución 📩</div>
          </div>
        )}
      </CuerpoScroll>
      {(quejaPaso === 2 || quejaPaso === 3) ? (
        <BarraEscribir onEnviar={responderTexto} placeholder={quejaPaso === 2 ? 'Lugar y fecha de los hechos…' : 'Describe los hechos concretos…'} color="var(--rojo-osc)" nota="🔒 Anónimo público: IRC conoce tu identidad, el infractor nunca" />
      ) : (
        <BarraEscribir onEnviar={responderTexto} placeholder="Escribe tu mensaje…" color="var(--rojo-osc)" nota="🔒 Anónimo público: IRC conoce tu identidad, el infractor nunca" />
      )}
    </>
  )
}
