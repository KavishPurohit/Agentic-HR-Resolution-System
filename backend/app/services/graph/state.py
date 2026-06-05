from typing import TypedDict, List, Dict, Any

class AgentState(TypedDict):
    """
    Shared state schema for the LangGraph HR Resolution workflow.
    Tracks query parameters, the current execution node, context,
    the active answer payload, execution status, and audit transitions.
    """
    question: str
    username: str
    current_agent: str
    context: List[Dict[str, Any]]
    answer: str
    status: str  # success | escalated | failed
    transitions: List[Dict[str, Any]]  # Record of agent step logs
