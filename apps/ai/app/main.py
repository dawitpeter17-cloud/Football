"""TactiScope AI service. Model backends are stubs until the owner plugs in real models."""

from __future__ import annotations

import os
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

API_KEY = os.environ.get("AI_SERVICE_API_KEY", "change-me-ai")

app = FastAPI(
    title="TactiScope AI",
    version="0.1.0",
    description="Versioned AI contract. Stub backends return not_configured instead of fake detections.",
)


def require_api_key(x_api_key: str | None = Header(default=None, alias="X-API-Key")) -> None:
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid AI service API key")


class DetectRequest(BaseModel):
    videoUrl: str | None = None
    storageKey: str | None = None
    timestamps: list[float] = Field(default_factory=list)


class TrackRequest(BaseModel):
    video: str
    seeds: list[dict[str, Any]] = Field(default_factory=list)


class AutoTagRequest(BaseModel):
    video: str
    template: dict[str, Any] = Field(default_factory=dict)


class CalibrateRequest(BaseModel):
    frameImage: str | None = None
    pitchSettings: dict[str, Any] = Field(default_factory=dict)


class ChatRequest(BaseModel):
    messages: list[dict[str, Any]]
    projectContext: dict[str, Any] = Field(default_factory=dict)


NOT_CONFIGURED = {
    "status": "not_configured",
    "message": "AI model backend is not configured. Plug in the owner's detector/tracker/LLM; this stub does not invent results.",
}


@app.get("/health")
def health() -> dict[str, str]:
    return {"ok": "true", "service": "ai", "models": "not_configured"}


@app.post("/v1/detect-players", dependencies=[Depends(require_api_key)])
def detect_players(_: DetectRequest) -> dict[str, Any]:
    return {**NOT_CONFIGURED, "frames": []}


@app.post("/v1/track", dependencies=[Depends(require_api_key)])
def track(_: TrackRequest) -> dict[str, Any]:
    return {**NOT_CONFIGURED, "tracks": []}


@app.post("/v1/auto-tag", dependencies=[Depends(require_api_key)])
def auto_tag(_: AutoTagRequest) -> dict[str, Any]:
    return {**NOT_CONFIGURED, "tags": []}


@app.post("/v1/calibrate", dependencies=[Depends(require_api_key)])
def calibrate(_: CalibrateRequest) -> dict[str, Any]:
    return {**NOT_CONFIGURED, "homography": None}


@app.post("/v1/chat", dependencies=[Depends(require_api_key)])
def chat(_: ChatRequest) -> dict[str, Any]:
    return {**NOT_CONFIGURED, "answer": None, "citedTimestamps": []}
