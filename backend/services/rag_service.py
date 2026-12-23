
import logging
import os
from pathlib import Path

import chromadb
import httpx
from dotenv import load_dotenv


logger = logging.getLogger(__name__)


# Configurações
BASE_DIR = Path(__file__).resolve().parents[1]

ENV_PATH = BASE_DIR / ".env"
load_dotenv(dotenv_path=ENV_PATH)

OLLAMA_BASE_URL = os.getenv(
    "OLLAMA_BASE_URL",
    "http://localhost:11434",
).rstrip("/")

EMBEDDING_MODEL = os.getenv(
    "EMBEDDING_MODEL",
    "nomic-embed-text:latest",
).strip()

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150
TOP_K = 5
EMBEDDING_BATCH_SIZE = 32

CHROMA_DIR = BASE_DIR / "storage" / "chroma"
CHROMA_DIR.mkdir(parents=True, exist_ok=True)


# Banco vetorial persistente
chroma_client = chromadb.PersistentClient(
    path=str(CHROMA_DIR)
)

collection = chroma_client.get_or_create_collection(
    name="pdfmindia_documents",
    metadata={"hnsw:space": "cosine"},
)


def split_text(text: str) -> list[str]:
    """
    Divide o texto em trechos menores,
    preservando uma sobreposição entre eles.
    """

    words = text.split()

    if not words:
        return []

    chunks = []
    start = 0

    while start < len(words):
        end = start + CHUNK_SIZE

        chunk = " ".join(words[start:end]).strip()

        if chunk:
            chunks.append(chunk)

        if end >= len(words):
            break

        start = end - CHUNK_OVERLAP

    return chunks


async def generate_embeddings(
    texts: list[str],
) -> list[list[float]]:
    """
    Gera embeddings utilizando o modelo Nomic
    instalado no Ollama.
    """

    if not texts:
        return []

    embeddings = []

    try:
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(120.0, connect=10.0)
        ) as client:

            for start in range(0, len(texts), EMBEDDING_BATCH_SIZE):
                batch = texts[
                    start:start + EMBEDDING_BATCH_SIZE
                ]

                response = await client.post(
                    f"{OLLAMA_BASE_URL}/api/embed",
                    json={
                        "model": EMBEDDING_MODEL,
                        "input": batch,
                    },
                )

                response.raise_for_status()

                data = response.json()
                batch_embeddings = data.get("embeddings")

                if not isinstance(batch_embeddings, list):
                    raise RuntimeError(
                        "O Ollama não retornou embeddings válidos."
                    )

                if len(batch_embeddings) != len(batch):
                    raise RuntimeError(
                        "A quantidade de embeddings retornada "
                        "pelo Ollama é diferente da quantidade solicitada."
                    )

                if any(
                    not isinstance(embedding, list)
                    or not embedding
                    or not all(
                        isinstance(value, (int, float))
                        for value in embedding
                    )
                    for embedding in batch_embeddings
                ):
                    raise RuntimeError(
                        "O Ollama retornou embeddings em formato inválido."
                    )

                embeddings.extend(batch_embeddings)

        logger.info(
            "Embeddings gerados com sucesso: %s textos.",
            len(embeddings),
        )

        return embeddings

    except httpx.ConnectError as error:
        logger.exception("Não foi possível conectar ao Ollama.")

        raise RuntimeError(
            "Não foi possível conectar ao Ollama. "
            "Verifique se o serviço está em execução."
        ) from error

    except httpx.TimeoutException as error:
        logger.exception("Tempo limite excedido ao gerar embeddings.")

        raise RuntimeError(
            "O Ollama demorou demais para gerar os embeddings."
        ) from error

    except httpx.HTTPStatusError as error:
        logger.exception("Erro HTTP retornado pelo Ollama.")

        raise RuntimeError(
            f"O Ollama retornou um erro HTTP: "
            f"{error.response.status_code}."
        ) from error


