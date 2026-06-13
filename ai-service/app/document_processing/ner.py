import re
from typing import Dict, List

# Graceful import to support environments without spaCy installed
try:
    import spacy
    SPACY_AVAILABLE = True
except ImportError:
    SPACY_AVAILABLE = False

# Global NLP engine
nlp = None
spacy_loaded = False

def get_spacy_nlp():
    global nlp, spacy_loaded
    if not spacy_loaded:
        if not SPACY_AVAILABLE:
            print("NER: spaCy library is not installed. Local NER models are disabled.")
            spacy_loaded = True
            nlp = None
            return None
        try:
            print("NER: Attempting to load spaCy model 'en_core_web_sm'...")
            nlp = spacy.load("en_core_web_sm")
            spacy_loaded = True
            print("NER: Loaded 'en_core_web_sm' successfully.")
        except OSError:
            print("NER: 'en_core_web_sm' not found. Attempting to download programmatically...")
            try:
                from spacy.cli import download
                download("en_core_web_sm")
                nlp = spacy.load("en_core_web_sm")
                spacy_loaded = True
                print("NER: Programmatic download of 'en_core_web_sm' complete.")
            except Exception as e:
                print(f"NER: Programmatic download failed: {e}. Falling back to regex rules.")
                spacy_loaded = True  # Avoid retrying continuously
                nlp = None
    return nlp

def clean_entity(text: str) -> str:
    """Helper to clean whitespace and trailing punctuation from extracted entities."""
    if not text:
        return ""
    text = re.sub(r'\s+', ' ', text).strip()
    # Remove surrounding quotes or trailing comma/period
    text = re.sub(r'^["\'\s]+|["\'\s,.]+$', '', text)
    return text

def extract_parties(doc, text: str) -> List[str]:
    """Extracts candidate contracting parties using SpaCy NER and regex."""
    parties = []
    
    # 1. Regex Sweep: Look in the first 2000 characters for "between [Party A] and [Party B]"
    intro_segment = text[:2000]
    
    # Common party patterns in legal preambles
    preamble_patterns = [
        r"(?:between|among|by and between)\s+([A-Z][A-Za-z0-9\s,\.]+?)\s+and\s+([A-Z][A-Za-z0-9\s,\.]+?)(?:\.|,|\s+effective|wherein|witnesseth|individually|collectively|each)",
        r"([A-Z][A-Za-z0-9\s,\.\(\)]+?)\s+\(?hereinafter\s+(?:referred\s+to\s+as\s+)?[\"'](?:the\s+)?(?:Company|Employer|Discloser|Client)[\"']\)?\s+and\s+([A-Z][A-Za-z0-9\s,\.\(\)]+?)\s+\(?hereinafter",
    ]
    
    for pattern in preamble_patterns:
        matches = re.findall(pattern, intro_segment, re.IGNORECASE)
        if matches:
            for match in matches:
                # Capture both sides of the "and"
                for m in match:
                    cleaned = clean_entity(m)
                    # Exclude typical corporate words if they aren't the company name itself, or clean them
                    if len(cleaned) > 3 and cleaned not in parties:
                        parties.append(cleaned)
            if parties:
                return parties[:3]

    # 2. SpaCy Fallback: Extract ORG (Organizations) and PERSON entities in first few paragraphs
    if doc:
        intro_doc = doc[:400] # Analyze first 400 tokens
        for ent in intro_doc.ents:
            if ent.label_ in ["ORG", "PERSON"]:
                cleaned = clean_entity(ent.text)
                if len(cleaned) > 5 and cleaned not in parties:
                    # Ignore common generic legal nouns
                    if not any(word in cleaned.lower() for word in ["agreement", "contract", "exhibit", "schedule", "effective date"]):
                        parties.append(cleaned)
                        
    # Filter unique parties
    seen = set()
    unique_parties = []
    for p in parties:
        p_lower = p.lower()
        if p_lower not in seen and len(unique_parties) < 3:
            seen.add(p_lower)
            unique_parties.append(p)
            
    if not unique_parties:
        unique_parties = ["Not specified"]
    return unique_parties

def extract_effective_date(doc, text: str) -> str:
    """Extracts the contract effective/start date using SpaCy NER and regex."""
    intro_segment = text[:1500]
    
    # 1. Regex: look for standard dates following "effective date", "made on", "entered into"
    date_context_regex = [
        r"(?:effective\s+date|entered\s+into|dated|made\s+on)\s+(?:is|as\s+of)?\s*([A-Za-z]+ \d{1,2},\s*\d{4})",
        r"(?:effective\s+date|entered\s+into|dated|made\s+on)\s+(?:is|as\s+of)?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})",
        r"\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}\b"
    ]
    
    for pattern in date_context_regex:
        matches = re.findall(pattern, intro_segment, re.IGNORECASE)
        if matches:
            return clean_entity(matches[0])
            
    # 2. SpaCy: Find the first DATE entity in the preamble
    if doc:
        for ent in doc.ents:
            if ent.label_ == "DATE":
                # Ensure context mentions starting terms
                context = text[max(0, ent.start_char - 50): min(len(text), ent.end_char + 50)].lower()
                if any(k in context for k in ["effective", "date", "entered", "made", "commence", "start"]):
                    return clean_entity(ent.text)
                    
    return "Not specified"

