
# Document Intelligence & Knowledge Search Hub

A compact MERN (MongoDB, Express, React, Node) sample app that lets users upload documents (PDF / text), extracts text, creates embeddings, and provides a question-answering chat over the uploaded documents.

This README contains detailed, step-by-step instructions to get the project running locally, configure environment variables (including OpenRouter fallback), and a short operational guide for common tasks.

Repository layout
- backend/ — Express server with routes for auth, document upload, embeddings, and QA
- frontend/ — React single-page app and UI components

Prerequisites
- Node.js 18+ and npm installed
- MongoDB running locally or a MongoDB connection string
- An API key for an embedding / LLM provider. This project supports OpenRouter (recommended if you use a third-party routing layer) or OpenAI. Use `OPENROUTER_API_KEY` if you have an OpenRouter key.

Recommended local ports
- Backend: `4000`
- Frontend: `3000`

1) Backend — setup and run (development)

- Copy environment example and set secrets

	1. Create a `.env` file inside `backend/` with the following keys (example):

		 ```ini
		 MONGO_URI=mongodb://localhost:27017/document_hub
		 JWT_SECRET=replace-with-secure-secret
		 OPENROUTER_API_KEY=your_openrouter_key_here
		 # Optional (legacy): OPENAI_API_KEY=your_openai_key_here
		 PORT=4000
		 ```

	2. Install dependencies and start the dev server:

		 ```bash
		 cd backend
		 npm install
		 npm run dev   # uses nodemon; or `npm start` to run once
		 ```

- Notes about API keys
	- This repo has migrated to the `@openrouter/sdk` (server-side). If you have an OpenRouter API key set `OPENROUTER_API_KEY` in `.env`.
	- If you still have an OpenAI key you can set `OPENAI_API_KEY` (some legacy code paths may read it).
	- Never commit `.env` or API keys — keep them local and secret.

2) Frontend — setup and run

	1. In a separate terminal:

		 ```bash
		 cd frontend
		 npm install
		 npm start
		 ```

	2. The frontend defaults to `http://localhost:3000` and expects the backend at `http://localhost:4000/api` (change `REACT_APP_API_URL` env var to override).

3) Quick usage

- Register a user (Sign up) from the UI.
- Upload a PDF or plain text file via Dashboard → Upload Document.
- Wait for the document to be processed (the UI polls for status).
- Use the Chat to ask questions about your uploaded docs — the backend builds embeddings and searches passages.

4) Implementation details and notes

- Embeddings & search
	- This project creates embeddings for document passages and stores them in MongoDB's `Passage` collection as arrays.
	- Similarity search is a simple cosine-scoring in Node.js over a subset of passages; this is fine for small datasets but not optimized for production scale.

- Security and architecture
	- All calls to the LLM/embedding provider are performed server-side to avoid exposing API keys in the browser.
	- Tokens and authentication use a simple JWT-based middleware under `backend/src/middleware/auth.js`.

- Storage
	- Uploaded files are saved to `backend/uploads/` and passages/embeddings are stored in MongoDB.

5) Adding or switching provider keys

- To use OpenRouter (recommended if you have a key): set `OPENROUTER_API_KEY` in `backend/.env`.
- To use OpenAI (legacy): set `OPENAI_API_KEY` in `backend/.env` and ensure the `openai` package is installed.

6) Helpful commands

- Start backend (dev):

	```bash
	cd backend
	npm run dev
	```

- Start frontend (dev):

	```bash
	cd frontend
	npm start
	```

- Lint / format: add your preferred tooling (Prettier / ESLint) if desired.

7) Troubleshooting

- Server crashes on ESM import of `@openrouter/sdk`:
	- The project contains a dynamic import helper (`backend/src/lib/openrouter.js`) which loads the ESM SDK from CommonJS routes. Ensure `OPENROUTER_API_KEY` is present.

- Embeddings or chat errors:
	- Check your key in `backend/.env` and provider quota/limits.
	- Inspect server logs printed by `npm run dev`.

8) Extending and production notes

- For production, consider replacing in-memory similarity search with a vector DB (e.g., Pinecone, Weaviate, Milvus) or using MongoDB Atlas Vector Search.
- Add rate limiting and stronger auth for multi-tenant safety.
- Move uploads to cloud storage (S3) instead of local disk and add background processing for embeddings.

9) Project files of interest

- `backend/src/routes/docs.js` — upload endpoint and embedding generation
- `backend/src/routes/qa.js` — question answering flow and history storage
- `backend/src/models/Document.js` — document model
- `backend/src/models/Passage.js` — passage + embedding model
- `backend/src/models/QueryHistory.js` — stored queries and sources
- `frontend/src/components` — UI components (Auth, Dashboard, Chat, History, UploadDoc)
