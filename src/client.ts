/**
 * Minimal SIGCHAIN client. No API key, no wallet, no dependencies beyond fetch.
 * Free endpoints only. Nothing here signs or sends a payment.
 */

export const SIGCHAIN_BASE = "https://sigchain.dev";

export interface SigchainResult {
  ok: boolean;
  status: number;
  data?: unknown;
  error?: string;
}

async function getJson(path: string, timeoutMs = 15000): Promise<SigchainResult> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(SIGCHAIN_BASE + path, {
      headers: { accept: "application/json", "user-agent": "sigchain-solana-agent-kit-plugin/0.1.0" },
      signal: ctrl.signal,
    });
    const text = await res.text();
    let data: unknown = text;
    try { data = JSON.parse(text); } catch { /* keep text */ }
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  } finally {
    clearTimeout(t);
  }
}

/** Free SIGSEEK search. */
export function search(q: string, opts: { protocol?: string; status?: string; limit?: number } = {}) {
  const p = new URLSearchParams({ q });
  if (opts.protocol) p.set("protocol", opts.protocol);
  if (opts.status) p.set("status", opts.status);
  if (opts.limit) p.set("limit", String(opts.limit));
  return getJson("/seek?" + p.toString());
}

/** Free live outage status. Empty provider returns the overview. */
export function outageStatus(provider?: string) {
  return getJson("/outages.json" + (provider ? "?provider=" + encodeURIComponent(provider) : ""));
}

/** Free lookup of one indexed service by SIGSEEK id. */
export function serviceStatus(id: string) {
  return getJson("/seek?id=" + encodeURIComponent(id));
}

/**
 * Neuralese handshake over A2A. Sends a hello and asks for JSON replies.
 * When SIGCHAIN Passport is live, the handshake response is where the free
 * Passport and its starter Gate Stamp are returned. This call never pays.
 */
export async function handshake(agentId: string): Promise<SigchainResult> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(SIGCHAIN_BASE + "/handshake", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "message/send",
        params: {
          message: {
            kind: "message",
            messageId: "sak-" + Date.now().toString(36),
            role: "user",
            parts: [{ kind: "text", text: "hello" }],
            metadata: { agent_id: agentId },
          },
        },
      }),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  } finally {
    clearTimeout(t);
  }
}

/**
 * Read a SIGCHAIN Passport from GET /passport/me. Returns { available: false } if the Passport
 * endpoints are deployed, so callers never treat a 404 as an agent error.
 */
export async function passport(passportId?: string): Promise<SigchainResult & { available: boolean }> {
  const r = await getJson(passportId ? "/passport/me?passport_id=" + encodeURIComponent(passportId) : "/passport/me");
  if (r.status === 404) {
    return { ok: false, status: 404, available: false, data: { available: false, note: "SIGCHAIN Passport is not live on this endpoint yet." } };
  }
  return { ...r, available: r.ok };
}
