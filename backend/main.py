import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from database import engine, Base

from routers.documents import router as documents_router
from routers.chat import router as chat_router


# ========================================
# LOGGING
# ========================================

logging.basicConfig(level=logging.INFO)

logger = logging.getLogger(__name__)


# ========================================
# INICIALIZAÇÃO E ENCERRAMENTO
# ========================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Gerencia a inicialização e o encerramento da aplicação.
    """

    # Inicialização do banco de dados
    Base.metadata.create_all(bind=engine)

    columns = [
        column["name"]
        for column in inspect(engine).get_columns("documents")
    ]

    # Migração para bancos criados antes do campo file_path.
    if "file_path" not in columns:
        with engine.begin() as connection:
            connection.execute(
                text(
                    "ALTER TABLE documents "
                    "ADD COLUMN file_path VARCHAR(500)"
                )
            )

        logger.info(
            "Campo file_path adicionado ao banco de dados."
        )

    logger.info(
        "Banco de dados conectado e tabelas verificadas."
    )

    logger.info("PDFMindIA API iniciada com sucesso.")

    yield

    # Encerramento
    engine.dispose()

    logger.info("PDFMindIA API encerrada.")


# ========================================
# APLICAÇÃO
# ========================================

app = FastAPI(
    title="PDFMindIA API",
    description="API para análise inteligente de documentos PDF",
    version="0.5.0",
    lifespan=lifespan,
)


# ========================================
# CORS
# ========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ========================================
# ROTAS PRINCIPAIS
# ========================================

@app.get("/")
def root():
    return {
        "message": "PDFMindIA API está funcionando!"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "PDFMindIA API",
    }


# ========================================
# REGISTRO DOS ROUTERS
# ========================================

app.include_router(documents_router)
app.include_router(chat_router)
