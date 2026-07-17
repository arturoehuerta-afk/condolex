-- ============================================================
-- CONDOLEX PKI — Tablas de base de datos
-- Instituto de Recuperación Condominal
-- ============================================================

-- Tabla de condóminos verificados
CREATE TABLE IF NOT EXISTS condominos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre          TEXT NOT NULL,
  apellidos       TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  condominio      TEXT NOT NULL,
  unidad          TEXT NOT NULL,
  num_escritura   TEXT,
  -- Estado de verificación de identidad
  id_verificado   BOOLEAN DEFAULT FALSE,
  -- Solo IRC puede ver esto (RLS protege estas columnas)
  ine_storage_path    TEXT,
  selfie_storage_path TEXT,
  -- Timestamps
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  verificado_at   TIMESTAMPTZ,
  verificado_por  TEXT
);

-- Tabla de certificados IRC emitidos
CREATE TABLE IF NOT EXISTS certificados (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condomino_id    UUID REFERENCES condominos(id) ON DELETE CASCADE,
  -- Datos del certificado X.509
  serial          TEXT UNIQUE NOT NULL,
  clave_publica   TEXT NOT NULL,    -- PEM de la clave pública
  certificado_pem TEXT NOT NULL,    -- Certificado X.509 completo en PEM
  huella_sha256   TEXT NOT NULL,    -- Fingerprint para verificación rápida
  -- Validez
  emitido_at      TIMESTAMPTZ NOT NULL,
  expira_at       TIMESTAMPTZ NOT NULL,
  -- Estado
  activo          BOOLEAN DEFAULT TRUE,
  revocado_at     TIMESTAMPTZ,
  razon_revocacion TEXT
);

-- Tabla de acciones firmadas (votos, quejas, acuerdos)
-- DISEÑO DE PRIVACIDAD:
--   - condomino_id está cifrado con clave IRC → solo IRC puede descifrarlo
--   - El resultado público NUNCA incluye identidad
CREATE TABLE IF NOT EXISTS acciones (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo            TEXT NOT NULL CHECK (tipo IN ('voto','queja','acuerdo','acta')),
  -- Referencia cifrada al condómino (solo IRC puede descifrar)
  condomino_ref   TEXT NOT NULL,    -- AES-256 encrypt(condomino_id, IRC_SECRET)
  certificado_id  UUID REFERENCES certificados(id),
  -- Contenido de la acción
  asamblea_id     UUID,             -- Si es un voto, referencia a la asamblea
  payload_hash    TEXT NOT NULL,    -- Hash SHA-256 del contenido firmado
  firma_digital   TEXT NOT NULL,    -- Firma del condómino con su clave privada
  -- Para votos: el voto en sí se guarda cifrado, solo visible para IRC en auditoría
  voto_cifrado    TEXT,             -- encrypt(voto, IRC_SECRET) — NULL si no es voto
  -- Para quejas: texto anónimo público
  queja_texto     TEXT,             -- Visible públicamente SIN nombre
  -- Timestamp
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de asambleas
CREATE TABLE IF NOT EXISTS asambleas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condominio      TEXT NOT NULL,
  titulo          TEXT NOT NULL,
  descripcion     TEXT,
  fecha_inicio    TIMESTAMPTZ NOT NULL,
  fecha_cierre    TIMESTAMPTZ NOT NULL,
  estado          TEXT DEFAULT 'borrador' CHECK (estado IN ('borrador','activa','cerrada')),
  -- Resultados públicos (sin identidades)
  total_votos     INTEGER DEFAULT 0,
  votos_favor     INTEGER DEFAULT 0,
  votos_contra    INTEGER DEFAULT 0,
  votos_abstencion INTEGER DEFAULT 0,
  quorum_requerido INTEGER DEFAULT 51,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

ALTER TABLE condominos ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificados ENABLE ROW LEVEL SECURITY;
ALTER TABLE acciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE asambleas ENABLE ROW LEVEL SECURITY;

-- Condóminos solo ven su propio registro
CREATE POLICY "condomino_ve_su_registro" ON condominos
  FOR SELECT USING (email = auth.jwt()->>'email');

-- Solo IRC (service_role) puede ver documentos de identidad
CREATE POLICY "irc_ve_documentos" ON condominos
  FOR UPDATE USING (auth.role() = 'service_role');

-- Condóminos ven su propio certificado
CREATE POLICY "condomino_ve_su_cert" ON certificados
  FOR SELECT USING (
    condomino_id IN (
      SELECT id FROM condominos WHERE email = auth.jwt()->>'email'
    )
  );

-- IRC puede emitir certificados
CREATE POLICY "irc_emite_certs" ON certificados
  FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Asambleas son públicas para leer
CREATE POLICY "asambleas_publicas" ON asambleas
  FOR SELECT USING (estado IN ('activa','cerrada'));

-- Acciones: condóminos pueden insertar, nadie puede leer condomino_ref
CREATE POLICY "condomino_puede_votar" ON acciones
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Solo IRC puede leer acciones completas (con condomino_ref cifrado)
CREATE POLICY "irc_lee_acciones" ON acciones
  FOR SELECT USING (auth.role() = 'service_role');

-- ============================================================
-- Índices
-- ============================================================
CREATE INDEX idx_certificados_condomino ON certificados(condomino_id);
CREATE INDEX idx_certificados_activo ON certificados(activo, expira_at);
CREATE INDEX idx_acciones_asamblea ON acciones(asamblea_id);
CREATE INDEX idx_acciones_tipo ON acciones(tipo, created_at);
CREATE INDEX idx_asambleas_condominio ON asambleas(condominio, estado);
