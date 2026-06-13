import pdfplumber
from pypdf import PdfReader
import os

def extract_text_from_pdf(file_path: str) -> str:
    """
    Extracts all text from a PDF document using pdfplumber,
    falling back to pypdf if pdfplumber fails.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"PDF file not found: {file_path}")

    extracted_text = []

    # Method 1: Try pdfplumber (retains layout better)
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    extracted_text.append(text)
        
        full_text = "\n".join(extracted_text).strip()
        if full_text:
            return full_text
    except Exception as e:
        print(f"pdfplumber extraction failed, falling back to pypdf: {e}")

    # Method 2: Fallback to pypdf
    try:
        reader = PdfReader(file_path)
        extracted_text = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                extracted_text.append(text)
        return "\n".join(extracted_text).strip()
    except Exception as e:
        raise RuntimeError(f"Failed to parse PDF file: {e}")
