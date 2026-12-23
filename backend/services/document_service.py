import logging
import uuid
from pathlib import Path


logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parents[1]

STORAGE_DIR = BASE_DIR / "storage" / "documents"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

def save_pdf(contents: bytes) -> str:
    """
    Salva o PDF no armazenamento local e retorna seu caminho relativo.
    """

    filename = f"{uuid.uuid4()}.pdf"
    file_path = STORAGE_DIR / filename

    try:
        file_path.write_bytes(contents)

        logger.info(
            "PDF salvo com sucesso: %s",
            filename,
        )

        return str(file_path.relative_to(BASE_DIR))

    except OSError:
        logger.exception(
            "Erro ao salvar PDF no armazenamento local."
        )

        # Remove eventual arquivo parcialmente gravado.
        if file_path.exists():
            try:
                file_path.unlink()
            except OSError:
                logger.exception(
                    "Não foi possível remover o arquivo parcial."
                )

        raise

def remove_saved_pdf(relative_path: str | None) -> None:
    """
    Remove um PDF salvo, impedindo acesso fora da pasta de armazenamento.
    """

    if not relative_path:
        return

    file_path = (BASE_DIR / relative_path).resolve()

    if not file_path.is_relative_to(STORAGE_DIR.resolve()):
        logger.warning(
            "Tentativa de acessar arquivo fora do armazenamento."
        )
        return

    if file_path.exists():
        file_path.unlink()


def cleanup_saved_pdf(relative_path: str | None) -> None:
    """
    Remove um PDF durante operações de limpeza, registrando possíveis erros.
    """

    try:
        remove_saved_pdf(relative_path)

    except OSError:
        logger.exception("Erro ao remover PDF salvo.")
