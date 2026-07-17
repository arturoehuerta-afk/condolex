// ============================================================
// CONDOLEX — useOnboarding.js
// Hook que maneja el estado completo del flujo de onboarding
// ============================================================

import { useState, useCallback } from "react";
import { supabase } from "../supabase";
import {
  generarParDeClaves,
  exportarClavePublicaPEM,
  exportarClavePrivadaPEM,
  guardarClavePrivadaLocal,
} from "../utils/crypto";

const PASO_INICIAL = 1;

export function useOnboarding() {
  const [paso, setPaso] = useState(PASO_INICIAL);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [certificado, setCertificado] = useState(null);

  const [datos, setDatos] = useState({
    nombre: "",
    apellidos: "",
    email: "",
    condominio: "",
    unidad: "",
    numEscritura: "",
  });

  const [archivos, setArchivos] = useState({
    ine: null,
    selfie: null,
  });

  const actualizarDato = useCallback((campo, valor) => {
    setDatos(prev => ({ ...prev, [campo]: valor }));
    setError(null);
  }, []);

  const actualizarArchivo = useCallback((campo, archivo) => {
    setArchivos(prev => ({ ...prev, [campo]: archivo }));
  }, []);

  // ── Paso 1 → 2: Guardar datos básicos
  const siguientePaso1 = useCallback(async () => {
    const { nombre, apellidos, email, condominio, unidad } = datos;
    if (!nombre || !apellidos || !email || !condominio || !unidad) {
      setError("Por favor completa todos los campos obligatorios.");
      return false;
    }
    if (!email.includes("@")) {
      setError("El correo electrónico no es válido.");
      return false;
    }
    setPaso(2);
    return true;
  }, [datos]);

  // ── Paso 2 → 3: Subir documentos de identidad a Supabase Storage
  const siguientePaso2 = useCallback(async () => {
    if (!archivos.ine || !archivos.selfie) {
      setError("Por favor sube tu INE y selfie para continuar.");
      return false;
    }

    setCargando(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sesión no encontrada");

      const timestamp = Date.now();

      // Subir INE — solo accessible por service_role (IRC)
      const { error: ineError } = await supabase.storage
        .from("verificacion-identidad")
        .upload(`${user.id}/ine_${timestamp}`, archivos.ine, {
          cacheControl: "3600",
          upsert: false,
        });
      if (ineError) throw ineError;

      // Subir selfie
      const { error: selfieError } = await supabase.storage
        .from("verificacion-identidad")
        .upload(`${user.id}/selfie_${timestamp}`, archivos.selfie, {
          cacheControl: "3600",
          upsert: false,
        });
      if (selfieError) throw selfieError;

      // Registrar condómino en base de datos
      const { error: dbError } = await supabase
        .from("condominos")
        .upsert({
          email: datos.email,
          nombre: datos.nombre,
          apellidos: datos.apellidos,
          condominio: datos.condominio,
          unidad: datos.unidad,
          num_escritura: datos.numEscritura,
          ine_storage_path: `${user.id}/ine_${timestamp}`,
          selfie_storage_path: `${user.id}/selfie_${timestamp}`,
          id_verificado: false,
        });
      if (dbError) throw dbError;

      setPaso(3);
      return true;

    } catch (err) {
      setError("Error al subir documentos: " + err.message);
      return false;
    } finally {
      setCargando(false);
    }
  }, [datos, archivos]);

  // ── Paso 3 → 4: Generar claves y solicitar certificado IRC
  const solicitarCertificado = useCallback(async () => {
    setCargando(true);
    setError(null);

    try {
      // 1. Generar par de claves RSA-2048 en el browser
      const keyPair = await generarParDeClaves();

      // 2. Exportar clave pública para enviar a IRC
      const clavePublicaPEM = await exportarClavePublicaPEM(keyPair.publicKey);

      // 3. Guardar clave privada localmente (IndexedDB — nunca sale del browser)
      await guardarClavePrivadaLocal(keyPair.privateKey, datos.email);

      // 4. También exportar PEM de clave privada para que el condómino la descargue
      const clavePrivadaPEM = await exportarClavePrivadaPEM(keyPair.privateKey);

      // 5. Llamar a la Edge Function de Supabase para emitir el certificado
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/emitir-certificado`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ clavePublicaPEM }),
        }
      );

      const result = await response.json();

      if (!result.ok) {
        throw new Error(result.error || "Error al emitir el certificado");
      }

      // 6. Guardar certificado en estado para mostrarlo
      setCertificado({
        ...result.certificado,
        clavePrivadaPEM, // Para descarga local del condómino
      });

      setPaso(4);
      return true;

    } catch (err) {
      setError("Error al generar el certificado: " + err.message);
      return false;
    } finally {
      setCargando(false);
    }
  }, [datos]);

  // Descarga la clave privada como archivo .key
  const descargarClavePrivada = useCallback(() => {
    if (!certificado?.clavePrivadaPEM) return;

    const blob = new Blob([certificado.clavePrivadaPEM], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `condolex-${datos.nombre.toLowerCase()}-${datos.apellidos.toLowerCase()}.key`;
    a.click();
    URL.revokeObjectURL(url);
  }, [certificado, datos]);

  return {
    paso,
    cargando,
    error,
    datos,
    archivos,
    certificado,
    actualizarDato,
    actualizarArchivo,
    siguientePaso1,
    siguientePaso2,
    solicitarCertificado,
    descargarClavePrivada,
    setPaso,
  };
}
