// ============================================================
// CONDOLEX — OnboardingFlow.jsx
// Flujo completo de registro de identidad digital IRC
// ============================================================

import { useOnboarding } from "../../hooks/useOnboarding";
import StepDatos from "./StepDatos";
import StepVerificacion from "./StepVerificacion";
import StepPrivacidad from "./StepPrivacidad";
import StepCertificado from "./StepCertificado";
import "./onboarding.css";

const PASOS = [
  { num: 1, label: "Datos" },
  { num: 2, label: "Verificación" },
  { num: 3, label: "Privacidad" },
  { num: 4, label: "Certificado" },
];

export default function OnboardingFlow({ onCompletado }) {
  const onboarding = useOnboarding();
  const { paso } = onboarding;

  return (
    <div className="ob-wrap">
      {/* Header IRC */}
      <div className="ob-header">
        <div className="ob-logo">IRC</div>
        <div>
          <p className="ob-title">CONDOLEX — Registro de identidad digital</p>
          <p className="ob-sub">Instituto de Recuperación Condominal</p>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="ob-steps" role="navigation" aria-label="Progreso del registro">
        {PASOS.map((p, idx) => (
          <div key={p.num} className="ob-step-item">
            <div className="ob-step-col">
              <div
                className={`ob-step-num ${
                  p.num < paso ? "done" : p.num === paso ? "active" : ""
                }`}
                aria-current={p.num === paso ? "step" : undefined}
              >
                {p.num < paso ? "✓" : p.num}
              </div>
              <span className="ob-step-label">{p.label}</span>
            </div>
            {idx < PASOS.length - 1 && (
              <div className={`ob-step-line ${p.num < paso ? "done" : ""}`} />
            )}
          </div>
        ))}
      </div>

      {/* Error global */}
      {onboarding.error && (
        <div className="ob-error" role="alert">
          {onboarding.error}
        </div>
      )}

      {/* Pasos */}
      {paso === 1 && (
        <StepDatos
          datos={onboarding.datos}
          onCambio={onboarding.actualizarDato}
          onSiguiente={onboarding.siguientePaso1}
          cargando={onboarding.cargando}
        />
      )}
      {paso === 2 && (
        <StepVerificacion
          archivos={onboarding.archivos}
          onArchivo={onboarding.actualizarArchivo}
          onSiguiente={onboarding.siguientePaso2}
          onAtras={() => onboarding.setPaso(1)}
          cargando={onboarding.cargando}
        />
      )}
      {paso === 3 && (
        <StepPrivacidad
          datos={onboarding.datos}
          onAceptar={onboarding.solicitarCertificado}
          onAtras={() => onboarding.setPaso(2)}
          cargando={onboarding.cargando}
        />
      )}
      {paso === 4 && (
        <StepCertificado
          certificado={onboarding.certificado}
          datos={onboarding.datos}
          onDescargarClave={onboarding.descargarClavePrivada}
          onEntrar={onCompletado}
        />
      )}
    </div>
  );
}
