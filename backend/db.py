"""PostgreSQL 16 + pgvector AsyncConnectionPool & Filtered Hybrid RRF Retrieval."""

from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import date
from typing import Any

from pgvector.psycopg import register_vector_async
from psycopg import AsyncConnection
from psycopg.rows import dict_row
from psycopg_pool import AsyncConnectionPool


DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://dcr_user:dcr_password@localhost:5432/denial_control_room",
)

_pool: AsyncConnectionPool | None = None


async def _configure_connection(conn: AsyncConnection[Any]) -> None:
    """Register pgvector codec on every newly opened pooled connection."""
    await register_vector_async(conn)


async def init_db_pool() -> AsyncConnectionPool:
    """Initialize and open the shared psycopg3 AsyncConnectionPool."""
    global _pool
    if _pool is None:
        _pool = AsyncConnectionPool(
            conninfo=DATABASE_URL,
            min_size=int(os.getenv("DB_POOL_MIN_SIZE", "2")),
            max_size=int(os.getenv("DB_POOL_MAX_SIZE", "12")),
            configure=_configure_connection,
            kwargs={"row_factory": dict_row},
            open=False,
        )
        await _pool.open(wait=True)
    return _pool


async def close_db_pool() -> None:
    """Gracefully close the connection pool on shutdown."""
    global _pool
    if _pool is not None:
        await _pool.close()
        _pool = None


def get_db_pool() -> AsyncConnectionPool:
    if _pool is None:
        raise RuntimeError("Database pool has not been initialized.")
    return _pool


@dataclass(frozen=True)
class RetrievedPolicyChunk:
    chunk_id: int
    policy_uuid: str
    payer_id: str
    policy_number: str
    policy_title: str
    jurisdiction: str
    effective_date: date
    expiration_date: date
    section_heading: str
    chunk_text: str
    rrf_score: float
    semantic_rank: int | None
    lexical_rank: int | None


_HYBRID_RRF_SQL = """
WITH filtered_pool AS (
    SELECT
        pc.chunk_id,
        pc.policy_uuid,
        pc.payer_id,
        pc.policy_number,
        pp.policy_title,
        pc.jurisdiction,
        pc.effective_date,
        pc.expiration_date,
        pc.section_heading,
        pc.chunk_text,
        pc.embedding,
        pc.fts
    FROM policy_chunks pc
    INNER JOIN payer_policies pp ON pp.policy_uuid = pc.policy_uuid
    WHERE pc.payer_id = %(payer_id)s
      AND pc.cpt_codes @> ARRAY[%(cpt_code)s::text]
      AND pc.effective_date <= %(dos)s
      AND pc.expiration_date >= %(dos)s
      AND (pc.jurisdiction = 'NATIONAL' OR pc.jurisdiction = %(jurisdiction)s)
),
semantic_candidates AS (
    SELECT
        chunk_id,
        ROW_NUMBER() OVER (ORDER BY embedding <=> %(query_embedding)s::vector ASC) AS semantic_rank
    FROM filtered_pool
    ORDER BY embedding <=> %(query_embedding)s::vector ASC
    LIMIT 25
),
lexical_candidates AS (
    SELECT
        chunk_id,
        ROW_NUMBER() OVER (
            ORDER BY ts_rank_cd(fts, websearch_to_tsquery('english', %(lexical_query)s)) DESC
        ) AS lexical_rank
    FROM filtered_pool
    WHERE fts @@ websearch_to_tsquery('english', %(lexical_query)s)
    ORDER BY ts_rank_cd(fts, websearch_to_tsquery('english', %(lexical_query)s)) DESC
    LIMIT 25
),
fused AS (
    SELECT
        COALESCE(s.chunk_id, l.chunk_id) AS chunk_id,
        s.semantic_rank,
        l.lexical_rank,
        (
            COALESCE(1.0 / (60.0 + s.semantic_rank), 0.0)
            + COALESCE(1.0 / (60.0 + l.lexical_rank), 0.0)
        ) AS rrf_score
    FROM semantic_candidates s
    FULL OUTER JOIN lexical_candidates l ON s.chunk_id = l.chunk_id
)
SELECT
    fp.chunk_id,
    fp.policy_uuid::text AS policy_uuid,
    fp.payer_id,
    fp.policy_number,
    fp.policy_title,
    fp.jurisdiction,
    fp.effective_date,
    fp.expiration_date,
    fp.section_heading,
    fp.chunk_text,
    f.rrf_score::double precision AS rrf_score,
    f.semantic_rank::int AS semantic_rank,
    f.lexical_rank::int AS lexical_rank
FROM fused f
INNER JOIN filtered_pool fp ON fp.chunk_id = f.chunk_id
ORDER BY f.rrf_score DESC, fp.chunk_id ASC
LIMIT %(top_k)s;
"""


async def search_policy_chunks_rrf(
    *,
    payer_id: str,
    cpt_code: str,
    dos: date,
    jurisdiction: str,
    query_embedding: list[float],
    lexical_query: str,
    top_k: int = 8,
) -> list[RetrievedPolicyChunk]:
    """Run hard-filtered Hybrid RRF (k=60) search with relaxed_order iterative HNSW scan."""
    pool = get_db_pool()
    async with pool.connection() as conn:
        async with conn.transaction():
            await conn.execute("SET LOCAL hnsw.iterative_scan = relaxed_order;")
            async with conn.cursor() as cur:
                await cur.execute(
                    _HYBRID_RRF_SQL,
                    {
                        "payer_id": payer_id.strip().upper(),
                        "cpt_code": cpt_code.strip().upper(),
                        "dos": dos,
                        "jurisdiction": (jurisdiction or "NATIONAL").strip().upper(),
                        "query_embedding": query_embedding,
                        "lexical_query": lexical_query.strip() or cpt_code.strip(),
                        "top_k": top_k,
                    },
                )
                rows = await cur.fetchall()

    return [
        RetrievedPolicyChunk(
            chunk_id=int(row["chunk_id"]),
            policy_uuid=str(row["policy_uuid"]),
            payer_id=str(row["payer_id"]),
            policy_number=str(row["policy_number"]),
            policy_title=str(row["policy_title"]),
            jurisdiction=str(row["jurisdiction"]),
            effective_date=row["effective_date"],
            expiration_date=row["expiration_date"],
            section_heading=str(row["section_heading"]),
            chunk_text=str(row["chunk_text"]),
            rrf_score=float(row["rrf_score"]),
            semantic_rank=row["semantic_rank"],
            lexical_rank=row["lexical_rank"],
        )
        for row in rows
    ]


def format_policy_context_xml(chunks: list[RetrievedPolicyChunk]) -> str:
    """Wrap retrieved policy excerpts in strict XML tags for grounded LLM synthesis."""
    if not chunks:
        return "<POLICY_CONTEXT></POLICY_CONTEXT>"

    parts: list[str] = ["<POLICY_CONTEXT>"]
    for chunk in chunks:
        parts.append(
            f'  <POLICY_EXCERPT policy_number="{chunk.policy_number}" '
            f'payer_id="{chunk.payer_id}" '
            f'jurisdiction="{chunk.jurisdiction}" '
            f'effective_date="{chunk.effective_date.isoformat()}" '
            f'expiration_date="{chunk.expiration_date.isoformat()}" '
            f'section="{chunk.section_heading}" '
            f'rrf_score="{chunk.rrf_score:.5f}">\n'
            f"{chunk.chunk_text.strip()}\n"
            f"  </POLICY_EXCERPT>"
        )
    parts.append("</POLICY_CONTEXT>")
    return "\n".join(parts)
