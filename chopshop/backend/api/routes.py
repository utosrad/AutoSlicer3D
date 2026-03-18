from __future__ import annotations

from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, File, UploadFile

from .models import EstimateResponse, StatusResponse, UploadResponse


router = APIRouter(prefix="/api", tags=["autoslicer"])


@router.post("/upload", response_model=UploadResponse)
async def upload_model(
    file: Annotated[UploadFile, File(description="STL or 3MF model")],
) -> UploadResponse:
    # TODO: persist job + file to disk / SQLite
    _ = file
    return UploadResponse(job_id="demo-job-id")


@router.get("/estimate/{job_id}", response_model=EstimateResponse)
async def get_estimate(job_id: str) -> EstimateResponse:
    # TODO: call core.chunker + core.slicer_estimate
    return EstimateResponse(job_id=job_id, total_time_seconds=0.0, chunks=[])


@router.get("/status/{job_id}", response_model=StatusResponse)
async def get_status(job_id: str) -> StatusResponse:
    # TODO: read job status from SQLite
    return StatusResponse(job_id=job_id, state="pending")

