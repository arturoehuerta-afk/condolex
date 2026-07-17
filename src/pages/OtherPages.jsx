import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { AlertTriangle, FileText, DollarSign, CheckCircle, Clock, XCircle } from 'lucide-react'

// ── QUEJAS ──────────────────────────────────────────────────────────
export function QuejasPage() {
  const { quejas, user } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ categoria:'ruido', titulo:'', desc:'', lugar:'', fecha:'', evidencia:false, buenafe:false })
  const [sent, setSent] = useState(false)

  const estadoTag = (e) => {
    const map = { escalada:'tag-queja', apercibimiento:'tag-deliberacion', resuelto:'tag-resuelto', pendiente:'tag-foro' }
    const lbl = { escalada:'Escalada', apercibimiento:'Apercibimiento', resuelto:'Resuelto', pendiente:'Pendiente' }
    return <span className={`tag ${map[e]||'tag-foro'}`}>{lbl[e]||e}</span>
  }

  const handleSend = (e) => {
    e.preventDefault()
    if (!form.titulo || !form.lugar || !form.fecha || !form.buenafe) return
    setSent(true)
    setTimeout(() => { setSent(false); setShowForm(false); setForm({ categoria:'ruido', titulo:'', desc:'', lugar:'', fecha:'', evidencia:false, buenafe:false }) }, 3000)
  }

  if (showForm) return (
    <div className="page-content">
      <div className="page-header">
        <div><div className="page-title">Nueva queja formal</div><div className="page-subtitle">Cumple los 5 requisitos para que sea admitida</div></div>
        <button className="btn btn-sm" onClick={()=>setShowForm(false)}>← Volver</button>
      </div>
      {sent && <div className="alert alert-success">✓ Queja registrada con tu firma electrónica. Folio: QJ-2026-{Math.floor(Math.random()*900+100)}</div>}
      <form onSubmit={handleSend}>
        <div className="card">
          <div className="form-group">
            <label className="form-label">1. Categoría *</label>
            <select className="form-select" value={form.categoria} onChange={e=>setForm({...form,categoria:e.target.value})}>
              <option value="ruido">Ruido fuera de horario</option>
              <option value="basura">Manejo inadecuado de basura</option>
              <option value="obras">Obras sin autorización</option>
              <option value="mascotas">Mascotas sin control</option>
              <option value="estacionamiento">Estacionamiento indebido</option>
              <option value="daño">Daño a propiedad ajena</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">2. Título de la queja *</label>
            <input className="form-input" placeholder="Describe el hecho en una línea" value={form.titulo} onChange={e=>setForm({...form,titulo:e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">3. Descripción estructurada</label>
            <textarea className="form-textarea" placeholder="Hechos concretos. Sin opiniones ni calificativos sobre personas." value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Lugar exacto *</label>
              <input className="form-input" placeholder="Ej. Casa 8-A, área frontal" value={form.lugar} onChange={e=>setForm({...form,lugar:e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Fecha y hora *</label>
              <input className="form-input" type="datetime-local" value={form.fecha} onChange={e=>setForm({...form,fecha:e.target.value})} required />
            </div>
          </div>
          <div className="form-group">
            <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer'}}>
              <input type="checkbox" checked={form.evidencia} onChange={e=>setForm({...form,evidencia:e.target.checked})} />
              <span className="form-label" style={{margin:0}}>4. Adjunté evidencia (foto, video o documento)</span>
            </label>
          </div>
          <div className="form-group">
            <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer'}}>
              <input type="checkbox" checked={form.buenafe} onChange={e=>setForm({...form,buenafe:e.target.checked})} required />
              <span className="form-label" style={{margin:0}}>5. Declaro que los hechos descritos son verídicos a mi leal saber y entender *</span>
            </label>
          </div>
          <div className="alert alert-info">Tu firma electrónica vincula legalmente esta queja a tu cuenta. La identidad del quejoso es conocida por el Administrador pero anónima ante los demás condóminos.</div>
          <button className="btn btn-primary" type="submit">Firmar y registrar queja</button>
        </div>
      </form>
    </div>
  )

  return (
    <div className="page-content">
      <div className="page-header">
        <div><div className="page-title">Quejas e infracciones</div><div className="page-subtitle">Seguimiento con dos carriles: reglamentario y civil</div></div>
        <button className="btn btn-primary" onClick={()=>setShowForm(true)}><AlertTriangle size={14}/> Nueva queja</button>
      </div>
      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">Activas</div><div className="metric-value">{quejas.filter(q=>q.estado!=='resuelto').length}</div></div>
        <div className="metric-card"><div className="metric-label">En escalada</div><div className="metric-value" style={{color:'var(--rojo)'}}>{quejas.filter(q=>q.estado==='escalada').length}</div></div>
        <div className="metric-card"><div className="metric-label">Resueltas este mes</div><div className="metric-value text-success">{quejas.filter(q=>q.estado==='resuelto').length}</div></div>
      </div>
      <div className="scroll-list">
        {quejas.map(q => (
          <div key={q.id} className="card-sm" style={{display:'flex',alignItems:'center',gap:12,cursor:'pointer'}}>
            <div style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                {estadoTag(q.estado)}
                <span style={{fontSize:11,color:'var(--g4)',fontFamily:'monospace'}}>{q.folio}</span>
              </div>
              <div style={{fontSize:14,fontWeight:500,marginBottom:3}}>{q.titulo}</div>
              <div style={{display:'flex',gap:10,fontSize:12,color:'var(--g5)'}}>
                <span>Categoría: {q.categoria}</span>
                <span>Carril: {q.carril}</span>
                <span>{q.fecha}</span>
                {q.infracciones > 1 && <span style={{color:'var(--rojo)',fontWeight:500}}>{q.infracciones} infracciones</span>}
              </div>
            </div>
            {q.estado === 'escalada' && (
              <div className="alert alert-error" style={{margin:0,padding:'6px 10px'}}>
                <span style={{fontSize:12,fontWeight:500}}>⚠ Umbral de escalada</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── ACTAS ──────────────────────────────────────────────────────────
export function ActasPage() {
  const { actas } = useApp()
  return (
    <div className="page-content">
      <div className="page-header">
        <div><div className="page-title">Actas y acuerdos</div><div className="page-subtitle">Historial con firma electrónica y sello NOM-151</div></div>
      </div>
      <div className="scroll-list">
        {actas.map(a => (
          <div key={a.id} className="card">
            <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:12,marginBottom:10}}>
              <div>
                <div style={{display:'flex',gap:8,marginBottom:6}}>
                  <span className="tag tag-votacion">{a.estado === 'protocolizada' ? 'Protocolizada' : 'Archivo'}</span>
                  <span className="tag tag-foro">{a.tipo}</span>
                  <span style={{fontSize:11,color:'var(--g4)',fontFamily:'monospace'}}>{a.folio}</span>
                </div>
                <div style={{fontSize:15,fontWeight:600,marginBottom:4}}>{a.titulo}</div>
                <div style={{display:'flex',gap:16,fontSize:12,color:'var(--g5)'}}>
                  <span>{a.fecha}</span>
                  <span>{a.participantes} condóminos firmantes</span>
                  <span style={{color:'var(--verde)',fontWeight:500}}>{a.resultado}</span>
                </div>
              </div>
              <button className="btn btn-sm">Descargar .docx</button>
            </div>
            <div style={{display:'flex',gap:8,padding:'8px 10px',background:'var(--g1)',borderRadius:'var(--r)',fontSize:11,color:'var(--g5)',fontFamily:'monospace'}}>
              <CheckCircle size={12} style={{color:'var(--verde)',flexShrink:0,marginTop:1}}/>
              Hash SHA-256 · Sello NOM-151 · Verificable en condolex.mx/verificar
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── CUOTAS ─────────────────────────────────────────────────────────
export function CuotasPage() {
  const PAGOS = [
    {mes:'Mayo 2026',monto:'$1,450',estado:'pagado'},
    {mes:'Abril 2026',monto:'$1,450',estado:'pagado'},
    {mes:'Marzo 2026',monto:'$1,450',estado:'pagado'},
    {mes:'Febrero 2026',monto:'$1,450',estado:'pagado'},
    {mes:'Enero 2026',monto:'$1,450',estado:'pagado'},
  ]
  return (
    <div className="page-content">
      <div className="page-header">
        <div><div className="page-title">Cuotas</div><div className="page-subtitle">Casa 14-B · estado de cuenta 2026</div></div>
      </div>
      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">Cuota ordinaria</div><div className="metric-value">$1,450</div><div className="metric-delta text-muted">mensual</div></div>
        <div className="metric-card"><div className="metric-label">Último pago</div><div className="metric-value">1 may</div><div className="metric-delta text-success">al corriente</div></div>
        <div className="metric-card"><div className="metric-label">Fondo de reserva</div><div className="metric-value">$84k</div><div className="metric-delta text-success">del condominio</div></div>
        <div className="metric-card"><div className="metric-label">Adeudo</div><div className="metric-value">$0</div></div>
      </div>
      <div className="card">
        <div style={{fontSize:14,fontWeight:600,marginBottom:14}}>Historial de pagos 2026</div>
        {PAGOS.map((p,i) => (
          <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:i<PAGOS.length-1?'1px solid var(--g3)':'none'}}>
            <span style={{fontSize:13,color:'var(--g6)'}}>{p.mes}</span>
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <span style={{fontSize:13,fontWeight:500}}>{p.monto}</span>
              <CheckCircle size={14} style={{color:'var(--verde)'}}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── DELIBERACION ───────────────────────────────────────────────────
export function DeliberacionPage({ onNavigate }) {
  const PROPS = [
    {id:'A',titulo:'Luminarias LED solares en 5 puntos',desc:'Sin costo eléctrico mensual. Inversión estimada $18,000. Mantenimiento mínimo.',apoyos:14,autor:'C7'},
    {id:'B',titulo:'Extensión de red eléctrica existente',desc:'Conexión a red CFE desde poste existente. Mayor consumo mensual. Inversión $9,500.',apoyos:9,autor:'C22'},
    {id:'C',titulo:'Sensores de movimiento en accesos clave',desc:'Luces con sensor en 3 puntos clave. Menor consumo. Inversión $7,200.',apoyos:6,autor:'C19'},
  ]
  const [misApoyos, setMisApoyos] = useState(new Set())
  const [comentario, setComentario] = useState('')
  const [enviado, setEnviado] = useState(false)

  const toggleApoyo = (id) => {
    setMisApoyos(prev => { const n=new Set(prev); n.has(id)?n.delete(id):n.add(id); return n })
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div><div className="page-title">Deliberación estructurada</div><div className="page-subtitle">Luminarias zona poniente · cierra 18 mayo</div></div>
        <button className="btn btn-primary" onClick={()=>onNavigate('/votacion')}>Ir a votación →</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 220px',gap:16,alignItems:'start'}}>
        <div>
          <div className="card mb-4">
            <div style={{fontSize:13,fontWeight:600,marginBottom:6}}>Resumen del problema</div>
            <p style={{fontSize:13,color:'var(--g5)',lineHeight:1.6}}>La calle interior zona poniente carece de iluminación adecuada entre las 20:00 y las 6:00 h. Se documentaron 3 incidentes de tropiezos y 1 vehículo dañado en 2 meses. El 77% del padrón expresó interés.</p>
          </div>

          <div style={{fontSize:13,fontWeight:600,marginBottom:10}}>Propuestas validadas por el Comité ({PROPS.length})</div>
          {PROPS.map(pr => (
            <div key={pr.id} className="card mb-3" style={misApoyos.has(pr.id)?{borderColor:'var(--azul)',borderWidth:1.5}:{}}>
              <div style={{display:'flex',alignItems:'flex-start',gap:10}}>
                <div style={{width:28,height:28,borderRadius:6,background:'var(--azul-c)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:13,color:'var(--azul)',flexShrink:0}}>{pr.id}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:500,marginBottom:4}}>{pr.titulo}</div>
                  <div style={{fontSize:13,color:'var(--g5)',marginBottom:8}}>{pr.desc}</div>
                  <div style={{display:'flex',alignItems:'center',gap:10}}>
                    <div className="anon-pill" style={{display:'inline-flex',alignItems:'center',gap:4,background:'var(--g1)',border:'1px solid var(--g3)',borderRadius:10,padding:'2px 8px'}}>
                      <div className="anon-dot"/><span style={{fontSize:11,color:'var(--g5)'}}>Cond. {pr.autor}</span>
                    </div>
                    <button
                      className={`btn btn-sm ${misApoyos.has(pr.id)?'btn-primary':''}`}
                      onClick={() => toggleApoyo(pr.id)}
                    >
                      {misApoyos.has(pr.id)?'✓ Apoyada':'+ Apoyar'}
                    </button>
                    <span style={{marginLeft:'auto',fontSize:12,fontWeight:500,color:'var(--azul)'}}>{misApoyos.has(pr.id)?pr.apoyos+1:pr.apoyos} apoyos</span>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="card">
            <div style={{fontSize:13,fontWeight:600,marginBottom:10}}>Agrega tu comentario</div>
            {enviado && <div className="alert alert-success">✓ Comentario registrado con tu firma electrónica</div>}
            <div style={{display:'flex',gap:8}}>
              <textarea className="form-textarea" placeholder="Comparte tu opinión sobre las propuestas…" value={comentario} onChange={e=>setComentario(e.target.value)} style={{minHeight:70,flex:1}} />
              <button className="btn btn-primary" style={{alignSelf:'flex-end'}} onClick={()=>{if(comentario.trim()){setEnviado(true);setComentario('');setTimeout(()=>setEnviado(false),3000)}}}>
                Firmar ✓
              </button>
            </div>
          </div>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card">
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>Proceso</div>
            {[
              {n:'Foro abierto',d:'2 may · completado',done:true},
              {n:'Deliberación',d:'hasta 18 may',active:true},
              {n:'Validación Comité',d:'19 may',pend:true},
              {n:'Votación',d:'20–24 may',pend:true},
              {n:'Asamblea',d:'junio',pend:true},
            ].map((s,i,arr) => (
              <div key={i} className="tl-item">
                <div className="tl-left">
                  <div className="tl-dot" style={{background:s.done?'var(--verde)':s.active?'var(--azul)':'var(--g3)'}}/>
                  {i<arr.length-1 && <div className="tl-line"/>}
                </div>
                <div className="tl-content">
                  <div className="tl-name" style={{color:s.active?'var(--azul)':'var(--negro)'}}>{s.n}</div>
                  <div className="tl-date">{s.d}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card">
            <div style={{fontSize:12,fontWeight:600,marginBottom:6}}>Participación</div>
            <div style={{fontSize:22,fontWeight:700,fontFamily:'var(--font-d)'}}>28<span style={{fontSize:13,color:'var(--g4)',fontWeight:400}}> / 44</span></div>
            <div style={{height:5,background:'var(--g3)',borderRadius:3,overflow:'hidden',margin:'6px 0'}}>
              <div style={{height:'100%',width:'64%',background:'var(--azul)',borderRadius:3}}/>
            </div>
            <div style={{fontSize:11,color:'var(--g5)'}}>64% del padrón</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── ADMIN ──────────────────────────────────────────────────────────
export function AdminPage() {
  const PADRON = [
    {condo:'C1',casa:'Casa 1-A',email:'c1@las-palmas.mx',indiviso:2.3,estado:'activo',cuota:'Al corriente'},
    {condo:'C3',casa:'Casa 3-B',email:'c3@las-palmas.mx',indiviso:2.3,estado:'activo',cuota:'Al corriente'},
    {condo:'C7',casa:'Casa 14-B',email:'c7@las-palmas.mx',indiviso:2.3,estado:'activo',cuota:'Al corriente'},
    {condo:'C8',casa:'Casa 8-A',email:'c8@las-palmas.mx',indiviso:2.3,estado:'sancion',cuota:'Adeudo $4,350'},
    {condo:'C12',casa:'Casa 12-C',email:'c12@las-palmas.mx',indiviso:2.3,estado:'activo',cuota:'Al corriente'},
  ]
  return (
    <div className="page-content">
      <div className="page-header">
        <div><div className="page-title">Panel del Administrador</div><div className="page-subtitle">Residencial Las Palmas · acceso restringido</div></div>
        <button className="btn btn-primary">+ Nuevo condómino</button>
      </div>
      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">Condóminos registrados</div><div className="metric-value">44</div></div>
        <div className="metric-card"><div className="metric-label">Con firma activa</div><div className="metric-value">41</div><div className="metric-delta text-success">93%</div></div>
        <div className="metric-card"><div className="metric-label">MRR plataforma</div><div className="metric-value">$5.7k</div></div>
        <div className="metric-card"><div className="metric-label">Morosos</div><div className="metric-value" style={{color:'var(--rojo)'}}>3</div></div>
      </div>
      <div className="card">
        <div style={{fontSize:14,fontWeight:600,marginBottom:14}}>Padrón de condóminos (muestra)</div>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
            <thead>
              <tr style={{background:'var(--g1)'}}>
                {['Cond.','Casa','Email','Indiviso','Cuota'].map(h => (
                  <th key={h} style={{padding:'8px 10px',textAlign:'left',fontWeight:500,color:'var(--g5)',borderBottom:'1px solid var(--g3)'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PADRON.map((c,i) => (
                <tr key={i} style={{borderBottom:'1px solid var(--g3)'}}>
                  <td style={{padding:'8px 10px',fontWeight:600,color:'var(--azul)'}}>{c.condo}</td>
                  <td style={{padding:'8px 10px'}}>{c.casa}</td>
                  <td style={{padding:'8px 10px',color:'var(--g5)'}}>{c.email}</td>
                  <td style={{padding:'8px 10px'}}>{c.indiviso}%</td>
                  <td style={{padding:'8px 10px'}}>
                    <span style={{fontSize:12,fontWeight:500,color:c.cuota.includes('Adeudo')?'var(--rojo)':'var(--verde)'}}>{c.cuota}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
