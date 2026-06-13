from typing import List, Dict
from app.models.embeddings import embedding_service
from app.rag.vector_store import vector_store

def retrieve_context(document_id: str, query: str, top_k: int = 3) -> List[Dict[str, any]]:
    """
    Generates embedding for query and retrieves top K matching document chunks.
    """
    if not query.strip():
        return []

    # 1. Generate Query Vector Embedding
    query_emb = embedding_service.get_embedding(query)

    # 2. Retrieve Matching Segments from Vector DB
    results = vector_store.query_document(document_id, query_emb, query, top_k)
    return results
