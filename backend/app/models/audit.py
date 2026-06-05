from pydantic import BaseModel, Field
from datetime import datetime
from typing import Dict, Any, Optional

class AuditLogEntry(BaseModel):
    id: str = Field(..., description="Unique transaction/event uuid")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    username: str = Field(..., description="User that initiated the action")
    action: str = Field(..., description="Type of event, e.g., 'agent_routing', 'vector_ingestion'")
    agent: Optional[str] = Field(None, description="Active agent node (Router, Retrieval, Guardian)")
    details: Dict[str, Any] = Field(default={}, description="Key-value metrics and payloads for tracing")
    status: str = Field("success", description="State status, e.g., 'success', 'warning', 'escalated'")
