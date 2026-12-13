# MediLens AI

MediLens AI is a React/Vite application with an Express API for explaining medical lab reports, prescriptions, and medicine documents. The API uses Groq's Qwen 3.8 27B model for schema-constrained document analysis and follow-up chat grounded in the extracted analysis. Chat replies mirror the user's language: English, Hinglish, or Hindi.

## Requirements

- Node.js 20 or newer
- A Groq API key

## Run locally

1. Configure the backend:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

   Add your Groq API key as `GROQ_API_KEY` in `backend/.env`.

2. Start the API in a terminal:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. Configure and start the frontend in another terminal:

   ```powershell
   cd my-project
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

The Vite app runs at `http://localhost:5173`, and the API runs at `http://localhost:3001`. Set `CLIENT_ORIGIN` in the backend environment if the frontend is served from a different origin; set `VITE_API_URL` in the frontend environment if the API is served elsewhere.

## Uploads and privacy

The API accepts one JPG, PNG, WebP, or PDF file at a time, up to 14 MB. PDFs are rendered page-by-page in memory and submitted to Groq in batches of up to three pages, with a 20-page limit. Uploaded files are sent to Groq for analysis. Follow-up chat sends the extracted analysis and recent messages, not the original file. MediLens AI does not write uploads to disk or persist chat history. Review Groq's data handling terms and your organization's privacy and regulatory requirements before processing real patient information.

## Medical safety

Analysis is informational and may be incorrect, especially for poor-quality scans or handwriting. MediLens AI is not a diagnostic or prescribing service. Users should confirm extracted results and medicine instructions with a qualified healthcare professional.
