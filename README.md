# Chatbase Voice SDK demo

A minimal Next.js app showing how to embed real-time voice conversations with a Chatbase
agent in your own interface using the [Voice Sessions API](https://www.chatbase.co/docs/api-v2/voice)
and [`@chatbase-co/voice-sdk`](https://www.npmjs.com/package/@chatbase-co/voice-sdk).

**Try it now — no setup:** the demo is live at
[chatbase-voice-sdk-demo.chatbase.fyi](https://chatbase-voice-sdk-demo.chatbase.fyi/).
Paste your Agent ID and API key, click **Start voice session**, and talk to your agent —
try interrupting it mid-sentence.

Two steps, as in the docs:

1. **Backend** — [`app/api/voice-session/route.ts`](app/api/voice-session/route.ts) calls
   `POST /api/v2/agents/{agentId}/voice/sessions` server-side. The endpoint sends no CORS
   headers, so it cannot be called from a browser directly.
2. **Frontend** — [`app/page.tsx`](app/page.tsx) joins the session with `ChatbaseVoice`:
   connect, live transcripts, agent state, mute. Speech-to-text, the agent response,
   text-to-speech, and interruption handling all run on Chatbase over WebRTC — talk over
   the agent and it stops mid-sentence, with no client code for that.

## Run it locally

You need an agent with voice enabled and an API key (Workspace settings → API keys).

```bash
npm install
npm run dev
```

Open http://localhost:3000, paste your Agent ID and API key, and click **Start voice session**.

> **Note** — this demo accepts the API key in the UI so anyone can test quickly; it is sent
> only to the demo's own backend, which proxies Chatbase. In a real integration, keep the
> key in server-side env vars (`CHATBASE_API_KEY`, `CHATBASE_AGENT_ID` — see
> [`.env.example`](.env.example)) and never let it reach a browser.

Voice minutes consume message credits like widget voice sessions, and conversations appear
in the dashboard chat logs with source API.
