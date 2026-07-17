import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { supabase } from '../supabase'
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'

export default function AuthPage() {
  const { login } = useApp()
  const [modo, setModo] = useState('login')
  const [form, setForm] = useState({ email:'', password:'', nombre:'', casa:'' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('Completa todos los campos requeridos.'); return }
    setLoading(true)

    try {
      if (modo === 'registro') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: { data: { nombre: form.nombre, casa: form.casa } }
        })
        if (signUpError) throw signUpError
        if (data?.user && !data.session) {
          setConfirmacion(true)
        } else if (data?.session) {
          const rol = form.email.includes('admin') ? 'admin' : 'condomino'
          login(form.email, form.nombre || form.email.split('@')[0], rol)
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        })
        if (signInError) throw signInError
        const nombre = data.user?.user_metadata?.nombre || form.email.split('@')[0]
        const rol = form.email.includes('admin') ? 'admin' : 'condomino'
        login(form.email, nombre, rol)
      }
    } catch (err) {
      if (err.message.includes('Invalid login')) setError('Correo o contraseña incorrectos.')
      else if (err.message.includes('already registered')) setError('Este correo ya está registrado. Inicia sesión.')
      else if (err.message.includes('Password')) setError('La contraseña debe tener al menos 6 caracteres.')
      else setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const demoLogin = (rol) => {
    if (rol === 'admin') login('admin@condolex.mx', 'Administrador', 'admin')
    else login('cond7@condolex.mx', 'Condómino #7', 'condomino')
  }

  if (confirmacion) return (
    <div className="auth-page">
      <div className="auth-card" style={{textAlign:'center'}}>
        <div style={{fontSize:48,marginBottom:12}}>📧</div>
        <img src="/brand/logo_full.png" alt="CONDOLEX" className="auth-logo-img" />
        <div style={{fontSize:15,fontWeight:500,color:'var(--negro)',margin:'16px 0 8px'}}>
          Confirma tu correo
        </div>
        <div style={{fontSize:13,color:'var(--g5)',lineHeight:1.6,marginBottom:20}}>
          Te enviamos un enlace de confirmación a <strong>{form.email}</strong>. 
          Ábrelo para activar tu cuenta y luego regresa aquí para ingresar.
        </div>
        <button className="btn btn-primary w-full" style={{justifyContent:'center'}} onClick={()=>{setConfirmacion(false);setModo('login')}}>
          Ya confirmé — Ingresar
        </button>
      </div>
    </div>
  )

  return (
    <div className="auth-page">
      <div className="auth-card">
        <img src="/brand/logo_full.png" alt="CONDOLEX" className="auth-logo-img" />
        <div className="auth-subtitle">
          {modo === 'login' ? 'Ingresa con tu firma electrónica' : 'Registro de nuevo condómino'}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {modo === 'registro' && (
            <div className="form-group">
              <label className="form-label">Nombre completo</label>
              <div style={{position:'relative'}}>
                <User size={14} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--g4)'}} />
                <input className="form-input" style={{paddingLeft:30}} placeholder="Tu nombre" value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} />
              </div>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <div style={{position:'relative'}}>
              <Mail size={14} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--g4)'}} />
              <input className="form-input" style={{paddingLeft:30}} type="email" placeholder="tu@email.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <div style={{position:'relative'}}>
              <Lock size={14} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--g4)'}} />
              <input className="form-input" style={{paddingLeft:30,paddingRight:36}} type={showPass?'text':'password'} placeholder={modo==='registro'?'Mínimo 6 caracteres':'Tu contraseña'} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
              <button type="button" onClick={()=>setShowPass(!showPass)} style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'var(--g4)'}}>
                {showPass ? <EyeOff size={14}/> : <Eye size={14}/>}
              </button>
            </div>
          </div>
          {modo === 'registro' && (
            <div className="form-group">
              <label className="form-label">Número de casa / unidad</label>
              <input className="form-input" placeholder="Ej. Casa 14-B" value={form.casa} onChange={e=>setForm({...form,casa:e.target.value})} />
            </div>
          )}
          <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{justifyContent:'center',marginTop:4}}>
            {loading ? 'Verificando…' : modo === 'login' ? 'Ingresar' : 'Registrarme'}
          </button>
        </form>

        <div style={{textAlign:'center',margin:'14px 0',fontSize:12,color:'var(--g4)',position:'relative'}}>
          <div style={{height:1,background:'var(--g3)',position:'absolute',top:'50%',width:'100%',left:0}} />
          <span style={{background:'white',padding:'0 10px',position:'relative'}}>o acceso demo</span>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
          <button className="btn btn-sm w-full" onClick={()=>demoLogin('condomino')} style={{justifyContent:'center',fontSize:12}}>Demo Condómino</button>
          <button className="btn btn-sm w-full" onClick={()=>demoLogin('admin')} style={{justifyContent:'center',fontSize:12}}>Demo Admin</button>
        </div>

        <div style={{textAlign:'center',marginTop:16,fontSize:13,color:'var(--g5)'}}>
          {modo === 'login' ? (
            <>¿No tienes cuenta? <button style={{background:'none',border:'none',color:'var(--azul)',cursor:'pointer',fontWeight:500}} onClick={()=>setModo('registro')}>Regístrate</button></>
          ) : (
            <>¿Ya tienes cuenta? <button style={{background:'none',border:'none',color:'var(--azul)',cursor:'pointer',fontWeight:500}} onClick={()=>setModo('login')}>Inicia sesión</button></>
          )}
        </div>
      </div>
    </div>
  )
}
