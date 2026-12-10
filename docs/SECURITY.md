# Security notes

## Repository publication

The source repository is intended for learning and local development. Do not commit API keys, `.env` files, uploaded PDFs, model caches, or generated vector indexes. The repository ignore rules exclude these local files. If a credential was ever committed, revoke and replace it; deleting it in a later commit does not remove it from Git history.

## Running the application

The backend is a local/demo application, not a hardened multi-user service. It has no authentication, authorization, per-user document isolation, or rate limiting. Anyone who can reach the API can upload documents and ask questions against the shared local index. Do not expose it directly to the public internet or use it for confidential documents.

For an internet-facing deployment, add authentication and per-user data isolation, rate limits, request logging/monitoring, HTTPS behind a trusted reverse proxy, and a retention/deletion policy. Keep `GEMINI_API_KEY` on the backend only and restrict `CORS_ORIGINS` to the exact frontend origin. Do not enable wildcard origins for a deployed service.

## Upload and input limits

The API limits uploaded PDFs to 50 MiB, checks the PDF signature, and limits chat questions to 4,000 characters. These checks reduce accidental or oversized input; they do not replace malware scanning, authentication, rate limiting, or resource controls on a public service.

## Dependency review

Run `npm audit` in `frontend/` before releases and update dependencies when advisories affect the installed versions. Review Python packages with a tool such as `pip-audit` as part of release checks. A clean dependency scan is useful but does not prove that an application is secure.
