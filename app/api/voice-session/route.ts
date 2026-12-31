// Backend proxy for POST /api/v2/agents/{agentId}/voice/sessions.
// The API key never reaches the browser, and the Chatbase endpoint has no
// CORS headers anyway — cross-origin browser calls are rejected by design.
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'

const CHATBASE_API_URL = 'https://www.chatbase.co/api/v2/agents'

export async function POST(request: Request) {
    const body = await request.json().catch(() => ({}))
    const { userId, timezone, conversationId } = body

    // Test app only: credentials come from the UI. Without a key in the request,
    // both the key and the agent come from env vars.
    // In a real integration keep the key in server env — never in the browser.
    const agentId = body.apiKey ? body.agentId : process.env.CHATBASE_AGENT_ID
    const apiKey = body.apiKey || process.env.CHATBASE_API_KEY
    if (!agentId || !apiKey) {
        return NextResponse.json(
            { error: { code: 'MISSING_CONFIG', message: 'Enter your Agent ID and API key above' } },
            { status: 400 }
        )
    }
    if (!/^[\w-]+$/.test(agentId)) {
        return NextResponse.json(
            { error: { code: 'INVALID_AGENT_ID', message: 'Agent ID is not valid' } },
            { status: 400 }
        )
    }

    const response = await fetch(`${CHATBASE_API_URL}/${agentId}/voice/sessions`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        // Body is required — send {} when there are no options to set.
        body: JSON.stringify({ userId, timezone, conversationId }),
        cache: 'no-store'
    })

    const data = await response.json()

    // Pass Chatbase's status through so the client can tell a plan or limit
    // problem from a network failure.
    return NextResponse.json(data, { status: response.status })
}
