import json
import re
from app.clause_extraction.classifier import classify_clause
from app.document_processing.chunker import chunk_text
from app.document_processing.ner import extract_legal_entities

# Define our baseline risk rules and signatures
RISK_RULES = [
    {
        "risk_type": "Unlimited Liability",
        "keywords": ["unlimited liability", "all damages", "consequential damages", "incidental damages", "without limitation", "unlimited damages", "indemnify and hold harmless"],
        "clause_types": ["Liability", "Warranty"],
        "severity": "High",
        "explanation": "Potential unlimited financial exposure in the event of a breach, or severe unilateral indemnification obligations.",
        "alternative": "Insert a liability cap (e.g., total fees paid in 12 months, or a reasonable multiple like 1.5x) and exclude standard indirect damages."
    },
    {
        "risk_type": "Auto Renewal",
        "keywords": ["automatically renew", "auto-renew", "successive terms", "automatic renewal", "unless terminated"],
        "clause_types": ["Termination"],
        "severity": "Medium",
        "explanation": "Automatic rollover locks you into commitments without explicit sign-off.",
        "alternative": "Require active mutual written agreement to renew, or allow non-renewal with a shorter 30-day notice."
    },
    {
        "risk_type": "Penalty",
        "keywords": ["late fee", "penalty", "interest rate", "1.5%", "2% per month", "overdue balance", "compound interest"],
        "clause_types": ["Payment Terms"],
        "severity": "Medium",
        "explanation": "High interest penalties or aggressive late fees for overdue invoices.",
        "alternative": "Limit late fees to a reasonable statutory rate (e.g., 0.5% per month) and add a 15-day grace period."
    },
    {
        "risk_type": "IP Transfer",
        "keywords": ["work made for hire", "assigns all rights", "sole property of", "relinquish rights", "exclusive transfer"],
        "clause_types": ["Intellectual Property"],
        "severity": "Medium",
        "explanation": "Broad assignment of rights assigning all created intellectual property (and potentially pre-existing work) to the other party.",
        "alternative": "Retain ownership of pre-existing background IP, and grant only non-exclusive licenses for standard deliverables."
    },
    {
        "risk_type": "Non Compete",
        "keywords": ["shall not compete", "non-compete", "covenant not to compete", "restrictive covenant", "12 months", "24 months"],
        "clause_types": ["Non-Compete"],
        "severity": "High",
        "explanation": "Long post-termination restrictions limiting your ability to find work with competitors.",
        "alternative": "Reduce the duration of the non-compete restriction to 3-6 months, and strictly limit the geographic boundary."
    }
]

def detect_risks(text: str) -> list:
    """
    Hybrid Risk Engine: Classifies contract paragraphs using Legal-BERT,
    runs deterministic rule checks, and analyzes entities extracted via local SpaCy NER.
    """
    if not text.strip():
        return []

    flagged_risks = []
    seen_risk_keys = set()

    # 1. SpaCy NER Entity-Based Risk Analysis
    try:
        entities = extract_legal_entities(text)
        
        # Governing Law check
        jurisdiction = entities.get("jurisdiction", "Not specified")
        if jurisdiction == "Not specified":
            risk_key = "Governing_Law_Not_Specified"
            if risk_key not in seen_risk_keys:
                seen_risk_keys.add(risk_key)
                flagged_risks.append({
                    "clause": "General Contract Terms (Risk: Governing Law Missing)",
                    "severity": "Medium",
                    "riskExplanation": "Governing law is not explicitly specified. Disputes may be resolved in unfavorable jurisdictions.",
                    "saferAlternative": "Insert a governing law and venue clause specifying a neutral state/country (e.g., Delaware, UK)."
                })
        
        # Notice Period check
        notice = entities.get("notice_period", "Not specified")
        if notice != "Not specified":
            # Extract numbers if present
            num_match = re.search(r'\d+', notice)
            if num_match:
                days = int(num_match.group(0))
                # Identify potential notice risk (extremely short < 15 days or very long > 90 days for generic contracts)
                if days < 15:
                    risk_key = f"Short_Notice_{days}"
                    if risk_key not in seen_risk_keys:
                        seen_risk_keys.add(risk_key)
                        flagged_risks.append({
                            "clause": f"Termination Clause (Risk: Short Notice - {days} days)",
                            "severity": "Medium",
                            "riskExplanation": f"The notice period is very brief ({days} days), providing inadequate cure times or exit preparation.",
                            "saferAlternative": "Negotiate a standard notice period of at least 30 to 60 days."
                        })
    except Exception as e:
        print(f"Hybrid Risk Engine: NER risk parsing failed: {e}")

    # 2. Document Chunking & Local Legal-BERT Classification
    chunks = chunk_text(text, chunk_size=800, chunk_overlap=150)

    for chunk in chunks:
        chunk_text_content = chunk["text"]
        
        # Classify chunk using local Legal-BERT
        classification = classify_clause(chunk_text_content)
        clause_type = classification.get("label", "Generic / Other")
        
        # Run classification-restricted keyword rules
        for rule in RISK_RULES:
            if clause_type in rule["clause_types"] or clause_type == "Generic / Other":
                text_lower = chunk_text_content.lower()
                matched_keyword = None
                
                for kw in rule["keywords"]:
                    if kw in text_lower:
                        matched_keyword = kw
                        break
                
                if matched_keyword:
                    risk_key = f"{rule['risk_type']}_{clause_type}"
                    if risk_key not in seen_risk_keys:
                        seen_risk_keys.add(risk_key)
                        flagged_risks.append({
                            "clause": f"{clause_type} Clause (Risk: {rule['risk_type']})",
                            "severity": rule["severity"],
                            "riskExplanation": f"Found '{matched_keyword}'. {rule['explanation']}",
                            "saferAlternative": rule["alternative"]
                        })

    # Fallback global scan if no risks were triggered
    if not flagged_risks:
        text_lower = text.lower()
        for rule in RISK_RULES:
            matched_keyword = None
            for kw in rule["keywords"]:
                if kw in text_lower:
                    matched_keyword = kw
                    break
            if matched_keyword:
                risk_key = f"Global_{rule['risk_type']}"
                if risk_key not in seen_risk_keys:
                    seen_risk_keys.add(risk_key)
                    flagged_risks.append({
                        "clause": f"General Contract Terms (Risk: {rule['risk_type']})",
                        "severity": rule["severity"],
                        "riskExplanation": f"Detected potential '{matched_keyword}' in document body. {rule['explanation']}",
                        "saferAlternative": rule["alternative"]
                    })

    return flagged_risks
