
from pathlib import Path
from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session


# Caminho do banco de dados
BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "pdfmindia.db"

DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"


# Configuração da conexão
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    pool_pre_ping=True,
)


# Gerenciamento das sessões
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# Classe base dos modelos
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """
    Disponibiliza uma sessão do banco de dados
    e garante seu encerramento ao finalizar a requisição.
    """

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()
