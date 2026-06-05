from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels
from langchain_openai import OpenAIEmbeddings
from app.config import settings

def get_qdrant_client() -> QdrantClient:
    """
    Connects to the configured Qdrant server instance.
    If connection fails or is unavailable, falls back to a temporary 
    in-memory database instance to allow seamless developer scaffold execution.
    """
    try:
        # Check cloud vs local
        if settings.QDRANT_API_KEY:
            client = QdrantClient(
                url=f"https://{settings.QDRANT_HOST}",
                api_key=settings.QDRANT_API_KEY
            )
        else:
            client = QdrantClient(
                host=settings.QDRANT_HOST,
                port=settings.QDRANT_PORT,
                timeout=2.0
            )
        # Ping connection
        client.get_collections()
        return client
    except Exception as e:
        print(
            f"[Qdrant Client] Warning: Could not establish connection to Qdrant "
            f"at {settings.QDRANT_HOST}:{settings.QDRANT_PORT}. "
            f"Falling back to an in-memory vector database client. Error: {str(e)}"
        )
        return QdrantClient(":memory:")

def get_embeddings_model() -> OpenAIEmbeddings:
    """
    Initializes the OpenAI Embeddings module.
    """
    return OpenAIEmbeddings(openai_api_key=settings.OPENAI_API_KEY)

def init_qdrant_collection():
    """
    Verifies existence of Qdrant collection, creating it with 1536 dimension size 
    (standard size for OpenAI embeddings) if not already created.
    """
    client = get_qdrant_client()
    col_name = settings.QDRANT_COLLECTION
    
    try:
        collections_response = client.get_collections()
        collection_names = [col.name for col in collections_response.collections]
        
        if col_name not in collection_names:
            client.create_collection(
                collection_name=col_name,
                vectors_config=qmodels.VectorParams(
                    size=1536,  # OpenAI embeddings dimensions size
                    distance=qmodels.Distance.COSINE
                )
            )
            print(f"[Qdrant] Created collection '{col_name}' successfully.")
        else:
            print(f"[Qdrant] Collection '{col_name}' detected.")
    except Exception as e:
        print(f"[Qdrant] Warning: Failed collection check: {str(e)}")
