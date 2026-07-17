import { useState } from 'react'
import { useChat } from '../ChatContext'
import { CabeceraChat, Mensaje, BarraEscribir, CuerpoScroll } from '../ChatShared'
import { generarConstanciaPDF, generarFolio, NOTA_LEGAL_ESTANDAR } from '../../utils/documentGenerator'
import { useApp } from '../../context/AppContext'

// ═══ FORO ABIERTO ═══
export function ForoRoom() {
  const { foro, enviarForo, misImporta, toggleImporta } = useChat()
  const TOTAL = 44
  return (
    <>
      <CabeceraChat icono="📢" iconoBg="var(--azul-c)" titulo="Foro Abierto" subtitulo="44 condóminos · anónimo entre vecinos" />
      <CuerpoScroll>
        <div className="msj-sys">Cualquier condómino puede plantear temas aquí. Cuando un tema junta 20% de interés (9 vecinos), escala automáticamente a Votaciones 🗳️</div>
        {foro.map(m => (
          <Mensaje key={m.id} m={m} extra={
            m.tipo !== 'sys' && m.importa !== undefined && (
              <div>
                <button className={`reaccion ${misImporta.has(m.id) ? 'on' : ''}`} onClick={() => toggleImporta(m.id)}>
                  👍 Me importa · {m.importa}
                  {m.importa >= 9 && <span style={{ color: 'var(--verde)', fontWeight: 700 }}> ✓ umbral</span>}
                </button>
              </div>
            )
          } />
        ))}
      </CuerpoScroll>
      <BarraEscribir onEnviar={enviarForo} placeholder="Plantea un tema o comenta…" />
    </>
  )
}

// ═══ VOTACIONES (elección de propuestas) ═══
export function VotacionesRoom() {
  const { votacion, miVotoProp, setMiVotoProp } = useChat()
  const [sel, setSel] = useState(null)
  const [comentarios, setComentarios] = useState([
    { id: 1, tipo: 'otro', autor: 'Condómino #22', color: '#7B4FA6', texto: 'Las solares me convencen si el mantenimiento de verdad es mínimo.', hora: '10:02', sello: true },
  ])

  const firmarVoto = () => { if (sel) setMiVotoProp(sel) }
  const enviarComentario = (texto) => {
    setComentarios(prev => [...prev, { id: Date.now(), tipo: 'mio', texto, hora: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }), sello: true }])
  }

  return (
    <>
      <CabeceraChat icono="🗳️" iconoBg="var(--verde-c)" titulo="Votaciones" subtitulo="proceso comunitario · consultivo" />
      <CuerpoScroll>
        <div className="msj-sys">Tema escalado desde el Foro (superó 20% de interés) · 3 propuestas validadas por el Comité de Vigilancia</div>

        <Mensaje m={{ tipo: 'otro', autor: 'Administración', color: 'var(--verde)', texto: 'Escojan la solución que prefieren para la calle poniente. La ganadora pasará como punto del orden del día a la Asamblea del 30 de mayo para su aprobación formal.', hora: '9:15', sello: true }} />

        <div className="tarjeta borde-azul">
          <span className="tarjeta-tag tag-verde">ELECCIÓN DE PROPUESTA</span>
          <div className="tarjeta-titulo">{votacion.titulo}</div>
          <div className="tarjeta-sub">Cierra {votacion.cierre} · anónimo total · 1 voto por unidad</div>

          {votacion.opciones.map(op => (
            <div key={op.id}
              className={`voto-opcion ${(miVotoProp || sel) === op.id ? 'elegida' : ''}`}
              onClick={() => !miVotoProp && setSel(op.id)}>
              <div className="voto-op-barra" style={{ width: `${op.pct}%` }} />
              <div className="voto-op-linea"><span>{op.label}</span><span>{op.pct}%</span></div>
              <div className="voto-op-desc">{op.desc}</div>
            </div>
          ))}

          <div className="voto-pie">
            <span className="voto-info">{votacion.participantes} / {votacion.total} han participado</span>
            {!miVotoProp ? (
              <button className="btn-chat" onClick={firmarVoto} disabled={!sel}>🔏 Firmar elección</button>
            ) : (
              <button className="btn-chat verde" disabled>✓ Votado — opción {miVotoProp}</button>
            )}
          </div>
          {miVotoProp && (
            <div className="confirmado">✓ Elección firmada · hash b8e2…44ac · sello NOM-151 aplicado. Tu voto es anónimo — nadie puede vincularlo contigo.</div>
          )}
        </div>

        {comentarios.map(m => <Mensaje key={m.id} m={m} />)}

        <div className="msj-sys legal">La propuesta ganadora se integrará automáticamente al orden del día de la próxima Asamblea 🏛️</div>
      </CuerpoScroll>
      <BarraEscribir onEnviar={enviarComentario} placeholder="Comenta las propuestas…" nota="🔒 Consulta comunitaria — el resultado se formaliza en Asamblea" />
    </>
  )
}

