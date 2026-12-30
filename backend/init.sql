-- PavON™ Denial Control Room OS — Policy-Anchored AI Appeal Engine Schema
-- Target: PostgreSQL 16 + pgvector

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================================
-- 1. Payer Policies Registry (Commercial Medical Policies + CMS LCDs/Articles)
-- =============================================================================
CREATE TABLE IF NOT EXISTS payer_policies (
    policy_uuid     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payer_id        TEXT NOT NULL,
    policy_number   TEXT NOT NULL,
    policy_title    TEXT NOT NULL,
    jurisdiction    TEXT NOT NULL DEFAULT 'NATIONAL',
    effective_date  DATE NOT NULL,
    expiration_date DATE NOT NULL DEFAULT DATE '2099-12-31',
    source_url      TEXT,
    ingested_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_payer_policy_version UNIQUE (payer_id, policy_number, effective_date),
    CONSTRAINT chk_policy_date_range CHECK (expiration_date >= effective_date)
);

CREATE INDEX IF NOT EXISTS idx_payer_policies_lookup
    ON payer_policies (payer_id, effective_date, expiration_date);

-- =============================================================================
-- 2. Section-Aware Policy Chunks (Hybrid Vector + Full-Text Search)
-- =============================================================================
CREATE TABLE IF NOT EXISTS policy_chunks (
    chunk_id        BIGSERIAL PRIMARY KEY,
    policy_uuid     UUID NOT NULL REFERENCES payer_policies(policy_uuid) ON DELETE CASCADE,
    payer_id        TEXT NOT NULL,
    jurisdiction    TEXT NOT NULL DEFAULT 'NATIONAL',
    cpt_codes       TEXT[] NOT NULL DEFAULT '{}',
    effective_date  DATE NOT NULL,
    expiration_date DATE NOT NULL DEFAULT DATE '2099-12-31',
    policy_number   TEXT NOT NULL,
    section_heading TEXT NOT NULL DEFAULT '',
    chunk_text      TEXT NOT NULL,
    embedding       vector(1536) NOT NULL,
    fts             tsvector GENERATED ALWAYS AS (
        to_tsvector('english', COALESCE(section_heading, '') || ' ' || COALESCE(chunk_text, ''))
    ) STORED
);

-- HNSW cosine similarity index for semantic retrieval
CREATE INDEX IF NOT EXISTS idx_policy_chunks_embedding_hnsw
    ON policy_chunks USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);

-- GIN full-text index for lexical BM25/ts_rank retrieval
CREATE INDEX IF NOT EXISTS idx_policy_chunks_fts_gin
    ON policy_chunks USING gin (fts);

-- GIN array index for exact CPT/HCPCS pre-filtering
CREATE INDEX IF NOT EXISTS idx_policy_chunks_cpt_gin
    ON policy_chunks USING gin (cpt_codes);

-- Composite B-tree index for payer + date-of-service pre-filtering
CREATE INDEX IF NOT EXISTS idx_policy_chunks_payer_dates
    ON policy_chunks (payer_id, effective_date, expiration_date);

-- =============================================================================
-- 3. Saved Appeals Audit & Workflow Log
-- =============================================================================
CREATE TABLE IF NOT EXISTS appeals_log (
    appeal_id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id                  TEXT NOT NULL,
    payer_id                  TEXT NOT NULL,
    cpt_code                  TEXT NOT NULL,
    date_of_service           DATE NOT NULL,
    carc_code                 TEXT NOT NULL,
    status                    TEXT NOT NULL DEFAULT 'Draft'
        CHECK (status IN ('Draft', 'Approved', 'Submitted')),
    appeal_strategy           TEXT NOT NULL DEFAULT '',
    hybrid_confidence_score   NUMERIC(4, 3) NOT NULL DEFAULT 0.000
        CHECK (hybrid_confidence_score >= 0.000 AND hybrid_confidence_score <= 1.000),
    retrieved_policy_numbers  TEXT[] NOT NULL DEFAULT '{}',
    policy_criteria_checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
    missing_evidence_flags    JSONB NOT NULL DEFAULT '[]'::jsonb,
    appeal_letter_markdown    TEXT NOT NULL DEFAULT '',
    reviewer_notes            TEXT DEFAULT '',
    encryption_key_version    TEXT NOT NULL DEFAULT 'v1',
    record_hmac               TEXT DEFAULT '',
    audit_actor               TEXT DEFAULT 'system',
    submitted_at              TIMESTAMPTZ,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_appeals_log_claim_cpt_carc UNIQUE (claim_id, cpt_code, carc_code)
);

CREATE INDEX IF NOT EXISTS idx_appeals_log_status_updated
    ON appeals_log (status, updated_at DESC);

CREATE OR REPLACE FUNCTION set_appeals_log_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    IF NEW.status = 'Submitted' AND NEW.submitted_at IS NULL THEN
        NEW.submitted_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_appeals_log_updated_at ON appeals_log;
CREATE TRIGGER trg_appeals_log_updated_at
    BEFORE UPDATE ON appeals_log
    FOR EACH ROW
    EXECUTE FUNCTION set_appeals_log_updated_at();
