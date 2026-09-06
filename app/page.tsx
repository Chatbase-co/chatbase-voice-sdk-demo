'use client'

import { useEffect, useRef, useState } from 'react'
import { ChatbaseVoice } from '@chatbase-co/voice-sdk'

export default function Home() {
    const voiceRef = useRef<ChatbaseVoice | null>(null)
    const [agentId, setAgentId] = useState('')
    const [apiKey, setApiKey] = useState('')
    const [connectionState, setConnectionState] = useState('idle')
    const [agentState, setAgentState] = useState('-')
    const [segments, setSegments] = useState<Record<string, { speaker: string; text: string }>>({})
    const [muted, setMuted] = useState(false)
    const [notice, setNotice] = useState('')
    const [userId, setUserId] = useState('')
    const [conversationId, setConversationId] = useState('')
    const [sessionInfo, setSessionInfo] = useState('')
    const [textInput, setTextInput] = useState('')
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null)

    const connected = connectionState === 'connected' || connectionState === 'reconnecting'
    const counting = secondsLeft !== null && secondsLeft > 0

    // Counts down the session's max duration — the agent hangs up at zero.
    useEffect(() => {
        if (!counting) return
        const id = setInterval(() => setSecondsLeft((s) => (s === null ? null : s - 1)), 1000)
        return () => clearInterval(id)
    }, [counting])

    async function connect() {
        setNotice('')
        setSessionInfo('')
        setSegments({})
        setSecondsLeft(null)

        const res = await fetch('/api/voice-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                agentId: agentId.trim(),
                apiKey: apiKey.trim(),
                // Optional params under test — omitted when the fields are empty
                userId: userId.trim() || undefined,
                conversationId: conversationId.trim() || undefined
            })
        })
        const json = await res.json()
        if (!res.ok) {
            setNotice(`${json.error?.code ?? res.status}: ${json.error?.message ?? 'session create failed'}`)
            return
        }

        setSessionInfo(`session: ${json.data.sessionId} · conversation: ${json.data.conversationId} · user: ${json.data.userId}`)
        setSecondsLeft(json.data.maxDurationSeconds ?? null)

        const voice = new ChatbaseVoice()
        voiceRef.current = voice
        voice.on('connectionState', setConnectionState)
        voice.on('agentState', setAgentState)
        // Segments grow while spoken — replace by segmentId, never append.
        voice.on('transcript', (seg) => setSegments((prev) => ({ ...prev, [seg.segmentId]: seg })))
        voice.on('sessionEnd', (reason) => {
            setNotice(`Session ended: ${reason ?? 'unknown'}`)
            setSecondsLeft(null)
        })
        voice.on('error', (e) => setNotice(e.message))
        await voice.connect(json.data).catch((e) => setNotice(String(e)))
    }

    async function disconnect() {
        await voiceRef.current?.disconnect()
        setConnectionState('idle')
        setAgentState('-')
        setMuted(false)
        setSecondsLeft(null)
    }

    async function sendText() {
        if (!textInput.trim()) return
        await voiceRef.current?.sendText(textInput)
        setTextInput('')
    }

    async function toggleMute() {
        const voice = voiceRef.current
        if (!voice) return
        await (voice.isMuted ? voice.unmute() : voice.mute())
        setMuted(voice.isMuted)
    }

    return (
        <main style={{ maxWidth: 640, margin: '0 auto', padding: 24 }}>
            <h1 style={{ fontSize: 20 }}>Chatbase Voice SDK test</h1>

            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input value={agentId} onChange={(e) => setAgentId(e.target.value)} placeholder="Agent ID" disabled={connected} style={field} />
                <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} type="password" placeholder="API key (workspace settings)" disabled={connected} style={field} />
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="userId (optional)" disabled={connected} style={field} />
                <input value={conversationId} onChange={(e) => setConversationId(e.target.value)} placeholder="conversationId UUID (optional — reuse to group sessions)" disabled={connected} style={field} />
            </div>
            <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 12px' }}>
                Test app only: credentials go to this app&apos;s own backend, which proxies Chatbase.
                In production, keep the API key in server-side env vars — it must never reach a browser.
            </p>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {!connected ? (
                    <button onClick={connect} disabled={!agentId.trim() || !apiKey.trim()} style={btn('#22c55e')}>Start voice session</button>
                ) : (
                    <button onClick={disconnect} style={btn('#ef4444')}>End session</button>
                )}
                <button onClick={toggleMute} disabled={!connected} style={btn('#334155')}>{muted ? 'Unmute' : 'Mute'}</button>
                <span style={pill}>connection: {connectionState}</span>
                <span style={pill}>agent: {agentState}</span>
                {secondsLeft !== null && <span style={pill}>time left: {mmss(secondsLeft)}</span>}
            </div>

            <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
                <input
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendText()}
                    placeholder="Type a message — the agent replies with speech"
                    disabled={!connected}
                    style={field}
                />
                <button onClick={sendText} disabled={!connected} style={btn('#3b82f6')}>Send</button>
            </div>

            {sessionInfo && <p style={{ fontSize: 12, color: '#94a3b8' }}>{sessionInfo}</p>}
            {notice && <p style={{ color: '#fbbf24' }}>{notice}</p>}

            <div style={{ marginTop: 12 }}>
                {Object.entries(segments).map(([id, s]) => (
                    <p key={id} style={{ textAlign: s.speaker === 'user' ? 'right' : 'left' }}>
                        <span style={{ ...bubble, background: s.speaker === 'user' ? '#1d4ed8' : '#1f2937' }}>
                            <b style={{ opacity: 0.6, fontSize: 11 }}>{s.speaker}</b> {s.text}
                        </span>
                    </p>
                ))}
            </div>
        </main>
    )
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const btn = (bg: string): React.CSSProperties => ({
    padding: '8px 14px', borderRadius: 6, border: 'none', background: bg, color: 'white', cursor: 'pointer'
})
const field: React.CSSProperties = {
    flex: 1, padding: 8, borderRadius: 6, border: '1px solid #334155', background: '#111827', color: '#e6e6e6'
}
const pill: React.CSSProperties = {
    padding: '4px 10px', borderRadius: 999, background: '#1e293b', fontSize: 12
}
const bubble: React.CSSProperties = {
    display: 'inline-block', padding: '8px 12px', borderRadius: 10, maxWidth: '80%'
}
