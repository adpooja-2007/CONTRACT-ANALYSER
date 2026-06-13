from typing import List, Dict

def chunk_text(text: str, chunk_size: int = 1000, chunk_overlap: int = 200) -> List[Dict[str, any]]:
    """
    Splits text into chunks of specified character count with overlap.
    Returns a list of dictionaries with chunk content and index.
    """
    if not text:
        return []

    chunks = []
    text_len = len(text)
    start = 0
    chunk_index = 0

    while start < text_len:
        # Define end index
        end = min(start + chunk_size, text_len)
        
        # If we aren't at the end, try to break at a newline or space to keep readability
        if end < text_len:
            # Look back up to 100 characters for a sentence boundary or newline
            look_back = text[max(start, end - 100):end]
            break_point = -1
            
            # Prefer paragraph breaks first, then sentence, then spaces
            for char in ["\n\n", "\n", ". ", " "]:
                pos = look_back.rfind(char)
                if pos != -1:
                    break_point = max(start, end - 100) + pos + len(char)
                    break
            
            if break_point != -1 and break_point > start:
                end = break_point

        chunk_content = text[start:end].strip()
        if chunk_content:
            chunks.append({
                "chunk_id": chunk_index,
                "text": chunk_content,
                "start_char": start,
                "end_char": end
            })
            chunk_index += 1

        # Advance start position by step size (chunk_size - overlap)
        step = end - start
        if step <= chunk_overlap:
            # Avoid infinite loop if step size becomes too small
            start = end
        else:
            start = end - chunk_overlap

    return chunks
