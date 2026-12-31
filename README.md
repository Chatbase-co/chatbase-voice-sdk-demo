# Chatbase Voice SDK Demo: Add Voice AI to Your Website or App

Chatbase is a platform for building AI agents that answer customer questions, take actions, and hand conversations to your team. Chatbase voice lets people talk to your AI agent out loud, in the chat bubble, on the phone or through the API. This is a minimal Next.js app showing the API route: how to add real-time voice AI to your own website or app, so people can talk to a Chatbase agent and interrupt it mid-sentence. It uses the [Voice Sessions API](https://www.chatbase.co/docs/api-v2/voice)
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
>
> With the key in env vars, anyone who can reach `/api/voice-session` can start voice sessions
> on your account. Add a login check or rate limit before you deploy it publicly.

Voice minutes consume message credits like widget voice sessions, and conversations appear
in the dashboard chat logs with source API.

## Frequently asked questions

### How do I add voice AI to my website or app?

Use two steps. On your server, call `POST /api/v2/agents/{agentId}/voice/sessions` with the [Voice Sessions API](https://www.chatbase.co/docs/api-v2/voice). In the browser, join the session with `ChatbaseVoice` from [`@chatbase-co/voice-sdk`](https://www.npmjs.com/package/@chatbase-co/voice-sdk). You get connect, live transcripts, agent state and mute.

### How does Chatbase voice work under the hood?

Your backend creates a session and your client joins it over WebRTC. Speech-to-text, the agent response, text-to-speech and interruption handling all run on Chatbase. Your client only publishes microphone audio and renders state.

### Can I try it without setting anything up?

Yes. The demo is live at [chatbase-voice-sdk-demo.chatbase.fyi](https://chatbase-voice-sdk-demo.chatbase.fyi/). Paste your Agent ID and API key, click **Start voice session**, and talk to your agent.

### Can users interrupt the voice agent while it is speaking?

Yes. If you talk over the agent it stops mid-sentence, with no client code for that. WebRTC is what makes the low latency and interruption possible.

### Why can't I call the voice session endpoint from the browser?

The endpoint sends no CORS headers, so a browser cannot call it directly. Call it server-side, as `app/api/voice-session/route.ts` does. Your API key must never reach a browser or mobile app.

### Where should I keep my API key?

In server-side environment variables (`CHATBASE_API_KEY`, `CHATBASE_AGENT_ID`), never in the browser. This demo accepts the key in the UI only so anyone can test quickly, and sends it only to the demo's own backend.

### What does a voice session cost?

Every voice session uses 6 message credits per minute, plus the credits for the AI model's responses, just like text chat. Voice is available on the Basic plan or higher. Conversations appear in the dashboard chat logs with source API.

### Can a Chatbase voice agent answer phone calls?

Yes. Phone calls work through numbers connected with Twilio or a SIP trunk, using the same instructions, sources and actions as text chat. See the [voice docs](https://www.chatbase.co/docs/user-guides/chatbot/voice) or [chatbase.co/voice](https://www.chatbase.co/voice). This demo covers the browser and API route.
