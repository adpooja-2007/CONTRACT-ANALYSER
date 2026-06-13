import re

def clean_text(text: str) -> str:
    """
    Cleans raw extracted text by removing redundant white spaces,
    standardizing quotes, and normalizing newlines.
    """
    if not text:
        return ""

    # Replace smart quotes with standard straight quotes
    text = text.replace("‘", "'").replace("’", "'").replace("“", '"').replace("”", '"')
    
    # Replace horizontal tabs with spaces
    text = text.replace("\t", " ")

    # Standardize newline spacing (max 2 consecutive newlines)
    text = re.sub(r'\r\n', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)

    # Remove trailing/leading space per line
    lines = [line.strip() for line in text.split('\n')]
    text = '\n'.join(lines)

    # Compress multiple spaces
    text = re.sub(r' +', ' ', text)

    return text.strip()
