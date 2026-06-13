import json
import requests
import google.generativeai as genai
from app.core.config import settings
from app.core.constants import MOCK_TEMPLATES

# Configure Gemini if key is provided and provider is set to gemini
use_gemini = False
if settings.LLM_PROVIDER == "gemini" and settings.GEMINI_API_KEY:
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        use_gemini = True
        print("Gemini API configured successfully.")
    except Exception as e:
        print(f"Failed to configure Gemini API: {e}. Falling back to other modes.")

def query_gemini(prompt: str) -> str:
    """
    Directly query the gemini-2.5-flash model.
    """
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API call failed: {e}. Falling back...")
        return ""

def query_ollama(prompt: str) -> str:
    """
    Queries local Ollama instance (e.g. running Qwen 2.5 or Llama 3) for text generation.
    """
    try:
        # Standard Ollama generate endpoint
        url = f"{settings.OLLAMA_URL}/api/generate"
        payload = {
            "model": settings.OLLAMA_MODEL,
            "prompt": prompt,
            "stream": False
        }
        # Ollama can take a little time for large prompts, set a generous timeout
        response = requests.post(url, json=payload, timeout=45)
        if response.status_code == 200:
            data = response.json()
            return data.get("response", "")
        print(f"Ollama returned status code {response.status_code}: {response.text}")
    except Exception as e:
        print(f"Failed to query Ollama at {settings.OLLAMA_URL}: {e}")
    return ""

def get_mock_response(prompt: str) -> str:
    """
    Generates realistic structured legal analysis mock responses based on terms in the prompt.
    """
    prompt_lower = prompt.lower()
    
    # 1. Identify Document Type from prompt context or text
    doc_type = "generic"
    if "employment" in prompt_lower or "salary" in prompt_lower or "employee" in prompt_lower:
        doc_type = "employment"
    elif "nda" in prompt_lower or "non-disclosure" in prompt_lower or "confidentiality" in prompt_lower:
        doc_type = "nda"

    template = MOCK_TEMPLATES[doc_type]

    # 2. Determine what response type is being requested
    # A. JSON requested for Summary
    if "summary" in prompt_lower and ("json" in prompt_lower or "format" in prompt_lower):
        return json.dumps(template["summary"])

    # B. JSON requested for Clauses
    if "clause" in prompt_lower and ("json" in prompt_lower or "extract" in prompt_lower):
        return json.dumps(template["clauses"])

    # C. JSON requested for Risk Report
    if "risk" in prompt_lower and ("json" in prompt_lower or "detect" in prompt_lower or "score" in prompt_lower):
        return json.dumps(template["riskReport"])

    # D. Default/Chatbot Fallback
    # Extract simple keyword answers
    if "notice" in prompt_lower or "terminate" in prompt_lower:
        if doc_type == "employment":
            return "Based on the Employment Agreement, the notice period for termination is thirty (30) days for either party. The employer can also terminate immediately by paying salary in lieu of notice."
        elif doc_type == "nda":
            return "According to the NDA, either party can terminate discussions with 30 days written notice, but the confidentiality obligations survive for 5 years after termination."
        else:
            return "The agreement may be terminated by either party upon sixty (60) days prior written notice, or immediately in the case of a material breach with a 15-day cure period."
            
    if "payment" in prompt_lower or "billing" in prompt_lower or "salary" in prompt_lower:
        if doc_type == "employment":
            return "Your base salary is paid in semi-monthly installments in accordance with the Company's standard payroll practices, subject to standard withholdings."
        elif doc_type == "nda":
            return "This Non-Disclosure Agreement does not contain payment or billing terms; it only governs the exchange of confidential information."
        else:
            return "Invoices are issued monthly. The Client is obligated to pay all undisputed invoice amounts within thirty (30) days of receipt. Overdue balances accrue 1.5% interest per month."

    if "confidential" in prompt_lower or "secret" in prompt_lower:
        return "The receiving party is obligated to maintain the confidentiality of all proprietary information using a reasonable degree of care, for a period of five (5) years from disclosure."

    return "According to the contract, the parties must fulfill their obligations as specified. Let me know if you want me to search for any other specific clauses or clauses relating to liability, termination, or confidentiality."

def generate_text(prompt: str) -> str:
    """
    Main LLM caller. Invokes Gemini API or Ollama depending on configuration;
    falls back to mock responses.
    """
    provider = settings.LLM_PROVIDER.lower()

    if provider == "gemini" and use_gemini:
        res = query_gemini(prompt)
        if res:
            return res

    elif provider == "ollama":
        res = query_ollama(prompt)
        if res:
            return res

    # Fallback to Mock Response
    return get_mock_response(prompt)
