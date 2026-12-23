from datetime import datetime

from pydantic import BaseModel

class DocumentHistoryResponse(BaseModel):
    id: int
    filename: str
    pages_count: int
    provider: str
    model: str
    truncated: bool
    created_at: datetime


class DocumentDetailResponse(BaseModel):
    id: int
    filename: str
    pages_count: int
    summary: str
    provider: str
    model: str
    truncated: bool
    created_at: datetime


class DocumentSummaryResponse(DocumentDetailResponse):
    indexed: bool
    chunks_indexed: int
