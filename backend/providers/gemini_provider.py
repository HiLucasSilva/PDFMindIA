import logging
import os

from dotenv import load_dotenv
from pathlib import Path
from google import genai

logger = logging.getLogger(__name__)

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=ENV_PATH)

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.8-flash"
).strip()


class GeminiUnavailableError(Exception):
    """Indica indisponibilidade temporária do Gemini."""


async def generate_with_gemini(prompt: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY não encontrada. Verifique o arquivo .env."
        )

    client = genai.Client(api_key=api_key)

    try:
        logger.info(
            "Tentando gerar conteúdo com Gemini: %s",
            GEMINI_MODEL
        )

        response = await client.aio.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )

        result = (response.text or "").strip()

        if not result:
            raise RuntimeError(
                "O Gemini não retornou conteúdo."
            )

        return result

    except genai.errors.ServerError as error:
        logger.exception("Erro no servidor Gemini.")

        if getattr(error, "code", None) == 503:
            raise GeminiUnavailableError(
                "O Gemini está temporariamente indisponível."
            ) from error

        raise

    finally:
        await client.aio.aclose()
