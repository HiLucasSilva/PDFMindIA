import logging

import pymupdf


logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 10 * 1024 * 1024


def validate_pdf(contents: bytes) -> None:
    """
    Valida o tamanho e a assinatura do arquivo PDF.
    """

    if not contents:
        raise ValueError("O arquivo enviado está vazio.")

    if len(contents) > MAX_FILE_SIZE:
        raise ValueError("O arquivo excede o limite de 10 MB.")

    if not contents.startswith(b"%PDF-"):
        raise ValueError("O arquivo enviado não é um PDF válido.")


def extract_pdf(contents: bytes) -> list[dict]:
    """
    Extrai o texto de cada página do documento PDF.
    """

    pdf_document = None

    try:
        pdf_document = pymupdf.open(
            stream=contents,
            filetype="pdf",
        )

        if len(pdf_document) == 0:
            raise ValueError("O PDF não possui páginas.")

        pages = []

        for page_number, page in enumerate(pdf_document, start=1):
            pages.append({
                "page": page_number,
                "text": page.get_text(),
            })

        return pages

    except ValueError:
        raise

    except Exception as error:
        logger.exception("Erro ao extrair conteúdo do PDF.")

        raise ValueError(
            "Não foi possível ler o PDF."
        ) from error

    finally:
        if pdf_document is not None:
            pdf_document.close()
