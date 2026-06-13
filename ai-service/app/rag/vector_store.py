import os
import json
import re
import numpy as np
from typing import List, Dict

def keyword_similarity(query: str, text: str) -> float:
    if not query or not query.strip():
        return 0.0
    def tokenize(s):
        s = re.sub(r'[^\w\s]', '', s.lower())
        return set(s.split())
        
    query_words = tokenize(query)
    text_words = tokenize(text)
    
    if not query_words:
        return 0.0
        
    overlap = query_words.intersection(text_words)
    query_match = len(overlap) / len(query_words)
    
    jaccard = len(overlap) / len(query_words.union(text_words)) if len(query_words.union(text_words)) > 0 else 0.0
    
    return 0.8 * query_match + 0.2 * jaccard

# Ensure storage directory exists
STORAGE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "chroma_db")
if not os.path.exists(STORAGE_DIR):
    os.makedirs(STORAGE_DIR, exist_ok=True)

class NumPyVectorStore:
    """
    A lightweight, dependency-free vector store running on NumPy and JSON.
    Stores chunks and embeddings persistently per document.
    """
    def __init__(self, storage_dir: str):
        self.storage_dir = storage_dir
        self.db_path = os.path.join(storage_dir, "numpy_vector_store.json")
        self.data = self._load_db()

    def _load_db(self) -> Dict[str, List[Dict[str, any]]]:
        if os.path.exists(self.db_path):
            try:
                with open(self.db_path, "r") as f:
                    return json.load(f)
            except Exception as e:
                print(f"Error loading numpy vector db: {e}")
        return {}

    def _save_db(self):
        try:
            with open(self.db_path, "w") as f:
                json.dump(self.data, f)
        except Exception as e:
            print(f"Error saving numpy vector db: {e}")

    def add_document(self, document_id: str, chunks: List[Dict[str, any]], embeddings: List[List[float]]):
        # Package chunks with their corresponding embedding vectors
        doc_entries = []
        for chunk, emb in zip(chunks, embeddings):
            doc_entries.append({
                "chunk_id": chunk["chunk_id"],
                "text": chunk["text"],
                "embedding": emb
            })
        self.data[document_id] = doc_entries
        self._save_db()

    def query(self, document_id: str, query_emb: List[float], query_text: str = "", top_k: int = 3) -> List[Dict[str, any]]:
        doc_entries = self.data.get(document_id, [])
        if not doc_entries:
            return []

        # Check for dimension alignment
        if len(doc_entries) > 0 and len(doc_entries[0]["embedding"]) != len(query_emb):
            print(f"NumPyVectorStore: Dimension mismatch (stored: {len(doc_entries[0]['embedding'])}, query: {len(query_emb)}). Returning empty.")
            return []

        # Extract embeddings and texts
        embeddings = np.array([e["embedding"] for e in doc_entries])
        q_vec = np.array(query_emb)

        # Compute cosine similarity
        # Cosine similarity = dot(A, B) / (norm(A) * norm(B))
        dot_products = np.dot(embeddings, q_vec)
        matrix_norms = np.linalg.norm(embeddings, axis=1)
        query_norm = np.linalg.norm(q_vec)

        # Avoid divide-by-zero
        norms = matrix_norms * query_norm
        norms[norms == 0] = 1e-10
        
        similarities = dot_products / norms

        # Compile candidates with both semantic and keyword scores
        candidates = []
        for idx, entry in enumerate(doc_entries):
            emb_score = float(similarities[idx])
            
            # Simple keyword similarity fallback
            kw_score = keyword_similarity(query_text, entry["text"]) if query_text else 0.0
            
            # If the embedding similarity is extremely low (meaning it's likely a mock embedding fallback),
            # rely mostly on the keyword similarity. Otherwise, combine them.
            if emb_score < 0.15:
                # Mock fallback / low semantic match: weight keywords heavily
                final_score = 0.9 * kw_score + 0.1 * max(0.0, emb_score)
            else:
                # Real semantic match: hybrid scoring
                final_score = 0.5 * emb_score + 0.5 * kw_score
                
            candidates.append({
                "chunk_id": entry["chunk_id"],
                "text": entry["text"],
                "score": final_score
            })
            
        # Sort candidates by final score descending
        candidates.sort(key=lambda x: x["score"], reverse=True)
        return candidates[:top_k]


