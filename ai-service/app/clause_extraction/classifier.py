import requests
import re
from typing import Dict

# Graceful imports to prevent immediate crash if transformers is not yet installed
try:
    from transformers import pipeline
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False

# Global classifier pipeline instance
local_classifier = None
local_classifier_loaded = False

def get_local_classifier():
    global local_classifier, local_classifier_loaded
    if not local_classifier_loaded and TRANSFORMERS_AVAILABLE:
        try:
            print("Classifier: Initializing local joelniklaus/legal-bert-base-uncased-ledgar pipeline...")
            # Load pipeline. This will download the weights on the first run.
            local_classifier = pipeline(
                "text-classification",
                model="joelniklaus/legal-bert-base-uncased-ledgar",
                device=-1 # Use CPU by default, change to 0 if GPU is present and configured
            )
            local_classifier_loaded = True
            print("Classifier: Local Legal-BERT classifier loaded successfully.")
        except Exception as e:
            print(f"Classifier: Failed to load local model: {e}. Fallback to APIs enabled.")
            local_classifier_loaded = True  # Avoid retrying continuously on failure
            local_classifier = None
    return local_classifier

# Define the standard 7 classes for Legiscribe
LEGISCRIBE_CLASSES = [
    "Confidentiality",
    "Payment Terms",
    "Termination",
    "Liability",
    "Intellectual Property",
    "Non-Compete",
    "Warranty"
]

# Map raw LEDGAR classification labels to standard Legiscribe classes
LEDGAR_MAP = {
    "confidentiality": "Confidentiality",
    "confidential": "Confidentiality",
    "termination": "Termination",
    "terminate": "Termination",
    "payment": "Payment Terms",
    "payments": "Payment Terms",
    "billing": "Payment Terms",
    "invoice": "Payment Terms",
    "fees": "Payment Terms",
    "price": "Payment Terms",
    "compensation": "Payment Terms",
    "liability": "Liability",
    "limitation of liability": "Liability",
    "indemnification": "Liability",
    "indemnity": "Liability",
    "intellectual property": "Intellectual Property",
    "ip": "Intellectual Property",
    "patent": "Intellectual Property",
    "trademark": "Intellectual Property",
    "copyright": "Intellectual Property",
    "non-compete": "Non-Compete",
    "covenant not to compete": "Non-Compete",
    "non-solicit": "Non-Compete",
    "warranty": "Warranty",
    "warranties": "Warranty",
    "guaranty": "Warranty",
    "representation": "Warranty"
}

def rule_based_classify(text: str) -> Dict[str, any]:
    """
    Fallback keyword/regex rule engine to classify clause type.
    """
    text_lower = text.lower()
    
    # Priority keyword matching
    if any(k in text_lower for k in ["confidential", "non-disclosure", "nda", "proprietary information"]):
        return {"label": "Confidentiality", "confidence": 0.85}
        
    if any(k in text_lower for k in ["terminate", "termination", "survival", "cure period", "end of this agreement"]):
        return {"label": "Termination", "confidence": 0.85}
        
    if any(k in text_lower for k in ["payment", "invoice", "fees", "billing", "salary", "compensation", "interest on late"]):
        return {"label": "Payment Terms", "confidence": 0.85}
        
    if any(k in text_lower for k in ["liability", "indemnify", "indemnity", "losses", "consequential damages", "hold harmless"]):
        return {"label": "Liability", "confidence": 0.85}
        
    if any(k in text_lower for k in ["intellectual property", "inventions", "patent", "copyright", "trademark", "work made for hire"]):
        return {"label": "Intellectual Property", "confidence": 0.85}
        
    if any(k in text_lower for k in ["non-compete", "non-solicit", "covenant not to compete", "restrictive covenant"]):
        return {"label": "Non-Compete", "confidence": 0.85}
        
    if any(k in text_lower for k in ["warranty", "warranties", "represent and warrant", "disclaimer of warranties"]):
        return {"label": "Warranty", "confidence": 0.85}

    return {"label": "Generic / Other", "confidence": 0.50}

def classify_clause(clause_text: str) -> Dict[str, any]:
    """
    Classifies a contract clause. Attempts local Legal-BERT inference,
    falls back to Hugging Face Inference API, and finally rule-based keyword matching.
    """
    if not clause_text.strip():
        return {"label": "Generic / Other", "confidence": 1.0}

    clean_text = clause_text.strip()
    
    # 1. Attempt Local Inference
    classifier = get_local_classifier()
    if classifier:
        try:
            # We slice the text to avoid exceeding LLM/BERT context limits
            res = classifier(clean_text[:512])
            if res and isinstance(res, list) and len(res) > 0:
                top_pred = res[0]
                raw_label = top_pred.get("label", "").lower()
                score = float(top_pred.get("score", 0.0))
                
                # Map raw label to standard Legiscribe class
                for keyword, standard_label in LEDGAR_MAP.items():
                    if keyword in raw_label:
                        return {"label": standard_label, "confidence": score}
                return {"label": "Generic / Other", "confidence": score}
        except Exception as e:
            print(f"Local Legal-BERT classification failed: {e}. Falling back to API/rules.")

    # 2. Fallback: Query Hugging Face Legal-BERT model via Inference API
    try:
        url = "https://api-inference.huggingface.co/models/joelniklaus/legal-bert-base-uncased-ledgar"
        response = requests.post(url, json={"inputs": clean_text[:1000]}, timeout=8)
        
        if response.status_code == 200:
            predictions = response.json()
            if isinstance(predictions, list) and len(predictions) > 0:
                if isinstance(predictions[0], list):
                    predictions = predictions[0]
                
                predictions = sorted(predictions, key=lambda x: x.get("score", 0), reverse=True)
                top_pred = predictions[0]
                raw_label = top_pred.get("label", "").lower()
                score = float(top_pred.get("score", 0.0))
                
                for keyword, standard_label in LEDGAR_MAP.items():
                    if keyword in raw_label:
                        return {"label": standard_label, "confidence": score}
    except Exception as e:
        print(f"Legal-BERT classification API query failed: {e}. Falling back to Rule Engine.")

    # 3. Fallback: Rule Engine
    return rule_based_classify(clean_text)
