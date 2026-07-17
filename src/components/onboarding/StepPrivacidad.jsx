// CONDOLEX — StepPrivacidad.jsx — Compatible con useOnboarding IRC
import { useState } from 'react'

const PERMISOS = [
  { label:'Votos en asamblea', desc:'Solo IRC conoce tu identidad. El resultado público nunca incluye nombres.', tag:'Anónimo total', tagClass:'ob-tag-anon' },
  { label:'Quejas y reportes', desc:'IRC sabe quién eres para garantizar seriedad. El infractor y la comunidad nunca lo ven.', tag:'Anónimo público', tagClass:'ob-tag-anon' },
  { label:'Tu identidad real', desc:'Solo accesible por el administrador de IRC para verificación y trazabilidad jurídica.', tag:'Solo IRC', tagClass:'ob-tag-irc' },
]

export default function StepPrivacidad({ datos, onAceptar, onAtras, cargando }) {
  const [aceptado, setAceptado] = useState(false)

  return (
    <div className="ob-panel">
      <h2 className="ob-panel-title">Política de privacidad IRC</h2>
      <p className="ob-panel-desc">
        Antes de emitir tu certificado, confirma que entiendes cómo IRC maneja
        tu identidad dentro de CONDOLEX.
      </p>

      {PERMISOS.map((p, i) => (
        <div key={i} className="ob-perm-row">
          <div>
            <div className="ob-perm-label">{p.label}</div>
            <div className="ob-perm-desc">{p.desc}</div>
          </div>
          <span className={`ob-tag ${p.tagClass}`}>{p.tag}</span>
        </div>
      ))}

      <div className="ob-privacy-box" style={{marginTop:'1rem'}}>
        <p>
          Tu certificado será emitido por <strong>IRC CONDOLEX CA</strong>.
          Tiene validez contractual plena conforme al Reglamento Interno del condominio
          y a la Ley de Firma Electrónica Avanzada de Quintana Roo. Vigencia: 1 año renovable.
        </p>
      </div>

      <div
        style={{display:'flex',alignItems:'flex-start',gap:10,margin:'1rem 0',cursor:'pointer'}}
        onClick={()=>setAceptado(!aceptado)}
      >
        <div style={{
          width:18,height:18,borderRadius:4,flexShrink:0,marginTop:2,
          border:`2px solid ${aceptado?'var(--azul)':'var(--color-border)'}`,
          background:aceptado?'var(--azul)':'transparent',
          display:'flex',alignItems:'center',justifyContent:'center',
          transition:'all 0.15s',color:'white',fontSize:12,fontWeight:700
        }}>
          {aceptado && '✓'}
        </div>
        <span style={{fontSize:13,color:'var(--color-text)',lineHeight:1.5}}>
          He leído y acepto la política de privacidad de IRC. Entiendo cómo se maneja
          mi identidad dentro de CONDOLEX y autorizo la emisión de mi certificado digital.
        </span>
      </div>

      <div className="ob-btn-row">
        <button className="ob-btn-back" onClick={onAtras} disabled={cargando}>← Atrás</button>
        <button
          className="ob-btn-primary"
          onClick={onAceptar}
          disabled={!aceptado||cargando}
          style={{opacity:!aceptado?0.5:1}}
        >
          {cargando ? '⏳ Generando certificado…' : '🔐 Aceptar y obtener certificado'}
        </button>
      </div>
    </div>
  )
}
