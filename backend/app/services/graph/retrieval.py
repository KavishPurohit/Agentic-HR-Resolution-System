from app.services.graph.state import AgentState
from app.utils.qdrant import get_qdrant_client, get_embeddings_model
from app.utils.logger import log_audit_event
from app.config import settings

def run_retrieval_agent(state: AgentState) -> AgentState:
    """
    Retrieval Agent Node.
    Executes semantic search against the Qdrant database to retrieve policy matches.
    If no documents are uploaded, it provides a safe empty response.
    """
    username = state["username"]
    question = state["question"]
    transitions = list(state.get("transitions", []))
    context = []
    
    # Prevent execution blocks by wrapping search securely
    try:
        client = get_qdrant_client()
        collections_response = client.get_collections()
        collection_names = [col.name for col in collections_response.collections]
        
        if settings.QDRANT_COLLECTION in collection_names:
            try:
                embeddings_model = get_embeddings_model()
                query_vector = embeddings_model.embed_query(question)
                
                search_results = client.search(
                    collection_name=settings.QDRANT_COLLECTION,
                    query_vector=query_vector,
                    limit=3
                )
                
                for hit in search_results:
                    context.append({
                        "filename": hit.payload.get("source", "Policy Document"),
                        "page": hit.payload.get("page", 1),
                        "content_snippet": hit.payload.get("text", "")
                    })
            except Exception as emb_err:
                print(f"[Retrieval Node] API lookup fallback activated: {str(emb_err)}")
                
        if context:
            action = f"Found {len(context)} policy contexts matching query inside Qdrant database."
            answer = ""
        else:
            action = "No documents found inside Qdrant. Context is empty."
            answer = "I could not locate any relevant policies inside the HR database. Please upload policy PDFs to get started."
            
    except Exception as e:
        action = f"Connection to Qdrant collection failed: {str(e)}"
        answer = "The HR knowledge base is currently offline."
        
    log_audit_event(
        username=username,
        action="retrieve_context",
        agent="Retrieval Agent",
        details={"query": question, "matched_chunks": len(context)},
        status="success"
    )
    
    transitions.append({
        "agent": "Retrieval Agent",
        "action": action,
        "status": "success"
    })
    
    return {
        **state,
        "current_agent": "Guardian",
        "context": context,
        "transitions": transitions,
        "answer": answer if answer else state.get("answer", "")
    }
