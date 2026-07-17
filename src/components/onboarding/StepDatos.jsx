// CONDOLEX — StepDatos.jsx — Compatible con useOnboarding IRC

const CONDOMINIOS = ['Residencial Las Palmas','Villa Arrecifes','Altabrisa Tulum','Paseo del Mar','Condo Xcaret','Jardines Akumal']

export default function StepDatos({ datos, onCambio, onSiguiente, cargando }) {
  const completo = datos.nombre && datos.apellidos && datos.email && datos.condominio && datos.unidad
  const handleSubmit = (e) => { e.preventDefault(); if (completo && !cargando) onSiguiente() }

  return (
    <div className="ob-panel">
      <h2 className="ob-panel-title">Tus datos de registro</h2>
      <p className="ob-panel-desc">
        Esta información será verificada por IRC contra la escritura constitutiva del condominio.
        Tu identidad solo será conocida por IRC — ante los demás condóminos siempre aparecerás como anónimo.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="ob-field-row">
          <div className="ob-field">
            <label>Nombre(s) *</label>
            <input className="form-input" placeholder="Tu nombre" value={datos.nombre||''} onChange={e=>onCambio('nombre',e.target.value)} required />
          </div>
          <div className="ob-field">
            <label>Apellidos *</label>
            <input className="form-input" placeholder="Tus apellidos" value={datos.apellidos||''} onChange={e=>onCambio('apellidos',e.target.value)} required />
          </div>
        </div>
        <div className="ob-field">
          <label>Correo electrónico *</label>
          <input className="form-input" type="email" placeholder="tu@correo.com" value={datos.email||''} onChange={e=>onCambio('email',e.target.value)} required />
        </div>
        <div className="ob-field">
          <label>Condominio *</label>
          <select className="form-select" value={datos.condominio||''} onChange={e=>onCambio('condominio',e.target.value)} required>
            <option value="">Selecciona tu condominio</option>
            {CONDOMINIOS.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="ob-field-row">
          <div className="ob-field">
            <label>Número de unidad *</label>
            <input className="form-input" placeholder="Ej. Casa 14-B" value={datos.unidad||''} onChange={e=>onCambio('unidad',e.target.value)} required />
          </div>
          <div className="ob-field">
            <label>Número de escritura <span style={{fontWeight:400,opacity:0.6}}>(opcional)</span></label>
            <input className="form-input" placeholder="Ej. 12,345" value={datos.numEscritura||''} onChange={e=>onCambio('numEscritura',e.target.value)} />
          </div>
        </div>
        <div className="ob-privacy-box" style={{marginBottom:'1rem'}}>
          <p><strong>Privacidad:</strong> Estos datos son verificados por IRC exclusivamente para emitir tu certificado digital. Nunca se comparten con otros condóminos.</p>
        </div>
        <div className="ob-btn-row">
          <span className="ob-footer-note">* Campos obligatorios</span>
          <button className="ob-btn-next" type="submit" disabled={!completo||cargando}>
            {cargando ? 'Verificando…' : 'Continuar →'}
          </button>
        </div>
      </form>
    </div>
  )
}
