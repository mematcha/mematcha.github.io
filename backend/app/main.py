"""FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .connectors.factory import get_database
from .routes import admin, catalog, public
from .seed import seed_database

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    seed_database(get_database())
    yield


app = FastAPI(title="mematcha portfolio API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(public.router)
app.include_router(catalog.router)
app.include_router(admin.router)


@app.get("/health", tags=["system"])
def health():
    try:
        return catalog.check_database()
    except HTTPException as exc:
        raise HTTPException(status_code=503, detail={"status": "error", "database": "unavailable", "reason": exc.detail}) from exc
