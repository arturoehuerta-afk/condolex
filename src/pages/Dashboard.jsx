import { useApp } from '../context/AppContext'
import { CheckCircle, TrendingUp, AlertTriangle, FileText } from 'lucide-react'

const ESTADO_LEGAL = [
  { label: 'Inscripción en RPP', ok: true },
  { label: 'Administrador designado', ok: true },
  { label: 'Comité de vigilancia', ok: true },
  { label: 'Reglamento actualizado', ok: true },
  { label: 'Asamblea electrónica aprobada', ok: true },
  { label: 'Padrón con firma digital', ok: true },
]

const PROXIMOS = [
  { fecha: '24 may', evento: 'Cierre votación luminarias', tipo: 'votacion' },
  { fecha: '~jun', evento: 'Asamblea extraordinaria de validación', tipo: 'asamblea' },
  { fecha: '15 jun', evento: 'Asamblea ordinaria anual', tipo: 'asamblea' },
]

export default function Dashboard({ onNavigate }) {
  const { user, topics, quejas } = useApp()
  const activos = topics.filter(t => t.estado !== 'resuelto').length
  const enVotacion = topics.filter(t => t.estado === 'votacion').length
  const qActivas = quejas.filter(q => q.estado !== 'resuelto').length

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <div className="page-title">Bienvenido, {user?.nombre}</div>
          <div className="page-subtitle">Residencial Las Palmas · 44 unidades · Playa del Carmen</div>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Participación media</div>
          <div className="metric-value">68%</div>
          <div className="metric-delta text-success">vs 18% en asambleas presenciales</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Temas activos</div>
          <div className="metric-value">{activos}</div>
          <div className="metric-delta text-muted">en la plataforma</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Votaciones abiertas</div>
          <div className="metric-value">{enVotacion}</div>
          <div className="metric-delta" style={{color:'var(--ambar)'}}>cierra 24 mayo</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Quejas activas</div>
          <div className="metric-value">{qActivas}</div>
          <div className="metric-delta text-muted">en seguimiento</div>
        </div>
      </div>

      <div className="grid-2" style={{alignItems:'start'}}>
        <div className="card">
          <div style={{fontSize:14,fontWeight:600,marginBottom:14}}>Estado jurídico del régimen</div>
          {ESTADO_LEGAL.map((item, i) => (
            <div key={i} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 0',borderBottom:i<ESTADO_LEGAL.length-1?'1px solid var(--g3)':'none'}}>
              <CheckCircle size={14} style={{color:'var(--verde)',flexShrink:0}} />
              <span style={{fontSize:13,color:'var(--g6)'}}>{item.label}</span>
            </div>
          ))}
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card">
            <div style={{fontSize:14,fontWeight:600,marginBottom:14}}>Próximos eventos</div>
            {PROXIMOS.map((ev, i) => (
              <div key={i} style={{display:'flex',gap:12,padding:'8px 0',borderBottom:i<PROXIMOS.length-1?'1px solid var(--g3)':'none'}}>
                <div style={{width:40,fontSize:11,fontWeight:600,color:'var(--azul)',flexShrink:0,paddingTop:2}}>{ev.fecha}</div>
                <div style={{fontSize:13,color:'var(--g6)',lineHeight:1.4}}>{ev.evento}</div>
              </div>
            ))}
          </div>

          <div className="card" style={{background:'var(--azul)',border:'none'}}>
            <div style={{fontSize:13,fontWeight:500,color:'white',marginBottom:6}}>Votación activa</div>
            <div style={{fontSize:12,color:'rgba(255,255,255,0.8)',marginBottom:12}}>Luminarias zona poniente · cierra 24 mayo</div>
            <button className="btn btn-sm" style={{background:'white',color:'var(--azul)',border:'none'}} onClick={()=>onNavigate('/votacion')}>
              Ir a votar →
            </button>
          </div>

          <div className="card">
            <div style={{fontSize:13,fontWeight:500,marginBottom:8}}>Accesos rápidos</div>
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {[{label:'Publicar en el foro',path:'/foro'},{label:'Ver mis quejas',path:'/quejas'},{label:'Actas y acuerdos',path:'/actas'},{label:'Mi estado de cuenta',path:'/cuotas'}].map((a,i) => (
                <button key={i} className="btn btn-sm" style={{justifyContent:'flex-start'}} onClick={()=>onNavigate(a.path)}>
                  {a.label} →
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
