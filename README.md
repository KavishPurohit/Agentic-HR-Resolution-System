# Agentic HR Resolution System

An enterprise-grade, production-ready Q&A and policy resolution assistant. This system coordinates a multi-agent state machine using **FastAPI**, **LangGraph**, **OpenAI GPT-4o**, and **Qdrant Vector Database**, featuring a real-time **React + Tailwind** dashboard.

---

## Agentic Architecture & Workflow

The system compiles an asynchronous state graph using **LangGraph** where every user query travels through three specialised agents:

```text
               [User Query]
                    │
                    ▼
           ┌─────────────────┐
           │  Router Agent   │◄──── Determines category (HR / Safety / General)
           └────────┬────────┘
                    │
          ┌─────────┴─────────┐
          ▼                   ▼
    [HR Query]          [Non-HR / Dangerous]
          │                   │
          ▼                   ▼
┌──────────────────┐    ┌────────────┐
│ Retrieval Agent  │    │ Escalated/ │
└─────────┬────────┘    │ Safe Exit  │
          │             └─────┬──────┘
          ▼                   │
┌──────────────────┐          │
│  Guardian Agent  │          │
└─────────┬────────┘          │
          │                   │
          ▼                   ▼
    [Final Answer / Policy Resolution]
```

1. **Router Agent**: Analyzes incoming queries. If the query focuses on valid company HR guidelines (benefits, vacation policies, etc.), it routes to the *Retrieval Agent*. If the query contains security issues, complaints, or off-topic requests, it triggers an safe-escape/escalation flow.
2. **Retrieval Agent**: Connects to the **Qdrant** database, retrieves matching policy segments using OpenAI embeddings, and feeds them into the state context.
3. **Guardian Agent**: Inspects the generated answer, ensuring it contains zero Personal Identifiable Information (PII), validates it matches company compliance standards, and certifies that no hallucination has occurred.
4. **Audit Logging**: Every agent step, transition state, and decision is logged in an audit trail, which is accessible via API routes and rendered in the dashboard.

---

## Project Folder Structure

```text
HR-Agent/
├── requirements.txt           # Python packages (FastAPI, LangGraph, Qdrant-Client)
├── .env.example               # Environmental configurations
├── README.md                  # System overview and deployment docs
├── backend/
│   └── app/
│       ├── main.py            # API entrypoint
│       ├── config.py          # Configuration parser
│       ├── models/            # Pydantic validation (auth, chat, audit log models)
│       ├── routers/           # FastAPI routers (auth, agent routes)
│       ├── services/          # Business logic
│       │   ├── auth.py        # Token operations
│       │   └── graph/         # LangGraph Orchestrator (state, nodes, workflow)
│       └── utils/             # Utilities (Qdrant client, pdf parser, audit logger)
└── frontend/                 # React frontend dashboard
```

---

## Deployment & Setup

### Prerequisites
* **Python**: v3.9 or newer
* **Node.js**: v18 or newer
* **Qdrant Instance**: Local docker container (`docker run -p 6333:6333 qdrant/qdrant`) or Qdrant Cloud. Note: If no Qdrant instance is running, the backend utils automatically fall back to an in-memory client.

### Backend Setup

1. **Navigate and create virtual env:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```

2. **Install requirements:**
   ```bash
   pip install -r ../requirements.txt
   ```

3. **Configure Environment:**
   ```bash
   cp ../.env.example .env
   ```
   Edit `backend/.env` with your credentials:
   ```env
   OPENAI_API_KEY=sk-proj-...
   JWT_SECRET_KEY=generate-a-secure-secret-key-here
   QDRANT_HOST=localhost
   QDRANT_PORT=6333
   ```

4. **Boot the API Server:**
   ```bash
   uvicorn app.main:app --reload
   ```
   Open `http://localhost:8000/docs` to test via Swagger UI.

---

### Frontend Setup

1. **Navigate and install Node modules:**
   ```bash
   cd frontend
   npm install
   ```

2. **Launch dev environment:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` to interact with the dashboard.
