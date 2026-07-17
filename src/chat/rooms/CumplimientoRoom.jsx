import { useState } from 'react'
import { CabeceraChat, CuerpoScroll } from '../ChatShared'

// Estado de documentación legal — federal, estatal, municipal
const DOCUMENTOS = [
  { cat: 'Federal', items: [
    { nombre: 'RFC de la Asociación Civil', estado: 'vigente', detalle: 'SAT · sin observaciones', vence: null },
    { nombre: 'Declaraciones fiscales anuales', estado: 'vigente', detalle: 'Ejercicio 2025 presentado', vence: null },
    { nombre: 'Opinión de cumplimiento SAT (32-D)', estado: 'por_vencer', detalle: 'Vence en 18 días', vence: '2026-08-04' },
  ]},
  { cat: 'Estatal — Quintana Roo', items: [
    { nombre: 'Inscripción en Registro Público de la Propiedad', estado: 'vigente', detalle: 'Folio real RPP-QR-4471', vence: null },
    { nombre: 'Reglamento Interno actualizado', estado: 'vigente', detalle: 'Reforma nov. 2021 incorporada', vence: null },
    { nombre: 'Acta constitutiva del régimen', estado: 'vigente', detalle: 'Protocolizada ante notario', vence: null },
  ]},
  { cat: 'Municipal — Solidaridad', items: [
    { nombre: 'Licencia de funcionamiento', estado: 'vencido', detalle: 'Venció hace 12 días — requiere renovación', vence: '2026-07-05' },
    { nombre: 'Dictamen de Protección Civil', estado: 'por_vencer', detalle: 'Vence en 9 días', vence: '2026-07-26' },
    { nombre: 'Predial de áreas comunes', estado: 'vigente', detalle: 'Pagado — ejercicio 2026', vence: null },
  ]},
  { cat: 'Seguros y pólizas', items: [
    { nombre: 'Póliza de responsabilidad civil', estado: 'vigente', detalle: 'Cobertura $5,000,000 MXN', vence: null },
    { nombre: 'Seguro de áreas comunes', estado: 'vigente', detalle: 'Renovado marzo 2026', vence: null },
  ]},
]

// Acuerdos de asamblea y su seguimiento real
const ACUERDOS = [
  { folio: 'AV-2026-006', titulo: 'Reparación de barda perimetral sur', fecha: '15 mar 2026', estado: 'en_proceso', avance: 60, monto: '$34,000', detalle: 'Contratista en obra · evidencia fotográfica en expediente' },
  { folio: 'AV-2026-008', titulo: 'Instalación de cámaras acceso norte', fecha: '2 abr 2026', estado: 'completado', avance: 100, monto: '$22,500', detalle: 'Instalado y operando desde 18 abr 2026' },
  { folio: 'AV-2026-011', titulo: 'Luminarias LED zona poniente', fecha: 'pendiente — 30 may 2026', estado: 'pendiente_asamblea', avance: 0, monto: '$18,000', detalle: 'Electa en votación comunitaria · esperando aprobación formal' },
  { folio: 'AV-2025-014', titulo: 'Repavimentación calle central', fecha: '10 nov 2025', estado: 'vencido', avance: 15, monto: '$61,000', detalle: '⚠ Aprobado hace 8 meses, sin avance reportado desde marzo' },
]

const CONFIG = {
  vigente: { color: 'var(--verde)', bg: 'var(--verde-c)', icono: '🟢', label: 'Vigente' },
  por_vencer: { color: 'var(--ambar)', bg: 'var(--ambar-c)', icono: '🟡', label: 'Por vencer' },
  vencido: { color: 'var(--rojo)', bg: 'var(--rojo-c)', icono: '🔴', label: 'Vencido' },
  en_proceso: { color: 'var(--azul-m)', bg: 'var(--azul-c)', icono: '🔧', label: 'En proceso' },
  completado: { color: 'var(--verde)', bg: 'var(--verde-c)', icono: '✅', label: 'Completado' },
  pendiente_asamblea: { color: '#8F5A0A', bg: 'var(--ambar-c)', icono: '⏳', label: 'Pendiente de asamblea' },
}

