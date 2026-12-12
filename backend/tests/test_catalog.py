def test_catalog_uses_test_tables(client, monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "anon")
    monkeypatch.setenv("SUPABASE_DATASET", "test")
    seen = []

    def fake(table, select, filters):
        seen.append(table)
        if table == "test_projects":
            return [{
                "slug": "harbor",
                "title": "Harbor",
                "category": "Retrieval",
                "problem": "Missed paraphrases",
                "pipeline": [],
                "metrics": [],
                "tradeoff": "Kept the hybrid index",
                "stack": ["FastAPI"],
                "links": [],
            }]
        if table == "test_stack_groups":
            return [{"id": "1", "title": "Frontend", "items": ["React"], "sort_order": 0}]
        return [{
            "id": "2",
            "title": "A note",
            "subtitle": "Why it shipped",
            "url": "https://medium.com/example",
            "tags": ["Retrieval"],
            "sort_order": 0,
        }]

    monkeypatch.setattr("app.routes.catalog.fetch_table", fake)
    response = client.get("/api/catalog")
    assert response.status_code == 200
    body = response.json()
    assert seen == ["test_projects", "test_stack_groups", "test_posts"]
    assert body["projects"][0]["slug"] == "harbor"
    assert body["stackGroups"][0]["items"] == ["React"]
    assert body["posts"][0]["url"] == "https://medium.com/example"


def test_catalog_requires_database_config(client, monkeypatch):
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_ANON_KEY", raising=False)
    response = client.get("/api/catalog")
    assert response.status_code == 503
