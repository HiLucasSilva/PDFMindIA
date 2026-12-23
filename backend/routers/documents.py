import logging

from fastapi import APIRouter, Depends, File, HTTPException, Path, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from database import get_db
from models import Document

from schemas.document import (
    DocumentHistoryResponse,
    DocumentDetailResponse,
    DocumentSummaryResponse,
)

from services.ai_service import generate_summary

from services.document_service import (
    save_pdf,
    remove_saved_pdf,
    cleanup_saved_pdf,
    BASE_DIR,
    STORAGE_DIR,
)

from services.pdf_service import validate_pdf, extract_pdf

from services.rag_service import (
    index_document,
    delete_document_index,
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"],
)

# ========================================
# GERAR RESUMO E SALVAR DOCUMENTO
# ========================================

@router.post("/summarize", response_model=DocumentSummaryResponse)
async def summarize_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    saved_file_path = None

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Envie um arquivo PDF.",
        )

    contents = await file.read(10 * 1024 * 1024 + 1) 

    try:
        validate_pdf(contents)
        pages = extract_pdf(contents)

        full_text = "\n".join(
            page["text"] for page in pages
        )

        if not full_text.strip():
            raise HTTPException(
                status_code=422,
                detail=(
                    "Não foi possível extrair texto deste PDF. "
                    "O documento pode ser digitalizado e precisar de OCR."
                ),
            )

        result = await generate_summary(full_text)

        saved_file_path = save_pdf(contents)

        document = Document(
            filename=file.filename,
            pages_count=len(pages),
            summary=result["summary"],
            provider=result["provider"],
            model=result["model"],
            truncated=result["truncated"],
            file_path=saved_file_path,
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        indexed = False
        chunks_indexed = 0

        try:
            chunks_indexed = await index_document(
                document_id=document.id,
                pages=pages,
            )

            indexed = True

        except Exception:
            logger.exception(
                "Documento salvo, mas houve erro na indexação RAG."
            )

        logger.info(
            "Documento %s salvo com sucesso.",
            file.filename,
        )

        return {
            "id": document.id,
            "filename": document.filename,
            "pages_count": document.pages_count,
            "summary": document.summary,
            "provider": document.provider,
            "model": document.model,
            "truncated": document.truncated,
            "created_at": document.created_at,
            "indexed": indexed,
            "chunks_indexed": chunks_indexed,
        }

    except HTTPException:
        cleanup_saved_pdf(saved_file_path)
        raise

    except ValueError as error:
        cleanup_saved_pdf(saved_file_path)

        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except RuntimeError as error:
        cleanup_saved_pdf(saved_file_path)

        raise HTTPException(
            status_code=503,
            detail=str(error),
        )

    except SQLAlchemyError:
        db.rollback()
        cleanup_saved_pdf(saved_file_path)

        logger.exception("Erro ao salvar documento no banco de dados.")

        raise HTTPException(
            status_code=500,
            detail="Erro ao salvar documento.",
        )

    except Exception:
        db.rollback()
        cleanup_saved_pdf(saved_file_path)

        logger.exception("Erro inesperado ao processar documento.")

        raise HTTPException(
            status_code=500,
            detail="Erro interno ao processar documento.",
        )


# ========================================
# HISTÓRICO DE DOCUMENTOS
# ========================================

@router.get("", response_model=list[DocumentHistoryResponse])
def get_documents(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    if skip < 0 or limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Parâmetros de paginação inválidos.",
        )

    documents = (
        db.query(Document)
        .order_by(Document.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return [
        {
            "id": document.id,
            "filename": document.filename,
            "pages_count": document.pages_count,
            "provider": document.provider,
            "model": document.model,
            "truncated": document.truncated,
            "created_at": document.created_at,
        }
        for document in documents
    ]


# ========================================
# VISUALIZAR PDF ORIGINAL
# ========================================

@router.get("/{document_id}/file")
def get_document_file(
    document_id: int = Path(..., gt=0),
    db: Session = Depends(get_db),
):
    document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Documento não encontrado.",
        )

    if not document.file_path:
        raise HTTPException(
            status_code=404,
            detail="Arquivo PDF não encontrado.",
        )

    file_path = (BASE_DIR / document.file_path).resolve()

    if not file_path.is_relative_to(STORAGE_DIR.resolve()):
        raise HTTPException(
            status_code=403,
            detail="Acesso ao arquivo não permitido.",
        )

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Arquivo PDF não encontrado no armazenamento.",
        )

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=document.filename,
        content_disposition_type="inline",
    )


# ========================================
# DETALHES DO DOCUMENTO
# ========================================

@router.get("/{document_id}", response_model=DocumentDetailResponse)
def get_document(
    document_id: int = Path(..., gt=0),
    db: Session = Depends(get_db),
):
    document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Documento não encontrado.",
        )

    return {
        "id": document.id,
        "filename": document.filename,
        "pages_count": document.pages_count,
        "summary": document.summary,
        "provider": document.provider,
        "model": document.model,
        "truncated": document.truncated,
        "created_at": document.created_at,
    }


# ========================================
# EXCLUIR DOCUMENTO
# ========================================
@router.delete("/{document_id}")
def delete_document(
    document_id: int = Path(..., gt=0),
    db: Session = Depends(get_db),
):
    document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Documento não encontrado.",
        )

    saved_file_path = document.file_path

    # 1. Remove a indexação vetorial.
    try:
        chunks_deleted = delete_document_index(document_id)

    except Exception:
        logger.exception(
            "Não foi possível remover a indexação do documento %s.",
            document_id,
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Não foi possível excluir a indexação do documento. "
                "Tente novamente."
            ),
        )

    # 2. Remove o registro do banco de dados.
    try:
        db.delete(document)
        db.commit()

    except SQLAlchemyError:
        db.rollback()

        logger.exception(
            "Erro ao excluir documento do banco de dados."
        )

        raise HTTPException(
            status_code=500,
            detail="Erro ao excluir documento.",
        )

    # 3. Remove o PDF armazenado.
    try:
        remove_saved_pdf(saved_file_path)

    except OSError:
        logger.exception(
            "Documento excluído do banco, mas houve erro "
            "ao remover o PDF %s.",
            document_id,
        )

    logger.info(
        "Documento %s excluído. Chunks removidos: %s.",
        document_id,
        chunks_deleted,
    )

    return {
        "message": "Documento excluído com sucesso.",
        "document_id": document_id,
        "chunks_deleted": chunks_deleted,
    }
