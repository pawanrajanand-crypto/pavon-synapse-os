/**
 * Client-Side WebCrypto AES-256-GCM Ephemeral Session Vault & SHA-256 Integrity Engine
 *
 * Security guarantees:
 * - Generates a 256-bit AES-GCM CryptoKey with `extractable: false` held ONLY in JS RAM.
 * - Uses fresh 96-bit CSPRNG IV (`crypto.getRandomValues`) + Associated Authenticated Data (AAD)
 *   per encryption call.
 * - Because the key is non-extractable and never persisted, inspecting `sessionStorage` or
 *   browser disk cache reveals only authenticated ciphertext (`ENC_WEBCRYPTO_AES256GCM:v1:...`).
 */

const WEBCRYPTO_PREFIX = "ENC_WEBCRYPTO_AES256GCM:v1:";

let ephemeralAesKeyPromise: Promise<CryptoKey> | null = null;

function hasWebCrypto(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.crypto !== "undefined" &&
    typeof window.crypto.subtle !== "undefined"
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function getEphemeralSessionKey(): Promise<CryptoKey> {
  if (!ephemeralAesKeyPromise) {
    ephemeralAesKeyPromise = window.crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      false, // Non-extractable key strictly in volatile JS RAM
      ["encrypt", "decrypt"]
    );
  }
  return ephemeralAesKeyPromise;
}

export async function sha256Hex(input: string): Promise<string> {
  if (!hasWebCrypto()) {
    // Deterministic fallback hash only for SSR/non-crypto contexts
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }
  const encoded = new TextEncoder().encode(input);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function encryptSessionVaultJson(
  payload: unknown,
  aadLabel = "pavon-dcr-appeals-session-v1"
): Promise<string> {
  const serialized = JSON.stringify(payload);
  if (!hasWebCrypto()) {
    throw new Error("WebCrypto API unavailable — refusing to store unencrypted session data.");
  }
  const key = await getEphemeralSessionKey();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const aad = new TextEncoder().encode(aadLabel);
  const plainBytes = new TextEncoder().encode(serialized);

  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad },
    key,
    plainBytes
  );

  return `${WEBCRYPTO_PREFIX}${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(cipherBuffer))}`;
}

export async function decryptSessionVaultJson<T>(
  stored: string,
  aadLabel = "pavon-dcr-appeals-session-v1"
): Promise<T | null> {
  if (!stored || !stored.startsWith(WEBCRYPTO_PREFIX) || !hasWebCrypto()) {
    return null;
  }
  try {
    const body = stored.slice(WEBCRYPTO_PREFIX.length);
    const sepIdx = body.indexOf(":");
    if (sepIdx === -1) return null;
    const iv = base64ToBytes(body.slice(0, sepIdx));
    const ct = base64ToBytes(body.slice(sepIdx + 1));
    const aad = new TextEncoder().encode(aadLabel);
    const key = await getEphemeralSessionKey();

    const plainBuffer = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv as BufferSource, additionalData: aad as BufferSource },
      key,
      ct as BufferSource
    );
    const decoded = new TextDecoder().decode(plainBuffer);
    return JSON.parse(decoded) as T;
  } catch {
    // Key rotated across page reload or ciphertext tampered -> fail closed
    return null;
  }
}

export function isEncryptedSessionVaultBlob(raw: string | null): boolean {
  return Boolean(raw && raw.startsWith(WEBCRYPTO_PREFIX));
}
