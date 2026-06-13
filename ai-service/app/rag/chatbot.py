from app.rag.retriever import retrieve_context
from app.core.llm import generate_text
from app.models.embeddings import embedding_service

def answer_contract_question(document_id: str, question: str) -> dict:
    """
    Answers a question about a specific contract using context retrieval, reranking, and LLM prompting.
    """
    # 1. Retrieve the top 20 semantically matching candidate chunks
    candidates = retrieve_context(document_id, question, top_k=20)
    
    # 2. Rerank using Cross-Encoder to select the top 5 most relevant segments
    matched_chunks = embedding_service.rerank_chunks(question, candidates, top_n=5)
    
    # 3. Compile context text block
    context_text = ""
    if matched_chunks:
        context_text = "\n\n".join([f"[Segment {idx+1}]: {c['text']}" for idx, c in enumerate(matched_chunks)])
    else:
        context_text = "No relevant document text segments found."

    # 3. Create RAG System Prompt
    prompt = f"""
You are an intelligent legal counsel chatbot specializing in answering questions about uploaded contracts. 
You must base your answer ONLY on the provided contract context sections. 

If the answer cannot be found in the provided context, you MUST say exactly: "Not found in document."
Do not make up information or use any external legal knowledge not mentioned in the context.

---
Contract Context:
{context_text}
---

Question:
{question}

Answer:
"""

    # 4. Invoke LLM (Gemini or Mock)
    answer = generate_text(prompt)

    return {
        "answer": answer.strip(),
        "sources": [c["text"] for c in matched_chunks]
    }
