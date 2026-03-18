from __future__ import annotations

from pathlib import Path
from typing import List, Optional

from pydantic import BaseModel, Field


class UploadResponse(BaseModel):
    job_id: str


class ChunkInfo(BaseModel):
    id: str
    file: Path


class EstimateResponse(BaseModel):
    job_id: str
    total_time_seconds: float
    chunks: List[ChunkInfo] = Field(default_factory=list)


class StatusResponse(BaseModel):
    job_id: str
    state: str
    message: Optional[str] = None

