# Configuración de Supabase para CONDOLEX

## Paso 1 — Crear proyecto en Supabase
1. Ve a https://supabase.com y crea un proyecto nuevo
2. Guarda la URL y la Anon Key

## Paso 2 — Variables de entorno
Crea un archivo `.env` en la raíz del proyecto:
```
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_CLAVE_ANONIMA
```

## Paso 3 — Base de datos PKI
En Supabase → SQL Editor, ejecuta el archivo:
`supabase/001_pki_tables.sql`

## Paso 4 — Storage
En Supabase → Storage, crear bucket:
- Nombre: `verificacion-identidad`
- Acceso: Privado (NO público)
- MIME types: image/jpeg, image/png, application/pdf

## Paso 5 — Edge Function
```bash
supabase functions deploy emitir-certificado
```

## Paso 6 — Secrets de la Edge Function
En Supabase → Settings → Edge Functions → Secrets, agregar:
- `IRC_CONDOLEX_CA_KEY` → contenido del archivo .key de IRC (de la USB VeraCrypt)
- `IRC_CONDOLEX_CA_CERT` → contenido del archivo .crt de IRC

## Paso 7 — Autenticación
En Supabase → Authentication → Providers, habilitar Email.