class VectorStoreManager:
    """
    Unified Manager that attempts to use ChromaDB, falling back to NumPyVectorStore.
    """
    def __init__(self):
        self.use_chromadb = False
        self.chroma_client = None
        self.local_store = NumPyVectorStore(STORAGE_DIR)

        # Attempt to initialize ChromaDB
        try:
            import chromadb
            print("ChromaDB detected. Initializing Chroma client...")
            self.chroma_client = chromadb.PersistentClient(path=STORAGE_DIR)
            self.use_chromadb = True
            print("ChromaDB vector store initialized successfully.")
        except Exception as e:
            print(f"ChromaDB not available or failed to initialize: {e}")
            print("Using custom NumPy Vector Store backend.")

    def add_document(self, document_id: str, chunks: List[Dict[str, any]], embeddings: List[List[float]]):
        """
        Saves document chunks and embeddings.
        """
        # Always write to local store as a backup and primary fallback
        self.local_store.add_document(document_id, chunks, embeddings)

        if self.use_chromadb and self.chroma_client:
            try:
                # Format collection name (must be alphanumeric/dash/underscore, 3-63 chars)
                coll_name = f"doc_{document_id.replace('-', '_')}"
                collection = self.chroma_client.get_or_create_collection(name=coll_name)
                
                ids = [f"c_{c['chunk_id']}" for c in chunks]
                texts = [c["text"] for c in chunks]
                metadatas = [{"chunk_id": c["chunk_id"]} for c in chunks]
                
                collection.upsert(
                    ids=ids,
                    embeddings=embeddings,
                    documents=texts,
                    metadatas=metadatas
                )
            except Exception as e:
                print(f"Error saving to ChromaDB: {e}. Falling back to NumPy store.")

    def query_document(self, document_id: str, query_emb: List[float], query_text: str = "", top_k: int = 3) -> List[Dict[str, any]]:
        """
        Queries the vector store for the closest chunks in a document.
        """
        # If ChromaDB is enabled, try querying it first
        if self.use_chromadb and self.chroma_client:
            try:
                coll_name = f"doc_{document_id.replace('-', '_')}"
                collection = self.chroma_client.get_collection(name=coll_name)
                
                # Fetch more than top_k candidates so we can rerank/hybrid-score them
                results = collection.query(
                    query_embeddings=[query_emb],
                    n_results=min(20, top_k * 3)
                )
                
                formatted_results = []
                if results and "documents" in results and results["documents"]:
                    docs = results["documents"][0]
                    ids = results["ids"][0]
                    distances = results["distances"][0] if "distances" in results else [0.0]*len(docs)
                    metadatas = results["metadatas"][0] if "metadatas" in results else [{}]*len(docs)
                    
                    for i in range(len(docs)):
                        chunk_id = metadatas[i].get("chunk_id", i)
                        emb_score = float(1.0 / (1.0 + distances[i]))
                        
                        # Apply keyword scoring
                        kw_score = keyword_similarity(query_text, docs[i]) if query_text else 0.0
                        if emb_score < 0.15:
                            final_score = 0.9 * kw_score + 0.1 * max(0.0, emb_score)
                        else:
                            final_score = 0.5 * emb_score + 0.5 * kw_score
                            
                        formatted_results.append({
                            "chunk_id": chunk_id,
                            "text": docs[i],
                            "score": final_score
                        })
                        
                # Sort by combined score descending
                formatted_results.sort(key=lambda x: x["score"], reverse=True)
                return formatted_results[:top_k]
            except Exception as e:
                print(f"ChromaDB query failed: {e}. Falling back to NumPy store query.")

        # Fallback NumPy query
        return self.local_store.query(document_id, query_emb, query_text, top_k)

# Singleton Instance
vector_store = VectorStoreManager()
