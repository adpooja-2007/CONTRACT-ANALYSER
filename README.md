# Legiscribe AI: Legal Document Summarizer & Risk Analyzer

Legiscribe AI is a full-stack, AI-powered legal contract audit and review platform. Users can upload legal documents (PDF, DOCX, TXT), get automated summaries (short, detailed, and key highlight bullet points), extract core legal clauses, assess contractual risks with visual gauges, perform concept semantic searches, ask document-restricted questions using a RAG legal chatbot, and download a professional PDF summary report.

---

## System Architecture

```mermaid
graph TD
    A[React Client - Port 3000] <-->|JSON / JWT / Multi-part| B[Express Backend - Port 5000]
    B <-->|SQLite - local database.sqlite| C[(Sequelize DB)]
    B <-->|JSON API requests| D[FastAPI AI Service - Port 8000]
    D -->|SentenceTransformers| E(Local Embeddings)
    D -->|Google Gemini API / Mock Mode| F(LLM Generation)
    D <-->|NumPy similarity / ChromaDB| G[(Vector Database)]
```

- **Frontend**: React.js (Vite) + Tailwind CSS v4 + Lucide Icons.
- **Backend**: Node.js + Express + SQLite (Sequelize ORM) + PDFKit (Report Generation).
- **AI Service**: Python 3.13 + FastAPI + pdfplumber + SentenceTransformers (local embeddings) + Google Gemini API (LLM) + NumPy/ChromaDB (Vector Search).

---

## Quick Start Guide

### Step 1: Clone and Set Up Workspace
Ensure the directories are aligned:
```bash
legal-document-summarizer/
├── frontend/          # React App
├── backend/           # Express Server
└── ai-service/        # Python FastAPI
```

---

### Step 2: Python AI Service Setup

1. **Navigate to the AI service directory**:
   ```bash
   cd ai-service
   ```

2. **Create a virtual environment** (recommended):
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\Activate.ps1
   ```

3. **Install python packages**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:
   Open `ai-service/.env` and configure:
   - To use live AI: Add your `GEMINI_API_KEY=your_key_here` and set `LLM_PROVIDER=gemini`.
   - To run offline / without a key: Leave `GEMINI_API_KEY` blank, the app will auto-enter `mock` mode. It features specialized mock templates for NDAs, employment agreements, and generic contracts.

5. **Run the AI service**:
   ```bash
   python app/main.py
   ```
   The FastAPI server starts on [http://localhost:8000](http://localhost:8000).

---

### Step 3: Express Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd ../backend
   ```

2. **Install Node packages**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file if not already present:
   ```env
   PORT=5000
   JWT_SECRET=super_secret_legal_doc_key_12345
   AI_SERVICE_URL=http://localhost:8000
   NODE_ENV=development
   ```

4. **Run the backend**:
   ```bash
   npm run dev
   ```
   The backend starts on [http://localhost:5000](http://localhost:5000) and automatically syncs the SQLite database file (`database.sqlite`).

---

### Step 4: React Frontend Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd ../frontend
   ```

2. **Install frontend packages**:
   ```bash
   npm install
   ```

3. **Run Vite development server**:
   ```bash
   npm run dev
   ```
   The React client starts on [http://localhost:3000](http://localhost:3000).

---

## System Capabilities

1. **User Authentication**: Secure sign-up/login with hashed password storage (bcrypt) and JWT credentials caching.
2. **Text Parsing**: PDF text rendering (pdfplumber/pypdf) + DOCX layout text/table parsing + TXT cleaner.
3. **Summarization**: Generates short overview, multi-paragraph provisions scope, and bulleted highlights.
4. **Clause Extraction Accordion**: Groups extracted sections into accordions (Termination, IP, Non-Compete, etc.).
5. **Risk Analysis Matrix**: Flags unlimited liability, auto-renewals, notice mismatch, and recommends mitigations.
6. **Risk Rating score**: Rule-based analytical calculator weighting AI flags into a 0-100 rating.
7. **Semantic Search Panel**: concept-based queries mapping vectors via local sentence transformer similarity calculations.
8. **RAG Legal Chatbot**: Answers document-bound questions with detailed source reference panels.
9. **PDF Report Downloads**: Streams structured corporate PDF summaries complete with headers and disclaimer footer.
