from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes import router as autoslicer_router


def create_app() -> FastAPI:
    app = FastAPI(title="AutoSlicer3D", version="0.1.0")

    # Simple CORS defaults for local dev; tighten later as needed.
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(autoslicer_router)
    return app


app = create_app()

