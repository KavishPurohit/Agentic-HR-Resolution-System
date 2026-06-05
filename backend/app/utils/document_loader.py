import io
from typing import List
from PyPDF2 import PdfReader
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

def load_pdf_bytes(file_bytes: bytes, filename: str) -> List[Document]:
    """
    Loads raw PDF bytes, extracts text from each page, and returns a list of 
    LangChain Document objects with page and filename metadata.
    """
    pdf_reader = PdfReader(io.BytesIO(file_bytes))
    documents = []
    
    for page_num, page in enumerate(pdf_reader.pages, start=1):
        text = page.extract_text()
        if text and text.strip():
            doc = Document(
                page_content=text,
                metadata={
                    "source": filename,
                    "page": page_num
                }
            )
            documents.append(doc)
            
    return documents

def split_documents(documents: List[Document], chunk_size: int = 1000, chunk_overlap: int = 200) -> List[Document]:
    """
    Splits a list of LangChain Document objects into smaller chunks using 
    RecursiveCharacterTextSplitter.
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        add_start_index=True
    )
    return text_splitter.split_documents(documents)
