import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { MessageSquare, ThumbsUp, Plus, ArrowLeft, Send, Filter } from 'lucide-react'

const TOTAL = 44
const UMBRAL = 9 // 20% de 44

const TAG_MAP = {
  foro: { label: 'Foro', cls: 'tag-foro' },
  deliberacion: { label: 'En deliberación', cls: 'tag-deliberacion' },
  votacion: { label: 'En votación', cls: 'tag-votacion' },
  queja: { label: 'Queja formal', cls: 'tag-queja' },
  resuelto: { label: 'Resuelto', cls: 'tag-resuelto' },
}

const barColor = (pct) => pct >= 50 ? 'var(--verde)' : pct >= 20 ? 'var(--azul-m)' : 'var(--g4)'

export default function ForoPage({ onNavigate }) {
  const { topics, myInterests, toggleInterest, addComment, addTopic, user } = useApp()
  const [selId, setSelId] = useState(null)
  const [filter, setFilter] = useState('todos')
  const [showNew, setShowNew] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [commentSent, setCommentSent] = useState(false)
  const [newForm, setNewForm] = useState({ titulo:'', desc:'', categoria:'problema' })
  const [newSent, setNewSent] = useState(false)

  const filtered = topics.filter(t => filter === 'todos' || t.estado === filter)
  const sel = topics.find(t => t.id === selId)

  const handleComment = () => {
    if (!newComment.trim()) return
    addComment(selId, newComment)
    setNewComment('')
    setCommentSent(true)
    setTimeout(() => setCommentSent(false), 3000)
  }

  const handleNew = (e) => {
    e.preventDefault()
    if (!newForm.titulo.trim()) return
    addTopic(newForm)
    setNewSent(true)
    setTimeout(() => { setNewSent(false); setShowNew(false); setNewForm({titulo:'',desc:'',categoria:'problema'}) }, 2000)
  }

  if (showNew) return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <div className="page-title">Publicar nuevo tema</div>
          <div className="page-subtitle">Tu nombre permanece anónimo ante los demás condóminos</div>
        </div>
        <button className="btn btn-sm" onClick={()=>setShowNew(false)}><ArrowLeft size={14}/> Volver</button>
      </div>
      {newSent && <div className="alert alert-success">✓ Tema publicado con tu firma electrónica. Los condóminos recibirán una notificación.</div>}
      <form onSubmit={handleNew}>
        <div className="card">
          <div className="form-group">
            <label className="form-label">Categoría</label>
            <select className="form-select" value={newForm.categoria} onChange={e=>setNewForm({...newForm,categoria:e.target.value})}>
              <option value="problema">Problema en área común</option>
              <option value="propuesta">Propuesta de mejora</option>
              <option value="seguridad">Seguridad</option>
              <option value="obra">Obra o mantenimiento</option>
              <option value="queja">Queja formal</option>
              <option value="pregunta">Pregunta al administrador</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Título del tema *</label>
            <input className="form-input" placeholder="Describe el asunto en una línea clara y concreta" value={newForm.titulo} onChange={e=>setNewForm({...newForm,titulo:e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Descripción</label>
            <textarea className="form-textarea" placeholder="Explica la situación con hechos concretos. Evita opiniones sobre personas." value={newForm.desc} onChange={e=>setNewForm({...newForm,desc:e.target.value})} style={{minHeight:100}} />
          </div>
          <div className="alert alert-info" style={{marginBottom:16}}>
            Al publicar confirmas que los hechos descritos son verídicos. Tu firma electrónica autentica la publicación pero tu nombre permanece anónimo ante los demás condóminos.
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-primary" type="submit"><Send size={14}/> Firmar y publicar</button>
            <button className="btn" type="button" onClick={()=>setShowNew(false)}>Cancelar</button>
          </div>
        </div>
      </form>
    </div>
  )

  if (sel) return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <span className={`tag ${TAG_MAP[sel.estado]?.cls}`}>{TAG_MAP[sel.estado]?.label}</span>
          <div className="page-title" style={{marginTop:6,fontSize:20}}>{sel.titulo}</div>
        </div>
        <button className="btn btn-sm" onClick={()=>setSelId(null)}><ArrowLeft size={14}/> Volver</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 220px',gap:16,alignItems:'start'}}>
        <div>
          <div className="card mb-4">
            <p style={{fontSize:14,color:'var(--g6)',lineHeight:1.6,marginBottom:12}}>{sel.desc}</p>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <div className="anon-pill"><div className="anon-dot"/><span style={{fontSize:11,color:'var(--g5)'}}>Cond. #{sel.autor}</span></div>
              <span style={{fontSize:11,color:'var(--g4)'}}>{sel.dias}</span>
            </div>
          </div>

          {(sel.estado === 'deliberacion' || sel.estado === 'votacion') && (
            <div className="alert alert-warn mb-4" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontSize:13}}>
                {sel.estado === 'votacion' ? '🗳 Votación abierta — tienes hasta el 24 de mayo para votar.' : '💬 En deliberación — propuestas abiertas hasta el 18 de mayo.'}
              </span>
              <button className="btn btn-sm" onClick={()=>onNavigate(sel.estado==='votacion'?'/votacion':'/deliberacion')}>Ver →</button>
            </div>
          )}

          <div className="card">
            <div style={{fontSize:13,fontWeight:600,marginBottom:12}}>Comentarios ({sel.comentarios})</div>
            <div className="scroll-list" style={{maxHeight:260,overflowY:'auto',marginBottom:12}}>
              {(sel.comments||[]).length === 0 && <div style={{fontSize:13,color:'var(--g4)'}}>Sé el primero en comentar.</div>}
              {(sel.comments||[]).map((c,i) => (
                <div key={i} className="comment">
                  <div className="comment-head">
                    <div className="anon-pill"><div className="anon-dot"/><span style={{fontSize:11,color:'var(--g5)'}}>Cond. {c.av}</span></div>
                    <span style={{fontSize:10,color:'var(--g4)'}}>{c.time}</span>
                  </div>
                  <div className="comment-text">{c.txt}</div>
                </div>
              ))}
            </div>
            {commentSent && <div className="alert alert-success" style={{marginBottom:8}}>✓ Comentario registrado con tu firma electrónica</div>}
            <div style={{display:'flex',gap:8}}>
              <textarea className="form-textarea" placeholder="Escribe tu comentario…" value={newComment} onChange={e=>setNewComment(e.target.value)} style={{minHeight:60,flex:1}} />
              <button className="btn btn-primary" style={{alignSelf:'flex-end'}} onClick={handleComment}><Send size={14}/></button>
            </div>
          </div>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card">
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>Interés de la comunidad</div>
            <div style={{fontSize:28,fontWeight:700,fontFamily:'var(--font-d)',color:'var(--negro)'}}>
              {myInterests.has(sel.id) ? sel.interes : sel.interes}
              <span style={{fontSize:14,color:'var(--g4)',fontWeight:400}}> / {TOTAL}</span>
            </div>
            <div style={{height:6,background:'var(--g3)',borderRadius:3,overflow:'hidden',margin:'8px 0'}}>
              <div style={{height:'100%',borderRadius:3,background:barColor(Math.round(sel.interes/TOTAL*100)),width:`${Math.round(sel.interes/TOTAL*100)}%`,transition:'width 0.4s'}} />
            </div>
            <div style={{fontSize:11,color:'var(--g5)',marginBottom:10}}>
              {Math.round(sel.interes/TOTAL*100)}% del padrón · umbral: 20%
              {sel.interes >= UMBRAL && <span style={{color:'var(--verde)',fontWeight:500,marginLeft:6}}>✓ Umbral superado</span>}
            </div>
            <button
              className={`btn ${myInterests.has(sel.id) ? 'btn-primary' : ''} w-full`}
              style={{justifyContent:'center'}}
              onClick={() => toggleInterest(sel.id)}
            >
              <ThumbsUp size={14}/>
              {myInterests.has(sel.id) ? 'Me importa · quitar' : 'Me importa este tema'}
            </button>
          </div>

          {sel.interes >= UMBRAL && sel.estado === 'foro' && (
            <div className="alert alert-warn">
              <div style={{fontWeight:600,marginBottom:3}}>↑ Umbral superado</div>
              <div style={{fontSize:12}}>El administrador será notificado para abrir deliberación.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <div className="page-title">Foro abierto</div>
          <div className="page-subtitle">Cualquier condómino puede plantear un tema en cualquier momento</div>
        </div>
        <button className="btn btn-primary" onClick={()=>setShowNew(true)}><Plus size={14}/> Nuevo tema</button>
      </div>

      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">Temas activos</div><div className="metric-value">{topics.filter(t=>t.estado!=='resuelto').length}</div></div>
        <div className="metric-card"><div className="metric-label">En deliberación</div><div className="metric-value">{topics.filter(t=>t.estado==='deliberacion').length}</div><div className="metric-delta" style={{color:'var(--ambar)'}}>activos</div></div>
        <div className="metric-card"><div className="metric-label">En votación</div><div className="metric-value">{topics.filter(t=>t.estado==='votacion').length}</div><div className="metric-delta text-success">abierta</div></div>
        <div className="metric-card"><div className="metric-label">Mis intereses</div><div className="metric-value">{myInterests.size}</div></div>
      </div>

      <div style={{display:'flex',gap:6,marginBottom:16,flexWrap:'wrap'}}>
        {[['todos','Todos'],['foro','Foro'],['deliberacion','Deliberación'],['votacion','Votación'],['queja','Quejas'],['resuelto','Resueltos']].map(([val,lbl]) => (
          <button key={val} className={`btn btn-sm ${filter===val?'btn-primary':''}`} onClick={()=>setFilter(val)}>{lbl}</button>
        ))}
      </div>

      <div className="scroll-list">
        {filtered.map(t => {
          const pct = Math.round(t.interes/TOTAL*100)
          const sobreUmbral = t.interes >= UMBRAL && t.estado === 'foro'
          return (
            <div
              key={t.id}
              className={`topic-card ${selId===t.id?'active':''}`}
              onClick={() => setSelId(t.id)}
              style={sobreUmbral ? {borderLeft:'3px solid var(--ambar)',borderRadius:'0 var(--rl) var(--rl) 0'} : {}}
            >
              <div style={{display:'flex',alignItems:'flex-start',gap:8,marginBottom:6}}>
                <span className={`tag ${TAG_MAP[t.estado]?.cls}`}>{TAG_MAP[t.estado]?.label}</span>
                {sobreUmbral && <span className="tag" style={{background:'var(--ambar-c)',color:'var(--ambar)'}}>↑ umbral superado</span>}
                <span style={{marginLeft:'auto',fontSize:11,color:'var(--g4)'}}>{t.dias}</span>
              </div>
              <div className="topic-title">{t.titulo}</div>
              <div className="topic-desc">{t.desc}</div>
              <div className="topic-footer">
                <div className="anon-pill" style={{display:'inline-flex',alignItems:'center',gap:4,background:'var(--g1)',border:'1px solid var(--g3)',borderRadius:10,padding:'2px 8px'}}>
                  <div className="anon-dot"/><span style={{fontSize:11,color:'var(--g5)'}}>Cond. #{t.autor}</span>
                </div>
                <span style={{fontSize:11,color:'var(--g4)'}}><MessageSquare size={12} style={{display:'inline',marginRight:3}}/>{t.comentarios}</span>
                <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:6}}>
                  <div className="interest-bar"><div className="interest-fill" style={{width:`${pct}%`,background:barColor(pct)}} /></div>
                  <span style={{fontSize:11,fontWeight:500,color:barColor(pct)}}>{t.interes}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{marginTop:16}} className="anon-pill">
        <div className="anon-dot"/>
        <span>Tu identidad es anónima para otros condóminos · Tu firma electrónica autentica cada acción</span>
      </div>
    </div>
  )
}
