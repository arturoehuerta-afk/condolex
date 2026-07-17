import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { CheckCircle, Shield } from 'lucide-react'

export default function VotacionPage() {
  const { votacion, miVoto, votar } = useApp()
  const [selOpcion, setSelOpcion] = useState(null)
  const [confirmando, setConfirmando] = useState(false)
  const [procesando, setProcesando] = useState(false)
  const [votado, setVotado] = useState(!!miVoto)
  const total = votacion.votos || 100

  const handleVotar = async () => {
    setProcesando(true)
    await new Promise(r => setTimeout(r, 1200))
    votar(selOpcion)
    setVotado(true)
    setProcesando(false)
    setConfirmando(false)
  }

  const pct = Math.round(votacion.participantes / votacion.total * 100)

  const GARANTIAS = [
    'Voto proporcional al indiviso (2.3%)',
    'Autenticidad por firma electrónica .CER',
    'Integridad garantizada — hash SHA-256',
    'No repudio certificado',
    'Sello de tiempo NOM-151',
    'Anonimato ante condóminos',
  ]

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <div className="page-title">Votación electrónica</div>
          <div className="page-subtitle">Luminarias zona poniente · cierra {votacion.cierre}</div>
        </div>
        <span className="tag tag-votacion" style={{fontSize:12}}>Abierta</span>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 220px',gap:16,alignItems:'start'}}>
        <div>
          <div className="card mb-4">
            <div style={{fontSize:14,fontWeight:600,marginBottom:6}}>Contexto de la votación</div>
            <p style={{fontSize:13,color:'var(--g5)',lineHeight:1.6}}>
              La calle interior zona poniente carece de iluminación adecuada entre las 20:00 y las 6:00 h. La deliberación cerró con 3 propuestas validadas por el Comité de Vigilancia. Selecciona la solución que prefieres.
            </p>
          </div>

          {votado ? (
            <div className="card">
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16}}>
                <CheckCircle size={20} style={{color:'var(--verde)',flexShrink:0}} />
                <div>
                  <div style={{fontSize:14,fontWeight:600,color:'var(--verde)'}}>Voto registrado con tu firma electrónica</div>
                  <div style={{fontSize:12,color:'var(--g5)',marginTop:2}}>Hash: b8e2f1...44ac · Sello NOM-151 aplicado</div>
                </div>
              </div>
              <div style={{fontSize:13,fontWeight:500,marginBottom:10}}>Resultados parciales</div>
              {votacion.opciones.map(op => (
                <div key={op.id} style={{marginBottom:10}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:4}}>
                    <span style={{fontWeight:op.id===miVoto?600:400}}>{op.id} · {op.label}</span>
                    <span style={{fontWeight:600,color:op.id===miVoto?'var(--azul)':'var(--g5)'}}>{op.votos}%</span>
                  </div>
                  <div className="vote-bar-track">
                    <div className="vote-bar-fill" style={{width:`${op.votos}%`,background:op.id===miVoto?'var(--azul)':'var(--g4)'}} />
                  </div>
                  {op.id===miVoto && <div style={{fontSize:11,color:'var(--azul)',marginTop:2}}>← Tu voto</div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="card">
              <div style={{fontSize:14,fontWeight:600,marginBottom:12}}>Selecciona una opción</div>
              {votacion.opciones.map(op => (
                <div
                  key={op.id}
                  className={`vote-option ${selOpcion===op.id?'selected':''}`}
                  onClick={() => { setSelOpcion(op.id); setConfirmando(false) }}
                >
                  <div className={`vote-radio ${selOpcion===op.id?'checked':''}`} />
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:500,marginBottom:2}}>{op.id} · {op.label}</div>
                    <div style={{fontSize:12,color:'var(--g5)'}}>{op.desc}</div>
                    <div className="vote-bar-track">
                      <div className="vote-bar-fill" style={{width:`${op.votos}%`}} />
                    </div>
                    <div style={{fontSize:11,color:'var(--g4)',marginTop:2}}>{op.votos}% de preferencia actual</div>
                  </div>
                </div>
              ))}

              {selOpcion && !confirmando && (
                <button className="btn btn-primary w-full" style={{marginTop:8,justifyContent:'center'}} onClick={()=>setConfirmando(true)}>
                  Continuar con opción {selOpcion} →
                </button>
              )}

              {confirmando && (
                <div className="alert alert-warn" style={{marginTop:8}}>
                  <div style={{fontWeight:600,marginBottom:4}}>Confirmar voto</div>
                  <div style={{fontSize:12,marginBottom:10}}>Tu voto será firmado digitalmente. Una vez emitido no puede modificarse.</div>
                  <div style={{display:'flex',gap:8}}>
                    <button className="btn btn-primary" onClick={handleVotar} disabled={procesando}>
                      {procesando ? 'Firmando…' : '✓ Firmar y emitir voto'}
                    </button>
                    <button className="btn" onClick={()=>setConfirmando(false)}>Cancelar</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card">
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>Participación</div>
            <div style={{fontSize:28,fontWeight:700,fontFamily:'var(--font-d)'}}>
              {votacion.participantes}<span style={{fontSize:14,color:'var(--g4)',fontWeight:400}}> / {votacion.total}</span>
            </div>
            <div style={{height:6,background:'var(--g3)',borderRadius:3,overflow:'hidden',margin:'6px 0'}}>
              <div style={{height:'100%',borderRadius:3,background:'var(--verde)',width:`${pct}%`,transition:'width 0.4s'}} />
            </div>
            <div style={{fontSize:11,color:'var(--g5)'}}>{pct}% del indiviso representado</div>
          </div>

          <div className="card">
            <div style={{fontSize:12,fontWeight:600,marginBottom:8}}>
              <Shield size={13} style={{display:'inline',marginRight:4,color:'var(--azul)'}}/>
              Garantías del voto
            </div>
            {GARANTIAS.map((g,i) => (
              <div key={i} style={{fontSize:12,color:'var(--g6)',display:'flex',gap:6,marginBottom:4}}>
                <span style={{color:'var(--verde)',flexShrink:0}}>✓</span>{g}
              </div>
            ))}
          </div>

          <div className="card">
            <div style={{fontSize:12,fontWeight:600,marginBottom:6}}>Próximo paso</div>
            <div style={{fontSize:12,color:'var(--g5)',lineHeight:1.5}}>Al cierre se convocará a Asamblea Extraordinaria de Validación con todos los resultados.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
