import uuid
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from app.models.audit import AuditLogEntry

# Core repository for all audit records
# In production, this can write to a PostgreSQL table or Elasticsearch cluster
AUDIT_LOG_REPOSITORY: List[AuditLogEntry] = []

def log_audit_event(
    username: str,
    action: str,
    agent: Optional[str] = None,
    details: Optional[Dict[str, Any]] = None,
    status: str = "success"
) -> AuditLogEntry:
    """
    Creates a structured audit entry, appends it to trace store, and prints logs.
    """
    entry = AuditLogEntry(
        id=str(uuid.uuid4()),
        timestamp=datetime.now(timezone.utc),
        username=username,
        action=action,
        agent=agent,
        details=details or {},
        status=status
    )
    AUDIT_LOG_REPOSITORY.append(entry)
    
    # Formatted terminal print
    print(f"[AUDIT LOG] {entry.timestamp.isoformat()} | User: {entry.username} | Node: {entry.agent or 'SYSTEM'} | Event: {entry.action} | Status: {entry.status}")
    return entry

def get_audit_logs() -> List[AuditLogEntry]:
    """
    Fetches all system audit logs sorted by newest first.
    """
    return sorted(AUDIT_LOG_REPOSITORY, key=lambda x: x.timestamp, reverse=True)
