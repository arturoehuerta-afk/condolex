import { useState, useRef, useEffect } from 'react'
import { useChat } from './ChatContext'

export function CabeceraChat({ icono, iconoBg, titulo, subtitulo, color = 'var(--azul)' }) {
  const { setSalaActiva } = useChat()
  return (
    <div className="chat-cabecera" style={{ background: color }}>
      <button className="chat-volver" onClick={() => setSalaActiva(null)}>‹</button>
      <div className="chat-cab-av" style={{ background: iconoBg }}>{icono}</div>
      <div className="chat-cab-titulo">
        <b>{titulo}</b>
        <span>{subtitulo}</span>
      </div>
    </div>
  )
}

export function Mensaje({ m, extra }) {
  if (m.tipo === 'sys') return <div className="msj-sys">{m.texto}</div>
  if (m.tipo === 'sys-legal') return <div className="msj-sys legal" dangerouslySetInnerHTML={{ __html: m.texto }} />
  if (m.tipo === 'sys-rojo') return <div className="msj-sys rojo">{m.texto}</div>
  return (
    <div className={`msj ${m.tipo === 'mio' ? 'msj-mio' : 'msj-otro'}`}>
      {m.autor && <div className="msj-autor" style={{ color: m.color || 'var(--azul)' }}>{m.autor}</div>}
      {m.texto}
      {m.adjunto && (
        <div className="adjunto">
          <div className="adjunto-icono">{m.adjunto.icono}</div>
          <div className="adjunto-info"><b>{m.adjunto.nombre}</b><span>{m.adjunto.detalle}</span></div>
        </div>
      )}
      {extra}
      <div className="msj-meta">
        {m.hora} {m.sello && <span className="sello">✓✓</span>}
      </div>
    </div>
  )
}

export function BarraEscribir({ onEnviar, placeholder = 'Escribe tu mensaje…', color = 'var(--azul)', nota = '🔒 Todo lo que envías se firma automáticamente con tu certificado IRC' }) {
  const [texto, setTexto] = useState('')
  const enviar = () => {
    if (!texto.trim()) return
    onEnviar(texto.trim())
    setTexto('')
  }
  return (
    <>
      <div className="chat-escribir">
        <input
          value={texto}
          onChange={e => setTexto(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && enviar()}
          placeholder={placeholder}
        />
        <button className="btn-enviar" style={{ background: color }} onClick={enviar}>➤</button>
      </div>
      <div className="nota-firma">{nota}</div>
    </>
  )
}

export function CuerpoScroll({ children }) {
  const ref = useRef(null)
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight })
  return <div className="chat-mensajes" ref={ref}>{children}</div>
}
