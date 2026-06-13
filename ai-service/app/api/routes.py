from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os

from app.document_processing.pdf_parser import extract_text_from_pdf
from app.document_processing.docx_parser import extract_text_from_docx
from app.document_processing.text_cleaner import clean_text
from app.document_processing.chunker import chunk_text
from app.models.embeddings import embedding_service
from app.summarization.summarizer import generate_summary
from app.clause_extraction.extractor import extract_clauses
from app.clause_extraction.classifier import classify_clause
from app.risk_analysis.detector import detect_risks
from app.risk_analysis.scorer import calculate_risk_score
from app.rag.vector_store import vector_store
from app.rag.retriever import retrieve_context
from app.rag.chatbot import answer_contract_question

router = APIRouter()

# Request Models
class AnalyzeRequest(BaseModel):
    file_path: str
    file_type: str
    document_id: str

class ChatRequest(BaseModel):
    document_id: str
    question: str

class SearchRequest(BaseModel):
    document_id: str
    query: str

class ClassifyClauseRequest(BaseModel):
    clause_text: str


@router.post("/classify-clause")
async def classify_clause_endpoint(req: ClassifyClauseRequest):
    """
    Classifies a single contract clause using a LEDGAR-fine-tuned Legal-BERT model.
    """
    try:
        res = classify_clause(req.clause_text)
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Classification failed: {str(e)}")



@router.post("/analyze")
async def analyze_document(req: AnalyzeRequest):
    """
    Parses a contract file (PDF, DOCX, TXT) from a local filepath, cleans it,
    extracts AI summary, clauses, and risks, runs vector indexing, and returns report JSON.
    """
    file_path = req.file_path
    file_type = req.file_type.lower()
    doc_id = req.document_id

    if not os.path.exists(file_path):
        raise HTTPException(status_code=400, detail=f"File not found: {file_path}")

    # 1. Parse Text based on file type
    try:
        raw_text = ""
        if file_type == "pdf":
            raw_text = extract_text_from_pdf(file_path)
        elif file_type == "docx":
            raw_text = extract_text_from_docx(file_path)
        else: # txt
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                raw_text = f.read()

        if not raw_text.strip():
            raise ValueError("Extracted text is empty or blank.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse document: {str(e)}")

    # 2. Clean Text
    cleaned_text = clean_text(raw_text)

    # 3. AI pipeline: Summarize, Extract Clauses, Detect Risks, Risk Scoring
    try:
        summary = generate_summary(cleaned_text)
        clauses = extract_clauses(cleaned_text)
        risks = detect_risks(cleaned_text)
        risk_score = calculate_risk_score(risks)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI processing pipeline failed: {str(e)}")

    # 4. RAG indexing: Chunk text, generate embeddings, insert into Vector Store
    try:
        chunks = chunk_text(cleaned_text)
        if chunks:
            chunk_texts = [c["text"] for c in chunks]
            embeddings = embedding_service.get_embeddings(chunk_texts)
            vector_store.add_document(doc_id, chunks, embeddings)
    except Exception as e:
        print(f"Warning: Failed to index document vectors: {e}. Moving on.")

    # 5. Compile and Return Report
    return {
        "summary": summary,
        "riskReport": {
            "riskScore": risk_score,
            "risks": risks
        },
        "clauses": clauses
    }


@router.post("/chat")
async def chat_with_document(req: ChatRequest):
    """
    RAG-based contract Q&A endpoint. Answers questions using retrieved text blocks.
    """
    try:
        response = answer_contract_question(req.document_id, req.question)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chatbot failed: {str(e)}")


@router.post("/search")
async def search_document(req: SearchRequest):
    """
    Semantic search endpoint. Finds closest matching contract sections by meaning.
    """
    try:
        matched_chunks = retrieve_context(req.document_id, req.query, top_k=5)
        return {"results": matched_chunks}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Semantic search failed: {str(e)}")


class CompareRequest(BaseModel):
    document_id_a: str
    document_id_b: str


@router.post("/compare")
async def compare_documents_endpoint(req: CompareRequest):
    """
    Compares two contracts clause-by-clause using Legal-BERT classifications and BGE similarity.
    """
    try:
        from app.comparison.comparer import compare_contracts
        report = compare_contracts(req.document_id_a, req.document_id_b)
        return {"comparison": report}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")


@router.get("/document/{document_id}/text")
async def get_document_chunks_endpoint(document_id: str):
    """
    Retrieves all raw text chunks of a document, sorted in order.
    """
    try:
        doc_entries = vector_store.local_store.data.get(document_id, [])
        if not doc_entries:
            raise HTTPException(status_code=404, detail="Document text chunks not found.")
        
        sorted_entries = sorted(doc_entries, key=lambda x: x.get("chunk_id", 0))
        return {
            "chunks": [{"chunk_id": e["chunk_id"], "text": e["text"]} for e in sorted_entries],
            "full_text": "\n\n".join([e["text"] for e in sorted_entries])
        }
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=f"Failed to fetch document text: {str(e)}")


