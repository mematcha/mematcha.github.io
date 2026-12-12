"""In-memory connectors for local runs and tests.

The public site reads Supabase from the browser. This process does not connect
to Firestore or Cloud Storage.
"""

from functools import lru_cache

from .base import DatabaseConnector, StorageConnector
from .mock import MockDatabaseConnector, MockStorageConnector


@lru_cache
def get_database() -> DatabaseConnector:
    return MockDatabaseConnector()


@lru_cache
def get_storage() -> StorageConnector:
    return MockStorageConnector()


def reset_connectors() -> None:
    """Clear cached connectors (used by tests to get a fresh in-memory store)."""
    get_database.cache_clear()
    get_storage.cache_clear()