export function CumplimientoRoom() {
  const [tab, setTab] = useState('docs')

  const totalDocs = DOCUMENTOS.flatMap(g => g.items).length
  const vigentes = DOCUMENTOS.flatMap(g => g.items).filter(d => d.estado === 'vigente').length
  const alertas = DOCUMENTOS.flatMap(g => g.items).filter(d => d.estado !== 'vigente').length

  return (
    <>
      <CabeceraChat icono="📁" iconoBg="var(--azul-c)" titulo="Cumplimiento" subtitulo="documentación legal · acuerdos · proyectos" color="var(--azul)" />

      <div style={{ display: 'flex', gap: 6, padding: '10px 12px 0', background: '#fff', borderBottom: '1px solid var(--g3)' }}>
        {[['docs', '📋 Documentación'], ['acuerdos', '🏛️ Acuerdos de asamblea'], ['proyectos', '🔧 Proyectos']].map(([id, label]) => (
          <button key={id}
            onClick={() => setTab(id)}
            style={{
              flex: 1, padding: '8px 6px', fontSize: 11.5, fontWeight: 600, fontFamily: 'var(--font)',
              border: 'none', borderBottom: tab === id ? '2.5px solid var(--azul)' : '2.5px solid transparent',
              background: 'none', color: tab === id ? 'var(--azul)' : 'var(--g5)', cursor: 'pointer',
            }}>
            {label}
          </button>
        ))}
      </div>

      <CuerpoScroll>
        {tab === 'docs' && (
          <>
            <div className="tarjeta borde-azul">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div className="tarjeta-titulo">Estado general de cumplimiento</div>
                  <div className="tarjeta-sub">{vigentes} de {totalDocs} documentos vigentes</div>
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, color: alertas > 0 ? 'var(--rojo)' : 'var(--verde)' }}>
                  {Math.round((vigentes / totalDocs) * 100)}%
                </div>
              </div>
              {alertas > 0 && (
                <div className="msj-sys rojo" style={{ marginTop: 10, marginLeft: 0, marginRight: 0, alignSelf: 'stretch', textAlign: 'left' }}>
                  ⚠ {alertas} documento{alertas > 1 ? 's requieren' : ' requiere'} atención — revisa el detalle abajo
                </div>
              )}
            </div>

            {DOCUMENTOS.map(grupo => (
              <div key={grupo.cat} className="tarjeta">
                <div className="tarjeta-titulo" style={{ marginBottom: 8 }}>{grupo.cat}</div>
                {grupo.items.map(doc => {
                  const c = CONFIG[doc.estado]
                  return (
                    <div key={doc.nombre} style={{ display: 'flex', gap: 9, padding: '8px 0', borderTop: '1px solid var(--g2)' }}>
                      <div style={{ fontSize: 15 }}>{c.icono}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--negro)' }}>{doc.nombre}</div>
                        <div style={{ fontSize: 10.5, color: 'var(--g5)' }}>{doc.detalle}</div>
                      </div>
                      <div style={{ fontSize: 9.5, fontWeight: 700, color: c.color, background: c.bg, borderRadius: 8, padding: '2px 8px', height: 'fit-content', whiteSpace: 'nowrap' }}>
                        {c.label}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}

            <div className="msj-sys">📊 Esta información se actualiza con las auditorías periódicas del Instituto de Recuperación Condominal (IRC)</div>
          </>
        )}

        {tab === 'acuerdos' && (
          <>
            <div className="msj-sys legal">Cada acuerdo aprobado en Asamblea aparece aquí con su avance real — para que lo que se vota no se quede en promesa 🏛️</div>
            {ACUERDOS.map(a => {
              const c = CONFIG[a.estado]
              return (
                <div key={a.folio} className="tarjeta" style={{ borderLeft: `4px solid ${c.color}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span className="tarjeta-tag" style={{ background: c.bg, color: c.color }}>{c.icono} {c.label}</span>
                      <div className="tarjeta-titulo">{a.titulo}</div>
                      <div className="tarjeta-sub">Folio {a.folio} · {a.fecha} · {a.monto}</div>
                    </div>
                  </div>
                  <div className="quorum-barra" style={{ marginTop: 4 }}>
                    <div className="quorum-fill" style={{ width: `${a.avance}%`, background: a.estado === 'vencido' ? 'var(--rojo)' : 'linear-gradient(90deg,var(--azul),var(--azul-m))' }} />
                  </div>
                  <div className="quorum-info"><span>{a.avance}% de avance</span></div>
                  <div style={{ fontSize: 10.5, color: 'var(--g5)', marginTop: 6 }}>{a.detalle}</div>
                </div>
              )
            })}
          </>
        )}

        {tab === 'proyectos' && (
          <>
            <div className="msj-sys">🔧 Proyectos con obra o gasto activo — vista para el Comité de Vigilancia</div>
            {ACUERDOS.filter(a => a.estado === 'en_proceso' || a.estado === 'vencido').map(a => (
              <div key={a.folio} className="tarjeta borde-azul">
                <div className="tarjeta-titulo">{a.titulo}</div>
                <div className="tarjeta-sub">Presupuesto: {a.monto} · Folio {a.folio}</div>
                <div className="quorum-barra">
                  <div className="quorum-fill" style={{ width: `${a.avance}%` }} />
                </div>
                <div className="quorum-info"><span>{a.avance}% completado</span><span style={{ color: a.estado === 'vencido' ? 'var(--rojo)' : 'var(--g5)' }}>{a.estado === 'vencido' ? '⚠ Sin avance reciente' : 'En obra'}</span></div>
              </div>
            ))}
            <div className="msj-sys legal">Los proyectos completados quedan archivados en Acuerdos de Asamblea ✓</div>
          </>
        )}
      </CuerpoScroll>
      <div className="nota-firma" style={{ padding: '10px 0' }}>📁 Auditoría continua IRC — información sujeta a verificación documental periódica</div>
    </>
  )
}
