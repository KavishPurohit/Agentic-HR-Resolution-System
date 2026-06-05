from langgraph.graph import StateGraph, END
from app.services.graph.state import AgentState
from app.services.graph.router import run_router_agent
from app.services.graph.retrieval import run_retrieval_agent
from app.services.graph.guardian import run_guardian_agent

def router_routing_logic(state: AgentState) -> str:
    """
    Evaluates where to route after running the Router Agent.
    """
    if state.get("status") == "escalated":
        return "escalate"
    return "retrieve"

def compile_agent_workflow():
    """
    Constructs and compiles the LangGraph StateGraph connecting
    Router, Retrieval, and Guardian agent nodes.
    """
    # Initialize StateGraph with the shared state dictionary schema
    workflow = StateGraph(AgentState)
    
    # Add graph nodes
    workflow.add_node("router_node", run_router_agent)
    workflow.add_node("retrieval_node", run_retrieval_agent)
    workflow.add_node("guardian_node", run_guardian_agent)
    
    # Set entry point
    workflow.set_entry_point("router_node")
    
    # Define conditional edges from Router Node
    workflow.add_conditional_edges(
        "router_node",
        router_routing_logic,
        {
            "escalate": END,
            "retrieve": "retrieval_node"
        }
    )
    
    # Define direct transition from Retrieval Node to Guardian Node
    workflow.add_edge("retrieval_node", "guardian_node")
    
    # End state transition from Guardian
    workflow.add_edge("guardian_node", END)
    
    # Compile Graph
    return workflow.compile()

# Instantiate compiled workflow graph
agent_graph = compile_agent_workflow()