def extract_notice_period(doc, text: str) -> str:
    """Extracts termination notice period (e.g. 30 days) using regex."""
    # Look for notice patterns globally, but restrict to chunks with notice/termination keywords
    notice_patterns = [
        r"(\d+|thirty|sixty|ninety|fifteen)\s+(?:days|months|weeks)\s+(?:prior)?\s*written\s+notice",
        r"notice\s+period\s+of\s+(\d+|thirty|sixty|ninety|fifteen)\s+(?:days|months|weeks)",
        r"provide\s+(\d+|thirty|sixty|ninety|fifteen)\s+(?:days|months|weeks)\s+notice",
    ]
    
    for pattern in notice_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            # Reconstruct the string, e.g. "30 days"
            num = matches[0]
            # Match unit (days, months) from the original match
            full_match = re.search(pattern, text, re.IGNORECASE)
            if full_match:
                matched_str = full_match.group(0)
                # Extract the number and duration type
                duration_type = "days" if "day" in matched_str.lower() else "months" if "month" in matched_str.lower() else "weeks"
                return f"{num} {duration_type}"
                
    return "Not specified"

def extract_jurisdiction(doc, text: str) -> str:
    """Extracts governing law / jurisdiction."""
    # 1. Regex search for laws/jurisdiction patterns
    juris_patterns = [
        r"governed\s+by\s+and\s+construed\s+in\s+accordance\s+with\s+the\s+laws\s+of\s+(?:the\s+State\s+of\s+)?([A-Za-z\s]+?)(?:\.|,|$|\s+without|\s+and)",
        r"jurisdiction\s+of\s+(?:the\s+courts\s+of\s+)?(?:the\s+State\s+of\s+)?([A-Za-z\s]+?)(?:\.|,|$|\s+and)"
    ]
    
    for pattern in juris_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            cleaned = clean_entity(matches[0])
            # Exclude very long strings (probably parsing error)
            if len(cleaned) < 50:
                return cleaned
                
    # 2. SpaCy: Find the geopolitcal entity near "governed by"
    if doc:
        for ent in doc.ents:
            if ent.label_ == "GPE":
                context = text[max(0, ent.start_char - 40): min(len(text), ent.end_char + 40)].lower()
                if any(k in context for k in ["governed", "governing law", "laws of", "jurisdiction"]):
                    return clean_entity(ent.text)
                    
    return "Not specified"

def extract_monetary_value(doc, text: str) -> str:
    """Extracts salaries, contract pricing, or payment details."""
    # 1. Regex search for monetary formats
    money_patterns = [
        r"\$\s*\d{1,3}(?:,\d{3})*(?:\.\d{2})?\s*(?:per\s+(?:annum|year|month|hour)|once|total)?",
        r"\b\d{1,3}(?:,\d{3})*(?:\.\d{2})?\s*(?:USD|dollars)\b"
    ]
    
    for pattern in money_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            # Return the first match, e.g. "$120,000 per annum"
            return clean_entity(matches[0])
            
    # 2. SpaCy: Find first MONEY label
    if doc:
        for ent in doc.ents:
            if ent.label_ == "MONEY":
                return clean_entity(ent.text)
                
    return "Non-monetary"

def extract_legal_entities(text: str) -> Dict[str, any]:
    """
    Main entity extraction service combining SpaCy NLP pipeline and specialized legal rules.
    """
    if not text.strip():
        return {
            "parties": ["Not specified"],
            "effective_date": "Not specified",
            "notice_period": "Not specified",
            "jurisdiction": "Not specified",
            "value": "Non-monetary"
        }

    # Load spaCy nlp lazily
    nlp_engine = get_spacy_nlp()
    doc = None
    if nlp_engine:
        try:
            # We parse the first 8000 characters to keep extraction quick and avoid memory bloat
            doc = nlp_engine(text[:8000])
        except Exception as e:
            print(f"NER: SpaCy document parsing failed: {e}")

    # Run extraction methods
    parties = extract_parties(doc, text)
    effective_date = extract_effective_date(doc, text)
    notice_period = extract_notice_period(doc, text)
    jurisdiction = extract_jurisdiction(doc, text)
    value = extract_monetary_value(doc, text)

    return {
        "parties": parties,
        "effective_date": effective_date,
        "notice_period": notice_period,
        "jurisdiction": jurisdiction,
        "value": value
    }
