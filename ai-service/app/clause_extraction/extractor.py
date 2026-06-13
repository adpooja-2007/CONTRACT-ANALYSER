import json
from app.core.llm import generate_text

def extract_clauses(text: str) -> list:
    """
    Extracts core clauses (Confidentiality, Payment Terms, Termination, Liability, IP, Non-Compete)
    from the contract text using LLM reasoning.
    Returns a list of dicts: [{"clause": str, "content": str}]
    """
    truncated_text = text[:15000]

    prompt = f"""
You are an expert legal review system. Scan the following contract text and extract the specific text segments for the following core clauses if present:
1. Confidentiality
2. Payment Terms
3. Termination
4. Liability
5. Intellectual Property
6. Non-Compete

Return the result strictly as a valid JSON list of objects, where each object has two fields:
- "clause": The name of the clause (e.g., "Termination")
- "content": The exact or near-exact paragraph text from the contract representing that clause. If not found in the text, do not include it.

Do not include markdown tags like ```json or ``` in the response.

---
Contract Text:
{truncated_text}
---
JSON Response:
"""

    response_text = generate_text(prompt)

    try:
        clean_response = response_text.strip()
        if clean_response.startswith("```json"):
            clean_response = clean_response[7:]
        if clean_response.endswith("```"):
            clean_response = clean_response[:-3]
        clean_response = clean_response.strip()

        clauses = json.loads(clean_response)
        if isinstance(clauses, list):
            return clauses
        return []
    except Exception as e:
        print(f"Error parsing clauses JSON: {e}. Raw response: {response_text}")
        return []
