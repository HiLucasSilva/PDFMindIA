import logging
import os

import httpx
from dotenv import load_dotenv
from pathlib import Path

logger = logging.getLogger(__name__)

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=ENV_PATH)

OLLAMA_BASE_URL = os.getenv(
    "OLLAMA_BASE_URL",
    "http://localhost:11434"
).rstrip("/")

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL",
    "llama3.2:latest"
).strip()


async def generate_with_ollama(prompt: str) -> str:
    url = f"{OLLAMA_BASE_URL}/api/generate"

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
    }

    logger.info(
        "Ativando Ollama: %s",
        OLLAMA_MODEL
    )

    try:
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(180.0, connect=10.0)
        ) as client:

            response = await client.post(
                url,
                json=payload
            )

            response.raise_for_status()

            data = response.json()
            result = data.get("response", "").strip()

            if not result:
                raise RuntimeError(
                    "O Ollama não retornou conteúdo."
                )

            logger.info(
                "Conteúdo gerado com sucesso pelo Ollama."
            )

            return result

    except httpx.ConnectError as error:
        logger.exception(
            "Não foi possível conectar ao Ollama."
        )

        raise RuntimeError(
            "Não foi possível conectar ao Ollama. "
            "Verifique se o serviço está em execução."
        ) from error

    except httpx.TimeoutException as error:
        logger.exception(
            "Tempo limite excedido no Ollama."
        )

        raise RuntimeError(
            "O Ollama demorou demais para responder. "
            "Tente novamente."
        ) from error

    except httpx.HTTPStatusError as error:
        logger.exception(
            "Erro HTTP retornado pelo Ollama."
        )

        raise RuntimeError(
            f"O Ollama retornou um erro HTTP: "
            f"{error.response.status_code}."
        ) from error
