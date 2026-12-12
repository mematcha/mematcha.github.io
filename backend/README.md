# Portfolio Backend (FastAPI)

The public catalog route reads Supabase. The older CMS routes still use an in-memory store for tests. Lambda runs `app.handler.handler`.

## Run locally

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

`GET /api/catalog` needs `SUPABASE_URL` and `SUPABASE_ANON_KEY`. `GET /api/projects` returns the seeded in-memory store.

## Test

```bash
pytest -q
```

## Configuration

| Env var | Purpose |
|---------|---------|
| `SUPABASE_URL` | Project origin, with no `/rest/v1` path |
| `SUPABASE_ANON_KEY` | Publishable key. Stays on the server |
| `SUPABASE_DATASET` | `test` reads `test_` tables. Anything else reads the production tables |
| `ADMIN_ALLOWED_EMAILS` | Emails allowed to use the admin API |
| `CORS_ORIGINS` | Browser origins for a locally run API |

