# Security and Demo Data

## API keys

- Keep real provider credentials only in a local `.env` file.
- `.env` is ignored by Git; `.env.example` contains placeholders only.
- The browser never receives `NVIDIA_API_KEY`; `server.mjs` reads it only on the local server.

## Demo privacy boundaries

- BuckeyeQuest uses fictional seeded classroom data for demonstration.
- Teacher-assistant requests replace student names with anonymous labels before an external model call.
- Class codes are demo join identifiers, not authentication credentials.
- The local classroom handoff is in memory and must not be represented as a production student-record system.

## Reporting

Please do not publish credentials or sensitive vulnerability details in a public issue. Contact the repository owner privately through GitHub first.
