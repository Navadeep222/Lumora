# LUMORA frontend

React, TypeScript, and Vite user interface for the LUMORA document assistant.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. Run `npm install` in this folder.
3. Start the API using the instructions in [PROJECT_SETUP.md](../PROJECT_SETUP.md).
4. Run `npm run dev` and open the local URL printed by Vite.

The frontend calls `http://127.0.0.1:8000` by default. Set `VITE_API_URL` in a
`.env` file here when using a deployed or non-default API URL.

## Available commands

- `npm run dev` starts the development server.
- `npm run build` type-checks and builds the production frontend.
- `npm run lint` runs ESLint.