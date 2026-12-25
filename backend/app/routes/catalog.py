"""Read published portfolio rows from Supabase.

The browser never calls Supabase. SUPABASE_DATASET=test selects the test_
tables. Any other value selects the production tables.
"""

import json
import os
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api", tags=["catalog"])


def fetch_table(table: str, select: str, filters: str) -> list:
    base = os.environ.get("SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("SUPABASE_ANON_KEY", "")
    if not base or not key:
        raise HTTPException(status_code=503, detail="Database is not configured")
    query = urlencode({"select": select})
    url = f"{base}/rest/v1/{table}?{query}&{filters}"
    request = Request(
        url,
        headers={"apikey": key, "Authorization": f"Bearer {key}"},
    )
    try:
        with urlopen(request, timeout=10) as response:
            body = json.loads(response.read().decode())
    except URLError as exc:
        raise HTTPException(status_code=502, detail="Database request failed") from exc
    if not isinstance(body, list):
        raise HTTPException(status_code=502, detail="Database returned an unexpected payload")
    return body


def check_database() -> dict:
    """Run a minimal authenticated read against Supabase for health checks."""
    if not os.environ.get("SUPABASE_URL") or not os.environ.get("SUPABASE_ANON_KEY"):
        return {"status": "ok", "database": "mock"}
    fetch_table(_table("projects"), "id", "limit=1")
    return {"status": "ok", "database": "ok"}


def _table(name: str) -> str:
    if os.environ.get("SUPABASE_DATASET", "prod") == "test":
        return f"test_{name}"
    return name


def _project(row: dict) -> dict:
    return {
        "slug": row.get("slug") or "",
        "title": row.get("title") or "",
        "category": row.get("category") or "",
        "problem": row.get("problem") or "",
        "pipeline": row.get("pipeline") or [],
        "metrics": row.get("metrics") or [],
        "tradeoff": row.get("tradeoff") or "",
        "stack": row.get("stack") or [],
        "links": row.get("links") or [],
    }


def _group(row: dict) -> dict:
    return {
        "id": row.get("id") or row.get("title") or "",
        "title": row.get("title") or "",
        "items": row.get("items") or [],
        "sortOrder": row.get("sort_order") or 0,
    }


def _post(row: dict) -> dict:
    return {
        "id": row.get("id") or "",
        "title": row.get("title") or "",
        "subtitle": row.get("subtitle") or "",
        "url": row.get("url") or "",
        "tags": row.get("tags") or [],
        "sortOrder": row.get("sort_order") or 0,
    }


@router.get("/catalog")
def get_catalog():
    projects = fetch_table(
        _table("projects"),
        "slug,title,category,problem,pipeline,metrics,tradeoff,stack,links,sort_order",
        "published=eq.true&order=sort_order.asc",
    )
    groups = fetch_table(
        _table("stack_groups"),
        "id,title,items,sort_order",
        "order=sort_order.asc",
    )
    posts = fetch_table(
        _table("posts"),
        "id,title,subtitle,url,tags,sort_order",
        "published=eq.true&order=sort_order.asc",
    )
    return {
        "projects": [_project(row) for row in projects],
        "stackGroups": [_group(row) for row in groups],
        "posts": [_post(row) for row in posts],
    }
