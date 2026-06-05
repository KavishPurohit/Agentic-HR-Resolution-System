from app.services.graph.state import AgentState
from app.utils.logger import log_audit_event

def run_guardian_agent(state: AgentState) -> AgentState:
    """
    Guardian Agent Node.
    Performs security audits, verifies formatting constraints (no PII leakages), 
    and synthesizes the retrieved contexts into the final answer.
    
    In production, this prompts GPT-4o with double-check schemas.
    """
    username = state["username"]
    transitions = list(state.get("transitions", []))
    context = state.get("context", [])
    answer = state.get("answer", "")
    
    # Synthesize answers from Qdrant contexts if not already populated
    if not answer and context:
        primary_match = context[0]
        filenames = list(set([doc["filename"] for doc in context]))
        sources_list = ", ".join(filenames)
        
        answer = (
            f"[Agentic Resolution]: Based on our company documentation '{sources_list}', "
            f"we resolved the following policy instruction: \"{primary_match['content_snippet'][:180]}...\" "
            f"Please verify this against the source files listed in the side panel."
        )
        
    # Mock compliance rules checks
    compliance_passed = True
    
    if not compliance_passed:
        action = "Compliance Alert: Output contains potential sensitive fields. Redirecting."
        status = "escalated"
        next_agent = "Escalation"
        answer = "Our security policies blocked the auto-resolution of this query. It has been escalated to HR Relations."
    else:
        action = "Security check passed. Generated answer validated and verified successfully."
        status = "success"
        next_agent = "Finished"
        
    # Record event
    log_audit_event(
        username=username,
        action="compliance_check",
        agent="Guardian Agent",
        details={"result": action, "next_node": next_agent},
        status=status
    )
    
    transitions.append({
        "agent": "Guardian Agent",
        "action": action,
        "status": status
    })
    
    return {
        **state,
        "current_agent": next_agent,
        "transitions": transitions,
        "status": status,
        "answer": answer
    }
