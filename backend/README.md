# Document Hub Backend

Backend for the Document Intelligence & Knowledge Search Hub.

Environment variables (see `.env.example`):
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `OPENAI_API_KEY` - OpenAI API key (do NOT commit)

Install & run:

```bash
cd backend
npm install
npm run dev
```

Notes:
- Do not commit your API keys. Use `.env` locally.