// ═══ ASAMBLEA FORMAL ═══
export function AsambleaRoom() {
  const { asistenciaReg, registrarAsistencia, quorumPct, miVotoFormal, setMiVotoFormal } = useChat()
  const { user } = useApp()
  const [intervenciones, setIntervenciones] = useState([])
  const [generandoActa, setGenerandoActa] = useState(false)
  const [actaInfo, setActaInfo] = useState(null)
  const [generandoAsist, setGenerandoAsist] = useState(false)
  const [asistInfo, setAsistInfo] = useState(null)
  const [generandoVoto, setGenerandoVoto] = useState(false)
  const [votoInfo, setVotoInfo] = useState(null)

  const enviarIntervencion = (texto) => {
    setIntervenciones(prev => [...prev, { id: Date.now(), tipo: 'mio', texto, hora: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }), sello: true }])
  }

  const declarante = () => `${user?.condo || 'Condómino'} — ${user?.casa || 'Casa 14-B'} · indiviso ${user?.indiviso || 2.3}%`

  const confirmarAsistencia = async () => {
    setGenerandoAsist(true)
    registrarAsistencia()
    try {
      const folio = generarFolio('AS')
      const resultado = await generarConstanciaPDF({
        tipoDocumento: 'REGISTRO INDIVIDUAL DE ASISTENCIA A ASAMBLEA',
        folio,
        condominio: 'Residencial Las Palmas · Playa del Carmen',
        declarante: declarante(),
        contenido: {
          Asamblea: 'General Extraordinaria — 30 de mayo de 2026, 19:00 h',
          'Convocatoria': '1ª convocatoria — quórum mínimo legal 51% del indiviso',
          'Porcentaje de indiviso aportado al quórum': `${user?.indiviso || 2.3}%`,
          Declaración: 'El firmante hace constar su presencia y participación en la asamblea referida, con efectos para el cómputo del quórum legal.',
        },
        notaLegal: NOTA_LEGAL_ESTANDAR,
      })
      setAsistInfo(resultado)
    } catch (err) { console.error(err) }
    setGenerandoAsist(false)
  }

  const confirmarVotoFormal = async (opcion) => {
    setMiVotoFormal(opcion)
    setGenerandoVoto(true)
    try {
      const folio = generarFolio('VF')
      const resultado = await generarConstanciaPDF({
        tipoDocumento: 'REGISTRO INDIVIDUAL DE VOTO FORMAL EN ASAMBLEA',
        folio,
        condominio: 'Residencial Las Palmas · Playa del Carmen',
        declarante: declarante(),
        contenido: {
          Asamblea: 'General Extraordinaria — 30 de mayo de 2026',
          'Punto del orden del día': 'II. Aprobación del proyecto de luminarias LED solares (propuesta A)',
          'Sentido del voto': opcion,
          'Peso del voto (indiviso)': `${user?.indiviso || 2.3}%`,
        },
        notaLegal: NOTA_LEGAL_ESTANDAR,
      })
      setVotoInfo(resultado)
    } catch (err) { console.error(err) }
    setGenerandoVoto(false)
  }

  const generarActa = async () => {
    setGenerandoActa(true)
    try {
      const folio = generarFolio('AV')
      const resultado = await generarConstanciaPDF({
        tipoDocumento: 'ACTA DE ASAMBLEA GENERAL EXTRAORDINARIA',
        folio,
        condominio: 'Residencial Las Palmas · Playa del Carmen',
        declarante: `${user?.condo || 'Condómino'} — Comité de Vigilancia (preside)`,
        contenido: {
          'Fecha y hora de la asamblea': '30 de mayo de 2026, 19:00 h',
          Convocatoria: '1ª convocatoria — quórum 51% del indiviso, emitida con 10 días de anticipación',
          'Quórum registrado': `${quorumPct.toFixed(1)}% del indiviso — asamblea legalmente instalada`,
          'Punto II del orden del día': 'Aprobación del proyecto de luminarias LED solares (propuesta A, electa con 52% en votación comunitaria)',
          'Resultado de la votación formal': miVotoFormal ? `Registrado: ${miVotoFormal} (voto ponderado por indiviso)` : 'Pendiente de cierre',
          'Autorización de derrama extraordinaria': '$18,000 MXN',
        },
        notaLegal: NOTA_LEGAL_ESTANDAR + ' Para protocolización notarial, este documento debe complementarse con la firma autógrafa o electrónica avanzada de quien preside y del secretario, conforme al Reglamento Interno.',
      })
      setActaInfo(resultado)
    } catch (err) {
      console.error(err)
    }
    setGenerandoActa(false)
  }

  const quorumOk = quorumPct >= 51

  return (
    <>
      <CabeceraChat icono="🏛️" iconoBg="var(--morado-c)" titulo="Asamblea Extraordinaria" subtitulo="acto formal · Ley de Propiedad en Condominio Q. Roo" color="var(--morado)" />
      <CuerpoScroll>
        <div className="msj msj-otro" style={{ borderLeft: '3px solid var(--morado)', maxWidth: 'min(94%,600px)' }}>
          <div className="msj-autor" style={{ color: 'var(--morado)' }}>📜 CONVOCATORIA FORMAL</div>
          <b>Asamblea General Extraordinaria</b><br />
          📅 30 de mayo 2026 · 19:00 h<br />
          1ª convocatoria: quórum 51% del indiviso · 2ª convocatoria: 19:30 h<br /><br />
          <b>Orden del día:</b><br />
          I. Registro de asistencia y verificación de quórum<br />
          II. Aprobación del proyecto de luminarias (propuesta A, electa en votación comunitaria con 52%)<br />
          III. Autorización de derrama extraordinaria $18,000<br />
          IV. Asuntos generales
          <div className="msj-meta">Emitida con 10 días de anticipación <span className="sello">✓✓</span></div>
        </div>

        <div className="tarjeta borde-morado">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, color: 'var(--morado)' }}>
            <span>Punto I · Quórum en vivo</span>
            <span style={{ color: quorumOk ? 'var(--verde)' : 'var(--rojo)' }}>{quorumOk ? '✓ ALCANZADO' : 'PENDIENTE'}</span>
          </div>
          <div className="quorum-barra">
            <div className="quorum-fill" style={{ width: `${quorumPct}%` }} />
            <div className="quorum-marca" style={{ left: '51%' }} />
          </div>
          <div className="quorum-info">
            <span>{quorumPct.toFixed(1)}% del indiviso registrado</span>
            <span>mínimo legal: 51%</span>
          </div>
          {!asistenciaReg ? (
            <button className="btn-chat morado" style={{ width: '100%', marginTop: 9 }} onClick={confirmarAsistencia} disabled={generandoAsist}>
              {generandoAsist ? '⏳ Generando registro…' : '🖋️ Registrar mi asistencia con firma'}
            </button>
          ) : (
            <div className="confirmado">
              ✓ Asistencia registrada — {user?.casa || 'Casa 14-B'} · {user?.indiviso || 2.3}% del indiviso
              {asistInfo && <><br /><span style={{ fontSize: 10 }}>📄 {asistInfo.folio}.pdf descargado · hash {asistInfo.hash.slice(0, 12)}…</span></>}
            </div>
          )}
        </div>

        <div className="msj-sys legal">Quórum verificado · La asamblea queda legalmente instalada · Preside: Comité de Vigilancia</div>

        <div className="tarjeta">
          <span className="tarjeta-tag tag-morado">PUNTO II DEL ORDEN DEL DÍA</span>
          <div className="tarjeta-titulo">Aprobación del proyecto de luminarias LED solares</div>
          <div className="tarjeta-sub">Propuesta A — electa con 52% en votación comunitaria · voto ponderado por indiviso</div>
          <div className="votos-formales">
            {[['✓', 'A favor'], ['✗', 'En contra'], ['—', 'Abstención']].map(([s, l]) => (
              <button key={l} className={`vf ${miVotoFormal === l ? 'on' : ''}`} onClick={() => confirmarVotoFormal(l)} disabled={generandoVoto}>
                <b>{s}</b>{l}
              </button>
            ))}
          </div>
          {generandoVoto && <div className="voto-info" style={{ marginTop: 7 }}>⏳ Generando tu registro de voto…</div>}
          {miVotoFormal && votoInfo && (
            <div className="confirmado">
              ✓ Voto formal registrado: {miVotoFormal} · ponderado {user?.indiviso || 2.3}%
              <br /><span style={{ fontSize: 10 }}>📄 {votoInfo.folio}.pdf descargado · hash {votoInfo.hash.slice(0, 12)}…</span>
            </div>
          )}
        </div>

        {intervenciones.map(m => <Mensaje key={m.id} m={m} />)}

        {miVotoFormal && !actaInfo && (
          <div className="tarjeta borde-morado">
            <div className="tarjeta-titulo">Todos los puntos desahogados</div>
            <div className="tarjeta-sub">Genera el acta con el resumen de lo ocurrido en esta asamblea y hash de integridad.</div>
            <button className="btn-chat morado" style={{ width: '100%' }} onClick={generarActa} disabled={generandoActa}>
              {generandoActa ? '⏳ Generando acta…' : '📄 Generar acta de asamblea'}
            </button>
          </div>
        )}

        {actaInfo && (
          <div className="confirmado">
            📄 <b>Acta_{actaInfo.folio}.pdf</b> descargada · hash SHA-256: {actaInfo.hash.slice(0, 16)}…<br />
            <span style={{ fontSize: 10, color: 'var(--g5)' }}>⚠ Lista para protocolización notarial. Sello NOM-151 de PSC acreditado: pendiente de integración.</span>
          </div>
        )}

        <div className="msj-sys legal">Al desahogar todos los puntos se genera el <b>ACTA</b> con hash de integridad 📄 — lista para protocolización notarial e inscripción en el RPP</div>
      </CuerpoScroll>
      <BarraEscribir onEnviar={enviarIntervencion} placeholder="Intervención en asamblea…" color="var(--morado)" nota="⚖️ Acto jurídico formal — todas las intervenciones quedan en el acta" />
    </>
  )
}
