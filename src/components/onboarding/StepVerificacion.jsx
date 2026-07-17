// CONDOLEX — StepVerificacion.jsx — Compatible con useOnboarding IRC
import { useState } from 'react'

function ZonaCarga({ label, desc, campo, archivo, onArchivo }) {
  const [drag, setDrag] = useState(false)
  const handleFile = (file) => { if (file) onArchivo(campo, file) }
  return (
    <div
      className={`ob-upload-zone ${archivo ? 'uploaded' : ''}`}
      style={{borderColor: drag ? 'var(--azul-m)' : undefined}}
      onDragOver={e=>{e.preventDefault();setDrag(true)}}
      onDragLeave={()=>setDrag(false)}
      onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0])}}
      onClick={()=>document.getElementById(`file-${campo}`).click()}
    >
      <input id={`file-${campo}`} type="file" accept="image/jpeg,image/png,application/pdf" style={{display:'none'}} onChange={e=>handleFile(e.target.files[0])} />
      <div className="ob-upload-icon">{archivo ? '✓' : '↑'}</div>
      <div className="ob-upload-label">
        <strong>{archivo ? (archivo.name||'Archivo cargado') : label}</strong>
        {!archivo && desc}
      </div>
    </div>
  )
}

export default function StepVerificacion({ archivos, onArchivo, onSiguiente, onAtras, cargando }) {
  const completo = archivos.ine && archivos.selfie
  return (
    <div className="ob-panel">
      <h2 className="ob-panel-title">Verificación de identidad</h2>
      <p className="ob-panel-desc">
        IRC necesita verificar que eres el titular de la unidad.
        Los documentos se almacenan cifrados y no son accesibles para otros condóminos.
        Verificación en máximo 24 horas.
      </p>
      <div className="ob-upload-row">
        <ZonaCarga label="INE — ambos lados" desc="Foto clara mostrando frente y reverso. JPG, PNG o PDF." campo="ine" archivo={archivos.ine} onArchivo={onArchivo} />
        <ZonaCarga label="Selfie con tu INE" desc="Foto tuya sosteniendo tu INE junto a tu cara." campo="selfie" archivo={archivos.selfie} onArchivo={onArchivo} />
      </div>
      <div className="ob-privacy-box">
        <p><strong>Seguridad:</strong> Tus documentos se suben cifrados al servidor privado de IRC bajo el bucket <code>verificacion-identidad</code>. Solo el administrador de IRC puede acceder a ellos. Nunca se comparten con otros condóminos.</p>
      </div>
      <div className="ob-btn-row">
        <button className="ob-btn-back" onClick={onAtras} disabled={cargando}>← Atrás</button>
        <button className="ob-btn-next" onClick={onSiguiente} disabled={!completo||cargando}>
          {cargando ? 'Subiendo archivos…' : 'Continuar →'}
        </button>
      </div>
    </div>
  )
}
