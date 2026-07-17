// ============================================================
// CONDOLEX — crypto.js
// Generación de claves RSA en el browser del condómino
// usando Web Crypto API nativa (sin dependencias externas)
//
// PRINCIPIO DE PRIVACIDAD:
//   La clave PRIVADA nunca sale del browser del condómino.
//   Solo la clave PÚBLICA se envía al servidor IRC para
//   que la CA la firme y emita el certificado.
// ============================================================

/**
 * Genera un par de claves RSA-2048 en el browser del condómino.
 * La clave privada queda en memoria (o IndexedDB si se persiste).
 * Solo la clave pública se comparte con IRC.
 */
export async function generarParDeClaves() {
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,   // extractable — necesitamos exportar la clave pública
    ["sign", "verify"]
  );

  return keyPair;
}

/**
 * Exporta la clave pública en formato PEM para enviar a IRC.
 */
export async function exportarClavePublicaPEM(publicKey) {
  const exported = await window.crypto.subtle.exportKey("spki", publicKey);
  const exportedBase64 = btoa(String.fromCharCode(...new Uint8Array(exported)));
  const pemLines = exportedBase64.match(/.{1,64}/g).join("\n");
  return `-----BEGIN PUBLIC KEY-----\n${pemLines}\n-----END PUBLIC KEY-----`;
}

/**
 * Exporta la clave privada en formato PEM para guardarla localmente.
 * ADVERTENCIA: Solo el condómino debe tener acceso a este archivo.
 */
export async function exportarClavePrivadaPEM(privateKey) {
  const exported = await window.crypto.subtle.exportKey("pkcs8", privateKey);
  const exportedBase64 = btoa(String.fromCharCode(...new Uint8Array(exported)));
  const pemLines = exportedBase64.match(/.{1,64}/g).join("\n");
  return `-----BEGIN PRIVATE KEY-----\n${pemLines}\n-----END PRIVATE KEY-----`;
}

/**
 * Firma un documento/voto con la clave privada del condómino.
 * Retorna la firma en Base64 que puede verificarse con el certificado IRC.
 */
export async function firmarDocumento(privateKey, contenido) {
  const datos = new TextEncoder().encode(
    typeof contenido === "string" ? contenido : JSON.stringify(contenido)
  );

  const firma = await window.crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    privateKey,
    datos
  );

  return btoa(String.fromCharCode(...new Uint8Array(firma)));
}

/**
 * Verifica una firma con la clave pública del certificado IRC.
 * Usado por CONDOLEX para validar votos y quejas.
 */
export async function verificarFirma(publicKey, contenido, firmaBase64) {
  const datos = new TextEncoder().encode(
    typeof contenido === "string" ? contenido : JSON.stringify(contenido)
  );

  const firmaBytes = Uint8Array.from(atob(firmaBase64), c => c.charCodeAt(0));

  return window.crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    firmaBytes,
    datos
  );
}

/**
 * Calcula el hash SHA-256 de un contenido.
 * Usado para generar el payload_hash antes de firmar.
 */
export async function calcularHash(contenido) {
  const datos = new TextEncoder().encode(
    typeof contenido === "string" ? contenido : JSON.stringify(contenido)
  );
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", datos);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Guarda la clave privada en IndexedDB del browser.
 * Esto permite que el condómino no necesite importarla cada vez.
 * La clave queda en el browser, NO en el servidor.
 */
export async function guardarClavePrivadaLocal(privateKey, email) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("condolex-irc-keys", 1);

    request.onupgradeneeded = (e) => {
      e.target.result.createObjectStore("claves", { keyPath: "email" });
    };

    request.onsuccess = (e) => {
      const db = e.target.result;
      const tx = db.transaction("claves", "readwrite");
      tx.objectStore("claves").put({ email, privateKey });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    };

    request.onerror = () => reject(request.error);
  });
}

/**
 * Recupera la clave privada del browser (IndexedDB).
 */
export async function recuperarClavePrivadaLocal(email) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("condolex-irc-keys", 1);

    request.onsuccess = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("claves")) {
        resolve(null);
        return;
      }
      const tx = db.transaction("claves", "readonly");
      const req = tx.objectStore("claves").get(email);
      req.onsuccess = () => resolve(req.result?.privateKey || null);
      req.onerror = () => reject(req.error);
    };

    request.onerror = () => reject(request.error);
  });
}