async def index_document(
    document_id: int,
    pages: list[dict],
) -> int:
    """
    Divide as páginas do PDF em chunks,
    gera embeddings e armazena no ChromaDB.
    """

    chunks = []
    metadatas = []
    ids = []

    for page_data in pages:
        page_number = page_data["page"]
        page_text = page_data["text"]

        page_chunks = split_text(page_text)

        for chunk_index, chunk in enumerate(page_chunks):
            chunks.append(chunk)

            metadatas.append({
                "document_id": str(document_id),
                "page": page_number,
                "chunk_index": chunk_index,
            })

            ids.append(
                f"doc_{document_id}_page_{page_number}_chunk_{chunk_index}"
            )

    if not chunks:
        logger.warning(
            "Documento %s não possui conteúdo para indexação.",
            document_id,
        )
        return 0

    # Gera os novos embeddings antes de alterar a indexação existente.
    embeddings = await generate_embeddings(chunks)

    if len(embeddings) != len(chunks):
        raise RuntimeError(
            "A quantidade de embeddings não corresponde "
            "à quantidade de chunks."
        )

    # Adiciona ou atualiza os novos chunks.
    collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas,
    )

    # Identifica e remove chunks antigos que não existem
    # mais na nova indexação.
    existing = collection.get(
        where={"document_id": str(document_id)},
        include=[],
    )

    new_ids = set(ids)

    stale_ids = [
        existing_id
        for existing_id in existing["ids"]
        if existing_id not in new_ids
    ]

    if stale_ids:
        collection.delete(ids=stale_ids)

        logger.info(
            "Chunks antigos removidos do documento %s: %s.",
            document_id,
            len(stale_ids),
        )

    logger.info(
        "Documento %s indexado com %s chunks.",
        document_id,
        len(chunks),
    )

    return len(chunks)


async def search_document(
    document_id: int,
    question: str,
    top_k: int = TOP_K,
) -> list[dict]:
    """
    Busca os trechos mais relevantes de um documento
    para responder a uma pergunta.
    """

    if not question or not question.strip():
        return []

    if top_k < 1:
        raise ValueError(
            "O número de resultados da busca deve ser maior que zero."
        )

    document_filter = {
        "document_id": str(document_id)
    }

    existing = collection.get(
        where=document_filter,
        include=[],
    )

    total_chunks = len(existing["ids"])

    if total_chunks == 0:
        logger.info(
            "Nenhum conteúdo indexado encontrado para o documento %s.",
            document_id,
        )
        return []

    query_embeddings = await generate_embeddings(
        [question.strip()]
    )

    results = collection.query(
        query_embeddings=query_embeddings,
        n_results=min(top_k, total_chunks),
        where=document_filter,
        include=[
            "documents",
            "metadatas",
            "distances",
        ],
    )

    retrieved_chunks = []

    documents = results["documents"][0]
    metadatas = results["metadatas"][0]
    distances = results["distances"][0]

    for text, metadata, distance in zip(
        documents,
        metadatas,
        distances,
    ):
        retrieved_chunks.append({
            "text": text,
            "page": metadata["page"],
            "chunk_index": metadata["chunk_index"],
            "distance": distance,
        })

    logger.info(
        "Busca concluída para o documento %s. "
        "Trechos encontrados: %s.",
        document_id,
        len(retrieved_chunks),
    )

    return retrieved_chunks


def delete_document_index(document_id: int) -> int:
    """
    Remove do ChromaDB todos os chunks associados
    a um documento específico.
    """

    if document_id <= 0:
        raise ValueError(
            "O ID do documento deve ser maior que zero."
        )

    document_filter = {
        "document_id": str(document_id)
    }

    try:
        existing = collection.get(
            where=document_filter,
            include=[],
        )

        total_chunks = len(existing["ids"])

        if total_chunks == 0:
            logger.info(
                "Nenhum vetor encontrado para o documento %s.",
                document_id,
            )
            return 0

        collection.delete(
            where=document_filter
        )

        logger.info(
            "Documento %s removido do ChromaDB. "
            "Chunks excluídos: %s.",
            document_id,
            total_chunks,
        )

        return total_chunks

    except Exception:
        logger.exception(
            "Erro ao remover a indexação do documento %s.",
            document_id,
        )
        raise
