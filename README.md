# Anurag Tomar — Developer Portfolio

A React + Vite portfolio served by an Express backend. The built-in Portfolio Guide uses the Gemini API through the server; the API key is never sent to the browser.

## Run locally in Visual Studio Code

### Requirements

- Node.js 22 or later
- npm (included with Node.js)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Setup

1. Extract the ZIP archive.
2. Open the extracted project folder in VS Code (`File` → `Open Folder`).
3. Open the integrated terminal (`Terminal` → `New Terminal`). Make sure the terminal is in the folder containing `package.json`.
4. Check Node.js: `node -v`. It should report `v22` or later.
5. Install dependencies:

   ```powershell
   npm install
   ```

6. Create the local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

7. Open `.env` in VS Code and replace `MY_GEMINI_API_KEY` with your real Gemini API key. Keep the key between quotes. You can leave `APP_URL` unchanged for local development.
8. Start the app:

   ```powershell
   npm run dev
   ```

9. Open [http://localhost:3000](http://localhost:3000). The Express backend and Vite frontend run together; you do not need a second terminal.
10. To stop the server, press `Ctrl+C` in the terminal.

## Chatbot configuration

- The existing chatbot interface, animations, and layout are kept as part of the portfolio.
- Portfolio knowledge and answer rules are maintained in `src/utils/chatLogic.ts`. Update this file when portfolio facts or response behavior change.
- The Gemini API request is handled by `server.ts`; the `GEMINI_API_KEY` is read only on the server.
- The chatbot uses the portfolio data in `src/data/portfolioData.ts` as its source of truth.
- Do not put a real API key in frontend files or commit the `.env` file.

## Useful checks

Build the production frontend:

```powershell
npm run build
```

Check TypeScript diagnostics:

```powershell
npm run lint
```

Run the chatbot utility tests with Node.js 22+:

```powershell
node --experimental-strip-types --test src/utils/chatLogic.test.ts
```

## Troubleshooting

- **Chat says the Gemini key is not configured:** confirm that `.env` is in the same folder as `package.json` and that `GEMINI_API_KEY` contains your key. Restart `npm run dev` after editing `.env`.
- **The page opens but chat requests fail:** check the terminal running `npm run dev` for the backend error and confirm the API key's project has Gemini API access/quota.
- **Port 3000 is already in use:** stop the other process using port 3000, then start the app again.
