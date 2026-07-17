// Generador de documentos CONDOLEX
// Produce un PDF real, descargable, con hash SHA-256 auténtico del contenido.
//
// IMPORTANTE — estado legal real:
// - El PDF es real y descargable ✓
// - El hash SHA-256 es real, calculado sobre el contenido exacto del documento ✓
// - La fecha/hora es real, tomada del dispositivo ✓
// - El "sello NOM-151" y la firma electrónica avanzada del condómino AÚN NO
//   están integrados con un Prestador de Servicios de Certificación (PSC)
//   acreditado. Hasta que eso se conecte, este documento sirve como
//   constancia interna con hash verificable, pero no tiene el mismo peso
//   probatorio que un documento sellado por un PSC como Cincel o Signatic.

import jsPDF from 'jspdf'

/** Calcula SHA-256 real del contenido usando Web Crypto API */
export async function calcularHash(contenido) {
  const encoder = new TextEncoder()
  const data = encoder.encode(contenido)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/** Genera folio único con formato QJ-2026-XXX / AV-2026-XXX / VT-2026-XXX */
export function generarFolio(prefijo) {
  const num = Math.floor(100 + Math.random() * 900)
  const año = new Date().getFullYear()
  return `${prefijo}-${año}-${num}`
}

/**
 * Genera y descarga un PDF de constancia con hash real.
 * @param {Object} datos
 * @param {string} datos.tipoDocumento - "QUEJA" | "ACTA DE ASAMBLEA" | "CONSTANCIA DE VOTACIÓN"
 * @param {string} datos.folio
 * @param {string} datos.condominio
 * @param {Object} datos.contenido - campos clave-valor a mostrar en el cuerpo
 * @param {string} datos.declarante - nombre o identificador del firmante
 * @param {string} datos.notaLegal - texto de advertencia sobre el estado del sello
 * @returns {Promise<{hash:string, folio:string, fechaISO:string}>}
 */
export async function generarConstanciaPDF({ tipoDocumento, folio, condominio, contenido, declarante, notaLegal }) {
  const fecha = new Date()
  const fechaISO = fecha.toISOString()
  const fechaLegible = fecha.toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'medium' })

  // Texto canónico que se hashea — debe ser determinístico
  const textoParaHash = [
    tipoDocumento, folio, condominio, declarante, fechaISO,
    ...Object.entries(contenido).map(([k, v]) => `${k}:${v}`),
  ].join('|')

  const hash = await calcularHash(textoParaHash)

  // ── Construcción del PDF ──
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const azul = [15, 42, 74]   // navy de marca
  const dorado = [177, 134, 65]  // dorado de marca
  const gris = [90, 90, 90]
  const rojo = [176, 58, 58]
  let y = 60

  doc.setFillColor(...azul)
  doc.rect(0, 0, 612, 70, 'F')
  doc.setFillColor(...dorado)
  doc.rect(0, 70, 612, 3, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('CONDOLEX', 40, 32)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Instituto de Recuperación Condominal', 40, 47)
  doc.text(tipoDocumento, 40, 60)

  y = 100
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text(`Folio: ${folio}`, 40, y)
  y += 20
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...gris)
  doc.text(`Condominio: ${condominio}`, 40, y); y += 15
  doc.text(`Fecha y hora de emisión: ${fechaLegible}`, 40, y); y += 15
  doc.text(`Declarante / firmante: ${declarante}`, 40, y); y += 25

  doc.setDrawColor(220, 220, 220)
  doc.line(40, y, 572, y); y += 20

  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Contenido del documento', 40, y); y += 18

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  for (const [campo, valor] of Object.entries(contenido)) {
    const lineas = doc.splitTextToSize(`${campo}: ${valor}`, 520)
    doc.text(lineas, 40, y)
    y += lineas.length * 13 + 6
    if (y > 680) { doc.addPage(); y = 60 }
  }

  y += 10
  doc.setDrawColor(220, 220, 220)
  doc.line(40, y, 572, y); y += 20

  // Bloque de integridad criptográfica
  doc.setFillColor(247, 248, 250)
  doc.rect(40, y, 532, 70, 'F')
  y += 18
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...azul)
  doc.text('INTEGRIDAD CRIPTOGRÁFICA (SHA-256)', 50, y)
  y += 14
  doc.setFont('courier', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(60, 60, 60)
  const hashPartido = doc.splitTextToSize(hash, 500)
  doc.text(hashPartido, 50, y)
  y += hashPartido.length * 10 + 8
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text('Este hash es un resumen criptográfico único del contenido de este documento en el momento', 50, y); y += 10
  doc.text('de su generación. Cualquier alteración posterior del contenido produce un hash distinto.', 50, y)

  y += 30
  // Nota legal sobre estado del sello
  doc.setFillColor(253, 240, 220)
  const notaLineas = doc.splitTextToSize(notaLegal, 500)
  doc.rect(40, y, 532, notaLineas.length * 11 + 16, 'F')
  y += 14
  doc.setTextColor(...rojo)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('⚠ AVISO SOBRE VALIDEZ LEGAL', 50, y)
  y += 12
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(120, 80, 20)
  doc.text(notaLineas, 50, y)

  // Pie de página
  doc.setFontSize(7)
  doc.setTextColor(150, 150, 150)
  doc.text('CONDOLEX · Instituto de Recuperación Condominal · Playa del Carmen, Quintana Roo', 40, 760)
  doc.text(`Documento generado electrónicamente el ${fechaLegible}`, 40, 772)

  doc.save(`${folio}.pdf`)

  return { hash, folio, fechaISO }
}

export const NOTA_LEGAL_ESTANDAR =
  'Este documento cuenta con hash criptográfico verificable generado en este dispositivo. ' +
  'El sello de tiempo con validez plena ante terceros (NOM-151-SCFI-2016) requiere la ' +
  'integración con un Prestador de Servicios de Certificación acreditado, actualmente en ' +
  'proceso de contratación por el Instituto de Recuperación Condominal. Este documento es ' +
  'una constancia interna mientras dicha integración se completa.'
