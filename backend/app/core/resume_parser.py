import io
import os
from typing import Optional
import pypdf
import docx

def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    """
    Extracts text from PDF, DOCX, or TXT file bytes.
    """
    ext = os.path.splitext(filename)[1].lower()
    text = ""
    
    if ext == ".pdf":
        try:
            reader = pypdf.PdfReader(io.BytesIO(file_bytes))
            pages_text = []
            for page in reader.pages:
                t = page.extract_text()
                if t:
                    pages_text.append(t)
            text = "\n".join(pages_text)
        except Exception as e:
            print(f"Error parsing PDF: {e}")
            
    elif ext in [".docx", ".doc"]:
        try:
            doc = docx.Document(io.BytesIO(file_bytes))
            text = "\n".join([p.text for p in doc.paragraphs if p.text])
        except Exception as e:
            print(f"Error parsing DOCX: {e}")
            
    elif ext in [".txt", ".md"]:
        try:
            text = file_bytes.decode("utf-8", errors="ignore")
        except Exception as e:
            print(f"Error decoding text: {e}")
            
    else:
        # Attempt generic utf-8 decode
        try:
            text = file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            pass
            
    return text.strip()
