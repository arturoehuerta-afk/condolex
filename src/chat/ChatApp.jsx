import { ChatProvider, useChat } from './ChatContext'
import RoomList from './RoomList'
import { ForoRoom, VotacionesRoom, AsambleaRoom } from './rooms/GobernanzaRooms'
import { QuejasRoom } from './rooms/QuejasRoom'
import { CumplimientoRoom } from './rooms/CumplimientoRoom'
import { MiUnidadRoom } from './rooms/MiUnidadRoom'
import { CuentaRoom, AdminRoom, SosRoom } from './rooms/OtrasRooms'
import './chat.css'

function PanelChat() {
  const { salaActiva } = useChat()
  const salas = {
    foro: <ForoRoom />,
    votaciones: <VotacionesRoom />,
    asamblea: <AsambleaRoom />,
    quejas: <QuejasRoom />,
    cumplimiento: <CumplimientoRoom />,
    'mi-unidad': <MiUnidadRoom />,
    cuenta: <CuentaRoom />,
    admin: <AdminRoom />,
    sos: <SosRoom />,
  }
  return (
    <div className={`panel-chat ${!salaActiva ? 'oculto' : ''}`}>
      {salaActiva ? salas[salaActiva] : (
        <div className="chat-vacio">
          <img src="/brand/emblema.png" alt="" className="chat-vacio-emblema" />
          <div className="chat-vacio-logo">CONDOLEX</div>
          <div>Selecciona una sala para comenzar</div>
          <div style={{ fontSize: 11 }}>🔒 Tu firma digital está activa — todo lo que envíes queda certificado</div>
        </div>
      )}
    </div>
  )
}

export default function ChatApp() {
  return (
    <ChatProvider>
      <div className="chat-app">
        <RoomList />
        <PanelChat />
      </div>
    </ChatProvider>
  )
}
