// ============================================================
// CONDOLEX — StepCertificado.jsx
// Paso 4: Muestra el certificado IRC emitido y permite
// descargar la clave privada del condómino
// ============================================================

import { useState } from "react";
import { ShieldCheck, Download, LogIn, Copy, Check } from "lucide-react";

export default function StepCertificado({ certificado, datos, onDescargarClave, onEntrar }) {
  const [claveDescargada, setClaveDescargada] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const handleDescargar = () => {
    onDescargarClave();
    setClaveDescargada(true);
  };

  const handleCopiarHuella = () => {
    navigator.clipboard.writeText(certificado?.huella || "");
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const formatearFecha = (iso) =>
    iso ? new Date(iso).toLocaleDateString("es-MX", {
      day: "numeric", month: "long", year: "numeric"
    }) : "—";

  return (
    <div className="ob-panel">
      {/* Ícono de éxito */}
      <div className="ob-success-icon" aria-hidden="true">
        <ShieldCheck size={28} />
      </div>

      <h2 className="ob-panel-title" style={{ textAlign: "center" }}>
        Identidad digital activada
      </h2>
      <p className="ob-panel-desc" style={{ textAlign: "center" }}>
        Tu certificado IRC ha sido emitido. Ya puedes votar, firmar acuerdos y enviar quejas en CONDOLEX.
      </p>

      {/* Tarjeta del certificado */}
      <div className="ob-cert-card">
        <div className="ob-cert-badge">
          <ShieldCheck size={12} />
          <span>Certificado IRC válido</span>
        </div>

        <div className="ob-cert-rows">
          <div className="ob-cert-row">
            <span className="ob-cert-key">Titular</span>
            <span className="ob-cert-val">
              {certificado?.titular || `${datos.nombre} ${datos.apellidos}`}
            </span>
          </div>
          <div className="ob-cert-row">
            <span className="ob-cert-key">Unidad</span>
            <span className="ob-cert-val">
              {certificado?.unidad || `${datos.condominio} · ${datos.unidad}`}
            </span>
          </div>
          <div className="ob-cert-row">
            <span className="ob-cert-key">Emitido por</span>
            <span className="ob-cert-val">IRC CONDOLEX CA</span>
          </div>
          <div className="ob-cert-row">
            <span className="ob-cert-key">Vigencia</span>
            <span className="ob-cert-val">
              {formatearFecha(certificado?.emitidoAt)} → {formatearFecha(certificado?.expiraAt)}
            </span>
          </div>
          <div className="ob-cert-row">
            <span className="ob-cert-key">Votos</span>
            <span className="ob-cert-val">
              <span className="ob-tag ob-tag-anon">Anónimo total</span>
            </span>
          </div>
          <div className="ob-cert-row">
            <span className="ob-cert-key">Quejas</span>
            <span className="ob-cert-val">
              <span className="ob-tag ob-tag-anon">Anónimo público</span>
            </span>
          </div>
        </div>

        {/* Huella digital */}
        <div className="ob-fingerprint-wrap">
          <div className="ob-fingerprint" title="Huella SHA-256 de tu certificado">
            {certificado?.huella || "—"}
          </div>
          <button
            className="ob-copy-btn"
            onClick={handleCopiarHuella}
            title="Copiar huella"
            aria-label="Copiar huella del certificado"
          >
            {copiado ? <Check size={12} /> : <Copy size={12} />}
          </button>
        </div>
      </div>

      {/* Descarga de clave privada */}
      <div className="ob-download-box">
        <p className="ob-download-title">Guarda tu clave privada</p>
        <p className="ob-download-desc">
          Tu clave privada es única e intransferible. CONDOLEX la guarda en este browser,
          pero te recomendamos descargarla como respaldo en un lugar seguro.
        </p>
        <button className="ob-btn-download" onClick={handleDescargar}>
          <Download size={14} />
          Descargar clave privada (.key)
        </button>
        {claveDescargada && (
          <p className="ob-download-ok">
            ✓ Clave descargada. Guárdala en un lugar seguro (no en la nube).
          </p>
        )}
      </div>

      {/* Botón de entrada */}
      <div className="ob-btn-row">
        <span className="ob-footer-note">
          Emitido por Instituto de Recuperación Condominal
        </span>
        <button className="ob-btn-primary" onClick={onEntrar}>
          <LogIn size={14} />
          Entrar a CONDOLEX
        </button>
      </div>
    </div>
  );
}
