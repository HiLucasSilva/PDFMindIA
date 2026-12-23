
import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session

from database import get_db
from models import Document
from providers.gemini_provider import GeminiUnavailableError
from schemas.chat import ChatRequest
from services.chat_service import generate_answer


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/api/documents",
    tags=["Chat"],
)


# ========================================
# CONVERSAR COM DOCUMENTO
# ========================================

@router.post(
    "/{document_id}/chat",
    summary="Conversar com um documento",
    description=(
        "Responde perguntas utilizando o conteúdo do PDF "
        "recuperado pelo sistema RAG."
    ),
)
async def chat_with_document(
    document_id: Annotated[int, Path(gt=0)],
    request: ChatRequest,
    db: Session = Depends(get_db),
):
    """
    Responde perguntas utilizando o conteúdo indexado do PDF.
    """

    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Documento não encontrado.",
        )

    question = request.question

    try:
        result = await generate_answer(
            document_id=document_id,
            question=question,
        )

        return {
            "document_id": document_id,
            "question": question,
            **result,
        }

    except GeminiUnavailableError:
        logger.exception(
            "Gemini indisponível ao responder no chat."
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "O serviço Gemini está temporariamente indisponível."
            ),
        )

    except RuntimeError:
        logger.exception(
            "Falha nos provedores de IA ao responder no chat."
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Os serviços de inteligência artificial estão "
                "temporariamente indisponíveis."
            ),
        )

    except Exception:
        logger.exception(
            "Erro ao processar pergunta do documento %s.",
            document_id,
        )

        raise HTTPException(
            status_code=500,
            detail="Não foi possível processar sua pergunta.",
        )
