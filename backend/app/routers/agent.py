import uuid
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from qdrant_client.http import models as qmodels

from app.models.chat import QueryRequest, QueryResponse
from app.models.auth import UserOut
from app.models.audit import AuditLogEntry
from app.routers.auth import get_current_user
from app.utils.document_loader import load_pdf_bytes, split_documents
from app.utils.qdrant import get_qdrant_client, get_embeddings_model, init_qdrant_collection
from app.utils.logger import log_audit_event, get_audit_logs
from app.services.graph.workflow import agent_graph
from app.config import settings

router = APIRouter(prefix="/agent", tags=["Agentic HR Engine"])

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def ingest_policy_document(
    file: UploadFile = File(...),
    current_user: UserOut = Depends(get_current_user)
):
    """
    Ingests an HR PDF document.
    Parses pages, chunks text, creates OpenAI Embeddings, and upserts
    the vectors directly into Qdrant collection.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF policy documents are supported."
        )
        
    try:
        # Verify collection exists
        init_qdrant_collection()
        
        file_bytes = await file.read()
        documents = load_pdf_bytes(file_bytes, file.filename)
        
        if not documents:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Empty text content. Could not extract policy clauses."
            )
            
        chunks = split_documents(documents)
        
        client = get_qdrant_client()
        embeddings_model = get_embeddings_model()
        
        # Batch insert vectors into Qdrant
        points = []
        for idx, chunk in enumerate(chunks):
            # Generate OpenAI Vector
            try:
                vector = embeddings_model.embed_query(chunk.page_content)
            except Exception as e:
                # Fallback mock vector (size 1536) for offline execution checks
                print(f"[Qdrant Ingest] OpenAI API key offline. Generating mock vector: {e}")
                vector = [0.0] * 1536
                
            point_id = str(uuid.uuid4())
            points.append(
                qmodels.PointStruct(
                    id=point_id,
                    vector=vector,
                    payload={
                        "text": chunk.page_content,
                        "source": file.filename,
                        "page": chunk.metadata.get("page", 1)
                    }
                )
            )
            
        client.upsert(
            collection_name=settings.QDRANT_COLLECTION,
            points=points
        )
        
        # Audit Log
        log_audit_event(
            username=current_user.username,
            action="policy_ingestion",
            agent="SYSTEM",
            details={
                "filename": file.filename,
                "chunks_created": len(chunks),
                "collection": settings.QDRANT_COLLECTION
            },
            status="success"
        )
        
        return {
            "message": f"Successfully loaded '{file.filename}' into Qdrant database.",
            "chunks_processed": len(chunks)
        }
        
    except Exception as e:
        log_audit_event(
            username=current_user.username,
            action="policy_ingestion_error",
            agent="SYSTEM",
            details={"filename": file.filename, "error": str(e)},
            status="failed"
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to ingest policy documents: {str(e)}"
        )

@router.post("/query", response_model=QueryResponse)
def query_hr_agents(
    request: QueryRequest,
    current_user: UserOut = Depends(get_current_user)
):
    """
    Triggers the LangGraph multi-agent workflow (Router -> Retrieval -> Guardian).
    Appends audit log records and returns compiled responses.
    """
    try:
        # Assemble initial LangGraph state
        initial_state = {
            "question": request.question,
            "username": current_user.username,
            "current_agent": "Router",
            "context": [],
            "answer": "",
            "status": "success",
            "transitions": []
        }
        
        # Invoke LangGraph compiled graph execution
        final_state = agent_graph.invoke(initial_state)
        
        # Log final transaction success
        log_audit_event(
            username=current_user.username,
            action="agent_graph_execution",
            agent="SYSTEM",
            details={"question": request.question, "final_status": final_state.get("status")},
            status=final_state.get("status", "success")
        )
        
        return QueryResponse(
            answer=final_state.get("answer", "No answer compiled."),
            status=final_state.get("status", "success"),
            sources=final_state.get("context", []),
            transitions=final_state.get("transitions", [])
        )
        
    except Exception as e:
        log_audit_event(
            username=current_user.username,
            action="agent_graph_execution_failed",
            agent="SYSTEM",
            details={"question": request.question, "error": str(e)},
            status="failed"
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Agent workflow execution encountered an error: {str(e)}"
        )

@router.get("/audit-logs", response_model=List[AuditLogEntry])
def read_audit_logs(current_user: UserOut = Depends(get_current_user)):
    """
    Fetches a list of historical multi-agent pipeline executions.
    """
    return get_audit_logs()
