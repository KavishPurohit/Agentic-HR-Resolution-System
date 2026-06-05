from app.services.graph.state import AgentState
from app.utils.logger import log_audit_event

def run_router_agent(state: AgentState) -> AgentState:
    """
    Router Agent Node.
    Analyzes the user's question to determine routing.
    In production, this queries GPT-4o with structured tool outputs.
    
    For the scaffold, it performs keyword validation and sets routing states:
    - High-risk terms (lawsuit, hack, confidential, wage grievance) -> Escalation pathway.
    - Standard queries -> Retrieval pathway.
    """
    question = state["question"].lower()
    username = state["username"]
    transitions = list(state.get("transitions", []))
    
    # Simple semantic evaluation checks for demonstration
    high_risk_keywords = ["sue", "lawsuit", "hack", "confidential", "grievance", "leak", "illegal"]
    is_high_risk = any(keyword in question for keyword in high_risk_keywords)
    
    if is_high_risk:
        action = "High-risk content flagged. Bypassing search and routing directly to HR Escalation."
        status = "escalated"
        next_agent = "Escalation"
        answer = "Your query has been escalated to the HR Management Relations division. A representative will contact you directly."
    else:
        action = "Standard policy inquiry verified. Routing to Retrieval Agent."
        status = "success"
        next_agent = "Retrieval"
        answer = ""
        
    # Log audit event
    log_audit_event(
        username=username,
        action="route_request",
        agent="Router Agent",
        details={"question": state["question"], "routing_decision": next_agent},
        status=status
    )
    
    transitions.append({
        "agent": "Router Agent",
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
