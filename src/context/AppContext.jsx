import { createContext, useContext, useState } from 'react'

const AppContext = createContext()
export const useApp = () => useContext(AppContext)

const TOPICS_INIT = [
  { id:1, titulo:'Calle interior zona poniente oscura de noche', desc:'La falta de iluminación entre las 20:00 y las 6:00 es un riesgo real. Tres incidentes de tropiezos en dos meses.', estado:'deliberacion', interes:34, comentarios:18, dias:'hace 8 días', autor:'C12', categoria:'problema', comments:[{av:'C3',txt:'Confirmo. Mi esposa tropezó la semana pasada.',time:'hace 6 días'},{av:'C11',txt:'Ya somos varios afectados. Urge solución.',time:'hace 4 días'},{av:'C7',txt:'Las luminarias solares serían más económicas, sin costo mensual de CFE.',time:'hace 2 días'}] },
  { id:2, titulo:'Propuesta: área de reciclaje en zona de contenedores', desc:'Separar residuos reduciría la cuota de recolección y mejoraría la imagen del condominio.', estado:'foro', interes:19, comentarios:7, dias:'hace 4 días', autor:'C3', categoria:'propuesta', comments:[{av:'C15',txt:'Muy buena idea. En mi trabajo ya lo hacemos.',time:'hace 3 días'}] },
  { id:3, titulo:'Acceso de proveedores sin registro — puerta norte', desc:'El guardia no registra entradas. He visto personas desconocidas entrar sin identificarse.', estado:'foro', interes:11, comentarios:4, dias:'hace 3 días', autor:'C21', categoria:'seguridad', comments:[{av:'C9',txt:'Deberíamos exigir bitácora de accesos.',time:'hace 2 días'}] },
  { id:4, titulo:'Ruido excesivo casa 8-A — varios fines de semana', desc:'Música a volumen alto después de la medianoche. Ya son tres ocasiones en el mismo mes.', estado:'queja', interes:27, comentarios:14, dias:'hace 5 días', autor:'C5', categoria:'queja', comments:[{av:'C16',txt:'El sábado pasado no pude dormir.',time:'hace 4 días'}] },
  { id:5, titulo:'Votación: luminarias zona poniente', desc:'La deliberación cerró con 3 propuestas. Votación abierta hasta el 24 de mayo.', estado:'votacion', interes:38, comentarios:6, dias:'hace 1 día', autor:'Sistema', categoria:'votacion', comments:[] },
  { id:6, titulo:'Reparación barda perimetral sur — reporte de avance', desc:'La obra fue aprobada en abril. Avance semanal publicado por el administrador.', estado:'resuelto', interes:16, comentarios:9, dias:'hace 6 días', autor:'Admin', categoria:'obra', comments:[{av:'Admin',txt:'Semana 1 completada. Materiales en sitio.',time:'hace 5 días'}] },
]

const VOTACION = {
  id:5, titulo:'Luminarias zona poniente', cierre:'24 mayo 2026', participantes:31, total:44,
  opciones:[
    {id:'A',label:'Luminarias LED solares en 5 puntos',desc:'Sin costo eléctrico mensual. Inversión $18,000.',votos:52},
    {id:'B',label:'Extensión de red eléctrica existente',desc:'Mayor consumo mensual. Inversión $9,500.',votos:31},
    {id:'C',label:'Sensores de movimiento en accesos clave',desc:'Activación bajo demanda. Inversión $7,200.',votos:17},
  ]
}

const QUEJAS_INIT = [
  {id:1,folio:'QJ-2026-089',titulo:'Ruido excesivo casa 8-A',categoria:'ruido',carril:'ambos',estado:'escalada',fecha:'9 may 2026',infracciones:3},
  {id:2,folio:'QJ-2026-085',titulo:'Basura fuera de contenedores',categoria:'basura',carril:'reglamento',estado:'apercibimiento',fecha:'5 may 2026',infracciones:1},
  {id:3,folio:'QJ-2026-078',titulo:'Mascota sin correa en área común',categoria:'mascotas',carril:'reglamento',estado:'resuelto',fecha:'28 abr 2026',infracciones:1},
]

const ACTAS_INIT = [
  {id:1,folio:'AV-2026-008',titulo:'Resolución: barda perimetral sur',fecha:'3 abr 2026',tipo:'extraordinaria',estado:'protocolizada',participantes:38,resultado:'Aprobado · 78% indiviso'},
  {id:2,folio:'AV-2026-006',titulo:'Presupuesto anual 2026',fecha:'15 ene 2026',tipo:'ordinaria',estado:'protocolizada',participantes:41,resultado:'Aprobado · 82% indiviso'},
  {id:3,folio:'AV-2025-012',titulo:'Adopción plataforma CONDOLEX',fecha:'10 jun 2025',tipo:'extraordinaria',estado:'archivo',participantes:39,resultado:'Aprobado · 89% indiviso'},
]

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [topics, setTopics] = useState(TOPICS_INIT)
  const [myInterests, setMyInterests] = useState(new Set())
  const [miVoto, setMiVoto] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [quejas] = useState(QUEJAS_INIT)
  const [actas] = useState(ACTAS_INIT)

  const login = (email, nombre, rol='condomino') => {
    setUser({ email, nombre, rol, condo:'C7', casa:'Casa 14-B', indiviso:2.3 })
  }
  const logout = () => setUser(null)

  const toggleInterest = (topicId) => {
    const ya = myInterests.has(topicId)
    setMyInterests(prev => { const n=new Set(prev); ya?n.delete(topicId):n.add(topicId); return n })
    setTopics(prev => prev.map(t => t.id===topicId ? {...t, interes: ya?t.interes-1:t.interes+1} : t))
  }

  const addComment = (topicId, texto) => {
    setTopics(prev => prev.map(t => t.id===topicId
      ? {...t, comentarios:t.comentarios+1, comments:[...(t.comments||[]), {av:'C7',txt:texto,time:'ahora'}]}
      : t
    ))
  }

  const addTopic = (datos) => {
    const nuevo = {...datos, id:Date.now(), interes:1, comentarios:0, dias:'ahora', autor:user?.condo||'C7', estado:'foro', comments:[]}
    setTopics(prev => [nuevo, ...prev])
  }

  const votar = (opcionId) => setMiVoto(opcionId)

  return (
    <AppContext.Provider value={{
      user, login, logout,
      topics, myInterests, toggleInterest, addComment, addTopic,
      votacion:VOTACION, miVoto, votar,
      quejas, actas,
      sidebarOpen, setSidebarOpen,
    }}>
      {children}
    </AppContext.Provider>
  )
}
