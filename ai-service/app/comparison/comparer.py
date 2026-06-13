import numpy as np
import difflib
from typing import Dict, List
from app.rag.vector_store import vector_store
from app.clause_extraction.classifier import classify_clause
from app.models.embeddings import embedding_service
from app.core.llm import generate_text
from app.core.config import settings

def get_clauses_for_document(document_id: str) -> Dict[str, str]:
    """
    Retrieves all indexed text chunks of a document and groups them by classified clause type.
    """
    doc_entries = vector_store.local_store.data.get(document_id, [])
    if not doc_entries:
        return {}

    # Group texts by their classified clause type
    clause_groups = {}
    for entry in doc_entries:
        text = entry["text"]
        classification = classify_clause(text)
        label = classification.get("label", "Generic / Other")
        
        if label != "Generic / Other":
            if label not in clause_groups:
                clause_groups[label] = []
            clause_groups[label].append(text)

    # Join the texts for each clause type
    return {clause: "\n".join(texts) for clause, texts in clause_groups.items()}

def compute_cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """
    Calculates cosine similarity between two vector embeddings.
    """
    a = np.array(vec1)
    b = np.array(vec2)
    dot = np.dot(a, b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(dot / (norm_a * norm_b))

def generate_diff_summary(clause_type: str, text_a: str, text_b: str) -> str:
    """
    Generates a clear summary of differences between two clauses.
    Uses local/remote LLM if active, otherwise generates a standard text diff.
    """
    # 1. If LLM is active, query it for a natural language summary of differences
    if settings.LLM_PROVIDER in ["gemini", "ollama"]:
        prompt = f"""
You are an expert contract auditor comparing two legal clauses of type "{clause_type}".
Analyze the two drafts below and generate a short bullet-point summary of the key differences between them.
If there are no meaningful differences, state: "No significant changes."

Draft A:
\"\"\"{text_a}\"\"\"

Draft B:
\"\"\"{text_b}\"\"\"

Summary of Differences:
"""
        response = generate_text(prompt)
        # Check if response is empty or standard default mock fallback
        if response and "fulfill their obligations as specified" not in response:
            return response.strip()

    # 2. Offline / Mock Fallback: Generate line-by-line diff of modifications
    lines_a = text_a.splitlines()
    lines_b = text_b.splitlines()
    
    diff = list(difflib.unified_diff(lines_a, lines_b, fromfile="Draft A", tofile="Draft B", lineterm=""))
    if not diff:
        return "No significant changes detected."
        
    additions = [line[1:] for line in diff if line.startswith("+") and not line.startswith("+++")]
    deletions = [line[1:] for line in diff if line.startswith("-") and not line.startswith("---")]
    
    summary_parts = []
    if additions:
        summary_parts.append(
            "Added Provisions:\n" + 
            "\n".join([f"  • {line[:100]}..." if len(line) > 100 else f"  • {line}" for line in additions[:3]])
        )
    if deletions:
        summary_parts.append(
            "Removed Provisions:\n" + 
            "\n".join([f"  • {line[:100]}..." if len(line) > 100 else f"  • {line}" for line in deletions[:3]])
        )
        
    if not summary_parts:
        return "Text structure changed slightly without adding or removing major provisions."
        
    return "\n\n".join(summary_parts)

def compare_contracts(doc_id_a: str, doc_id_b: str) -> List[Dict[str, any]]:
    """
    Compares two contracts clause-by-clause and generates a differences report.
    """
    clauses_a = get_clauses_for_document(doc_id_a)
    clauses_b = get_clauses_for_document(doc_id_b)

    all_clause_types = set(list(clauses_a.keys()) + list(clauses_b.keys()))
    comparison_report = []

    for clause_type in all_clause_types:
        text_a = clauses_a.get(clause_type, "").strip()
        text_b = clauses_b.get(clause_type, "").strip()

        # Case 1: Clause only in Contract A
        if text_a and not text_b:
            comparison_report.append({
                "clause_type": clause_type,
                "status": "Removed",
                "similarity": 0.0,
                "difference": "Clause exists in Contract A but is completely missing from Contract B.",
                "text_a": text_a,
                "text_b": ""
            })
        
        # Case 2: Clause only in Contract B
        elif not text_a and text_b:
            comparison_report.append({
                "clause_type": clause_type,
                "status": "Added",
                "similarity": 0.0,
                "difference": "Clause is missing from Contract A but has been added in Contract B.",
                "text_a": "",
                "text_b": text_b
            })
            
        # Case 3: Clause in both, compare similarity
        elif text_a and text_b:
            # Generate embeddings
            emb_a = embedding_service.get_embedding(text_a)
            emb_b = embedding_service.get_embedding(text_b)
            
            similarity = compute_cosine_similarity(emb_a, emb_b)
            
            # If similarity is very high, consider them identical/unchanged
            if similarity >= 0.95:
                comparison_report.append({
                    "clause_type": clause_type,
                    "status": "Unchanged",
                    "similarity": similarity,
                    "difference": "No significant differences detected.",
                    "text_a": text_a,
                    "text_b": text_b
                })
            else:
                # If they diverge, call LLM to explain the differences (falls back to unified diff if offline)
                diff_summary = generate_diff_summary(clause_type, text_a, text_b)
                comparison_report.append({
                    "clause_type": clause_type,
                    "status": "Modified",
                    "similarity": similarity,
                    "difference": diff_summary,
                    "text_a": text_a,
                    "text_b": text_b
                })

    return comparison_report
