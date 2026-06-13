import numpy as np
import requests
from typing import List, Dict
import google.generativeai as genai
from app.core.config import settings

# Graceful imports to prevent immediate crash if dependencies are not fully compiled yet
try:
    from sentence_transformers import SentenceTransformer, CrossEncoder
    SENTENCE_TRANSFORMERS_AVAILABLE = True
except ImportError:
    SENTENCE_TRANSFORMERS_AVAILABLE = False

class EmbeddingService:
    def __init__(self):
        self.dimension = 768  # BGE-base-en-v1.5 dimension
        self.use_gemini = False
        self.local_model = None
        self.local_reranker = None
        self.local_enabled = False
        self.reranker_enabled = False
        
        # 1. Attempt to configure Gemini backup
        if settings.LLM_PROVIDER == "gemini" and settings.GEMINI_API_KEY:
            try:
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self.use_gemini = True
                print("EmbeddingService: Gemini API configured as backup.")
            except Exception as e:
                print(f"EmbeddingService: Failed to configure Gemini API: {e}")

        # 2. Attempt to initialize local SentenceTransformer for BGE Base
        if SENTENCE_TRANSFORMERS_AVAILABLE:
            try:
                print("EmbeddingService: Loading local BAAI/bge-base-en-v1.5 model...")
                self.local_model = SentenceTransformer("BAAI/bge-base-en-v1.5")
                self.local_enabled = True
                self.dimension = 768
                print("EmbeddingService: Local BGE Base model loaded successfully.")
            except Exception as e:
                print(f"EmbeddingService: Failed to load local SentenceTransformer: {e}. Falling back to APIs.")
                
            try:
                print("EmbeddingService: Loading local BAAI/bge-reranker-base model...")
                self.local_reranker = CrossEncoder("BAAI/bge-reranker-base")
                self.reranker_enabled = True
                print("EmbeddingService: Local BGE Reranker loaded successfully.")
            except Exception as e:
                print(f"EmbeddingService: Failed to load local BGE Reranker: {e}. Falling back to APIs/similarities.")
        else:
            print("EmbeddingService: sentence-transformers not installed. Local models disabled.")

    def get_embedding_from_hf(self, text: str) -> List[float]:
        """
        Attempts to fetch BGE-base-en-v1.5 embeddings from Hugging Face Inference API.
        """
        try:
            url = "https://api-inference.huggingface.co/pipeline/feature-extraction/BAAI/bge-base-en-v1.5"
            response = requests.post(url, json={"inputs": text}, timeout=10)
            if response.status_code == 200:
                emb = response.json()
                if isinstance(emb, list) and len(emb) > 0:
                    if isinstance(emb[0], list):
                        return emb[0]
                    return emb
            print(f"HF API returned status {response.status_code}: {response.text}")
        except Exception as e:
            print(f"Failed to query Hugging Face Inference API: {e}")
        return []

    def get_embedding(self, text: str) -> List[float]:
        """
        Generates embedding for a single text string using local BGE Base, falling back to API.
        """
        # Try local SentenceTransformer first
        if self.local_enabled and self.local_model:
            try:
                emb = self.local_model.encode(text, normalize_embeddings=True)
                return emb.tolist()
            except Exception as e:
                print(f"Local BGE Base encoding failed: {e}")

        # Fallback to Hugging Face API
        hf_emb = self.get_embedding_from_hf(text)
        if hf_emb:
            return hf_emb

        # Fallback to Gemini if configured
        if self.use_gemini:
            try:
                response = genai.embed_content(
                    model="models/gemini-embedding-001",
                    content=text,
                    task_type="retrieval_document",
                    output_dimensionality=self.dimension
                )
                # Gemini embedding returns list of floats, pad or truncate just in case
                emb = response['embedding']
                if len(emb) < self.dimension:
                    emb += [0.0] * (self.dimension - len(emb))
                return emb[:self.dimension]
            except Exception as e:
                print(f"Gemini embedding failed: {e}. Falling back to mock embedding.")
        
        # Fallback Mock Embedding (Deterministic hash-based list of floats)
        np.random.seed(abs(hash(text)) % (2**32 - 1))
        mock_emb = np.random.uniform(-1.0, 1.0, self.dimension)
        # Normalize vector
        mock_emb = mock_emb / np.linalg.norm(mock_emb)
        return mock_emb.tolist()

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """
        Generates embeddings for a batch of text strings.
        """
        # Try local SentenceTransformer batch
        if self.local_enabled and self.local_model:
            try:
                embs = self.local_model.encode(texts, normalize_embeddings=True)
                return embs.tolist()
            except Exception as e:
                print(f"Local batch BGE Base encoding failed: {e}")

        # Try Hugging Face Feature Extraction batch
        try:
            url = "https://api-inference.huggingface.co/pipeline/feature-extraction/BAAI/bge-base-en-v1.5"
            response = requests.post(url, json={"inputs": texts}, timeout=15)
            if response.status_code == 200:
                embs = response.json()
                if isinstance(embs, list) and len(embs) == len(texts):
                    return embs
        except Exception as e:
            print(f"Failed HF batch embeddings query: {e}")

        # Fallback individual
        return [self.get_embedding(t) for t in texts]

    def rerank_chunks(self, query: str, chunks: List[Dict[str, any]], top_n: int = 5) -> List[Dict[str, any]]:
        """
        Reranks chunks against a query using local BGE Reranker (CrossEncoder) or falling back to HF API.
        """
        if not chunks:
            return []

        # 1. Use local CrossEncoder if available
        if self.reranker_enabled and self.local_reranker:
            try:
                pairs = [[query, chunk["text"]] for chunk in chunks]
                scores = self.local_reranker.predict(pairs)
                for chunk, score in zip(chunks, scores):
                    # Higher scores represent higher relevance
                    chunk["rerank_score"] = float(score)
                # Sort descending by rerank_score
                sorted_chunks = sorted(chunks, key=lambda x: x.get("rerank_score", -9999.0), reverse=True)
                return sorted_chunks[:top_n]
            except Exception as e:
                print(f"Local CrossEncoder rerank failed: {e}")

        # 2. Try Hugging Face Inference API for reranking
        try:
            url = "https://api-inference.huggingface.co/models/BAAI/bge-reranker-base"
            # Format input
            payload = {
                "inputs": [{"text": query, "text_pair": chunk["text"]} for chunk in chunks]
            }
            # We must use a short timeout
            response = requests.post(url, json=payload, timeout=8)
            if response.status_code == 200:
                results = response.json()
                # API returns list of dictionaries containing scores
                # e.g., [{"score": 0.9}, {"score": 0.1}, ...]
                if isinstance(results, list) and len(results) == len(chunks):
                    for chunk, res in zip(chunks, results):
                        chunk["rerank_score"] = float(res.get("score", res.get("label", 0.0)))
                    sorted_chunks = sorted(chunks, key=lambda x: x.get("rerank_score", -9999.0), reverse=True)
                    return sorted_chunks[:top_n]
        except Exception as e:
            print(f"Hugging Face Inference API rerank failed: {e}")

        # 3. Fallback: return top_n chunks as-is (relying on original retrieval similarity score)
        # Sort by retrieve similarity score if it exists, otherwise return in order
        sorted_chunks = sorted(chunks, key=lambda x: x.get("score", 0.0), reverse=True)
        return sorted_chunks[:top_n]

# Singleton instance
embedding_service = EmbeddingService()
