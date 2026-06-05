from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, agent
from app.utils.qdrant import init_qdrant_collection

app = FastAPI(
    title="Agentic HR Resolution System API",
    description="Multi-agent orchestrator executing Router, Retrieval, and Guardian routines via LangGraph.",
    version="1.0.0"
)

# Enable CORS for React dashboard clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers
app.include_router(auth.router, prefix="/api")
app.include_router(agent.router, prefix="/api")

@app.on_event("startup")
async def startup_event():
    """
    Triggers Qdrant collection check/creation on backend startup.
    """
    init_qdrant_collection()

@app.get("/health", tags=["Health"])
def health_check():
    """
    System status checker.
    """
    return {
        "status": "online",
        "service": "Agentic HR Engine API",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
