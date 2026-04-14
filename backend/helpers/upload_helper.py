import os
import io
from docx import Document
from PyPDF2 import PdfReader

def extract_text(file_bytes: bytes, filename: str, content_type: str) -> str:
    """
    Extracts text content from uploaded files of supported types.

    Supported file types:
    - .txt or .log (plain text)
    - .docx (application/vnd.openxmlformats-officedocument.wordprocessingml.document)

    Args:
        file (UploadedFile): A file-like object uploaded via Streamlit or similar interface.

    Returns:
        str: The extracted text content from the file, or an error message if unsupported.
    """
    file_ext = os.path.splitext(filename)[1].lower()

    if file_ext in [".txt", ".log"]:
        return file_bytes.decode("utf-8")

    elif content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        doc = Document(io.BytesIO(file_bytes))
        return "\n".join([p.text for p in doc.paragraphs])

    elif content_type == "application/pdf":
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
            text = ""
            for page in reader.pages:
                text += page.extract_text() or ""
            return text.strip() if text else "No extractable text found in PDF."
        except Exception as e:
            return f"Error reading PDF: {str(e)}"

    else:
        return "Unsupported file type. Please upload a .txt, .log, .docx, or .pdf file."