import json
from app.core.llm import generate_text

def generate_summary(text: str) -> dict:
    """
    Sends the contract text to the LLM to extract:
    - shortSummary (2-5 lines)
    - detailedSummary (1-2 paragraphs)
    - keyHighlights (list of bullet points)
    - entities (dictionary containing key legal entities)
    Returns a dictionary with these values.
    """
    # Truncate text to avoid context limit issues in case of extremely large files
    truncated_text = text[:15000]

    prompt = f"""
You are an expert legal assistant. Analyze the following contract text and generate a structured summary.
Return your output strictly as a JSON object with the following keys:
1. "shortSummary": A brief 2-5 line summary of the contract's core purpose.
2. "detailedSummary": A detailed 1-2 paragraph explanation of the contract's main provisions and scope.
3. "keyHighlights": An array of 3-5 bullet points representing the most important aspects of the agreement.
4. "entities": A JSON object with the keys:
   - "parties": A list of names of the contracting parties/organizations.
   - "effective_date": The start or effective date of the agreement (or "Not specified").
   - "notice_period": The duration of notice required for termination/renewal (or "Not specified").
   - "jurisdiction": The governing law state or country (or "Not specified").
   - "value": The total contract price, payment amount, or salary details if mentioned (or "Non-monetary").

Ensure the JSON is valid and does not contain any wrapping characters like ```json or markdown formatting in your response.

---
Contract Text:
{truncated_text}
---
JSON Response:
"""

    response_text = generate_text(prompt)

    default_entities = {
        "parties": ["Not specified"],
        "effective_date": "Not specified",
        "notice_period": "Not specified",
        "jurisdiction": "Not specified",
        "value": "Non-monetary"
    }

    try:
        # Clean potential markdown block formatting from LLM response
        clean_response = response_text.strip()
        if clean_response.startswith("```json"):
            clean_response = clean_response[7:]
        if clean_response.endswith("```"):
            clean_response = clean_response[:-3]
        clean_response = clean_response.strip()
        
        data = json.loads(clean_response)
        return {
            "shortSummary": data.get("shortSummary", "No short summary generated."),
            "detailedSummary": data.get("detailedSummary", "No detailed summary generated."),
            "keyHighlights": data.get("keyHighlights", []),
            "entities": data.get("entities", default_entities)
        }
    except Exception as e:
        print(f"Error parsing summary JSON: {e}. Raw response: {response_text}")
        # Return fallback structured values
        return {
            "shortSummary": "Document uploaded and parsed successfully.",
            "detailedSummary": "Detailed summary could not be parsed automatically. Please check document contents directly or verify LLM configuration.",
            "keyHighlights": ["Text successfully extracted.", "Summary parsing encountered an error."],
            "entities": default_entities
        }

