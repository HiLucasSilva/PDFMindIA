
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    false,
)

from database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True)

    filename = Column(String(255), nullable=False)

    pages_count = Column(Integer, nullable=False)

    summary = Column(Text, nullable=False)

    provider = Column(String(50), nullable=False)

    model = Column(String(100), nullable=False)

    truncated = Column(
        Boolean,
        default=False,
        server_default=false(),
        nullable=False,
    )

    # Caminho do PDF original armazenado no servidor
    file_path = Column(String(500), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
