"""Application-Layer Cryptographic Vault for PHI & Appeal Data at Rest.

Primitives:
- Key Derivation: HKDF-SHA256 separating Encryption Key (DEK) and HMAC Integrity Key (IK)
  from DCR_MASTER_ENCRYPTION_KEY (32-byte base64url / hex / passphrase).
- Authenticated Encryption at Rest: AES-256-GCM with fresh 96-bit CSPRNG nonce per write
  and Associated Authenticated Data (AAD) binding ciphertext to (claim_id|payer_id|cpt_code)
  to prevent cross-record ciphertext swapping.
- Tamper-Evident Audit Seal: Keyed HMAC-SHA256 over canonical appeal record fields.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import logging
import os
from typing import Any

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

logger = logging.getLogger("dcr.crypto_vault")

CIPHER_PREFIX = "ENC:AES256GCM:v1:"
KEY_VERSION = os.getenv("DCR_ENCRYPTION_KEY_VERSION", "v1")

_EPHEMERAL_DEV_SEED: bytes | None = None


def _resolve_master_secret() -> tuple[bytes, bool]:
    """Load 256-bit master key from environment; generate ephemeral RAM key only for local dev."""
    global _EPHEMERAL_DEV_SEED
    raw = os.getenv("DCR_MASTER_ENCRYPTION_KEY", "").strip()
    if raw:
        # Support 64-char hex, standard/urlsafe base64, or arbitrary high-entropy passphrase
        try:
            if len(raw) == 64 and all(c in "0123456789abcdefABCDEF" for c in raw):
                return bytes.fromhex(raw), True
            padded = raw + "=" * (-len(raw) % 4)
            decoded = base64.urlsafe_b64decode(padded.encode("ascii"))
            if len(decoded) >= 32:
                return decoded[:32], True
        except Exception:
            pass
        return hashlib.sha256(raw.encode("utf-8")).digest(), True

    if _EPHEMERAL_DEV_SEED is None:
        _EPHEMERAL_DEV_SEED = os.urandom(32)
        logger.warning(
            "DCR_MASTER_ENCRYPTION_KEY not set — generated ephemeral 256-bit RAM key. "
            "Set a persistent KMS-managed key in production."
        )
    return _EPHEMERAL_DEV_SEED, False


def _derive_subkey(info: bytes) -> bytes:
    master, _ = _resolve_master_secret()
    hkdf = HKDF(
        algorithm=hashes.SHA256(),
        length=32,
        salt=b"pavon-dcr-vault-salt-v1",
        info=info,
    )
    return hkdf.derive(master)


def _get_aes_gcm() -> AESGCM:
    return AESGCM(_derive_subkey(b"dcr:appeals:aes256gcm:dek:v1"))


def _get_hmac_key() -> bytes:
    return _derive_subkey(b"dcr:appeals:hmac-sha256:integrity:v1")


def build_aad(claim_id: str, payer_id: str, cpt_code: str) -> bytes:
    """Bind ciphertext cryptographically to its owning claim/payer/CPT tuple."""
    canonical = f"{claim_id.strip()}|{payer_id.strip().upper()}|{cpt_code.strip().upper()}"
    return canonical.encode("utf-8")


def encrypt_field(plaintext: str, *, aad: bytes) -> str:
    """Encrypt UTF-8 text using AES-256-GCM with fresh 96-bit nonce."""
    if not plaintext:
        return ""
    if plaintext.startswith(CIPHER_PREFIX):
        return plaintext
    nonce = os.urandom(12)
    ct = _get_aes_gcm().encrypt(nonce, plaintext.encode("utf-8"), aad)
    b64_nonce = base64.urlsafe_b64encode(nonce).decode("ascii")
    b64_ct = base64.urlsafe_b64encode(ct).decode("ascii")
    return f"{CIPHER_PREFIX}{b64_nonce}:{b64_ct}"


def decrypt_field(stored: str, *, aad: bytes) -> str:
    """Decrypt AES-256-GCM ciphertext; transparently passes through legacy plaintext rows."""
    if not stored:
        return ""
    if not stored.startswith(CIPHER_PREFIX):
        return stored
    body = stored[len(CIPHER_PREFIX) :]
    b64_nonce, b64_ct = body.split(":", 1)
    nonce = base64.urlsafe_b64decode(b64_nonce.encode("ascii"))
    ct = base64.urlsafe_b64decode(b64_ct.encode("ascii"))
    plain = _get_aes_gcm().decrypt(nonce, ct, aad)
    return plain.decode("utf-8")


def encrypt_json_payload(data: Any, *, aad: bytes) -> dict[str, Any]:
    """Wrap JSONB arrays/objects inside an AES-256-GCM encrypted JSON envelope."""
    serialized = json.dumps(data, separators=(",", ":"), sort_keys=True)
    return {
        "__encrypted__": True,
        "alg": "AES-256-GCM",
        "v": KEY_VERSION,
        "ciphertext": encrypt_field(serialized, aad=aad),
    }


def decrypt_json_payload(stored: Any, *, aad: bytes, default: Any) -> Any:
    """Decrypt JSONB envelope if encrypted; otherwise return legacy JSON value."""
    if isinstance(stored, dict) and stored.get("__encrypted__") is True and isinstance(
        stored.get("ciphertext"), str
    ):
        plain = decrypt_field(stored["ciphertext"], aad=aad)
        return json.loads(plain) if plain else default
    if stored is None:
        return default
    return stored


def compute_record_hmac(
    *,
    claim_id: str,
    payer_id: str,
    cpt_code: str,
    carc_code: str,
    status: str,
    letter_plaintext: str,
    reviewer_notes: str,
) -> str:
    """Compute tamper-evident HMAC-SHA256 seal over the canonical appeal record."""
    canonical = json.dumps(
        {
            "claim_id": claim_id.strip(),
            "payer_id": payer_id.strip().upper(),
            "cpt_code": cpt_code.strip().upper(),
            "carc_code": carc_code.strip().upper(),
            "status": status,
            "letter_sha256": hashlib.sha256((letter_plaintext or "").encode("utf-8")).hexdigest(),
            "notes_sha256": hashlib.sha256((reviewer_notes or "").encode("utf-8")).hexdigest(),
        },
        separators=(",", ":"),
        sort_keys=True,
    ).encode("utf-8")
    return hmac.new(_get_hmac_key(), canonical, hashlib.sha256).hexdigest()


def verify_record_hmac(
    expected_hmac: str | None,
    *,
    claim_id: str,
    payer_id: str,
    cpt_code: str,
    carc_code: str,
    status: str,
    letter_plaintext: str,
    reviewer_notes: str,
) -> bool:
    if not expected_hmac:
        return False
    actual = compute_record_hmac(
        claim_id=claim_id,
        payer_id=payer_id,
        cpt_code=cpt_code,
        carc_code=carc_code,
        status=status,
        letter_plaintext=letter_plaintext,
        reviewer_notes=reviewer_notes,
    )
    return hmac.compare_digest(expected_hmac, actual)


def get_crypto_posture_summary() -> dict[str, Any]:
    """Return non-secret cryptographic posture telemetry for security audits."""
    _, configured_from_env = _resolve_master_secret()
    return {
        "at_rest_cipher": "AES-256-GCM (96-bit CSPRNG nonce + Claim/Payer/CPT AAD)",
        "key_derivation": "HKDF-SHA256 (separate DEK & HMAC keys)",
        "integrity_seal": "HMAC-SHA256 tamper-evident record seal",
        "key_version": KEY_VERSION,
        "master_key_configured": configured_from_env,
        "phi_in_memory_only": True,
        "temp_storage_mode": "RAM tmpfs (0600 + zero-overwrite wipe)",
    }
