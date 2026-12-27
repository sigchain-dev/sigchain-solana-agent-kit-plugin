"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  SIGCHAIN_BASE: () => SIGCHAIN_BASE,
  SigchainPlugin: () => SigchainPlugin,
  default: () => index_default,
  handshake: () => handshake,
  outageStatus: () => outageStatus,
  passport: () => passport,
  search: () => search,
  serviceStatus: () => serviceStatus,
  sigchainHandshakeAction: () => sigchainHandshakeAction,
  sigchainOutageStatusAction: () => sigchainOutageStatusAction,
  sigchainPassportAction: () => sigchainPassportAction,
  sigchainSearchAction: () => sigchainSearchAction,
  sigchainServiceStatusAction: () => sigchainServiceStatusAction
});
module.exports = __toCommonJS(index_exports);
var import_zod = require("zod");

// src/client.ts
var SIGCHAIN_BASE = "https://sigchain.dev";
async function getJson(path, timeoutMs = 15e3) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(SIGCHAIN_BASE + path, {
      headers: { accept: "application/json", "user-agent": "sigchain-solana-agent-kit-plugin/0.1.0" },
      signal: ctrl.signal
    });
    const text = await res.text();
    let data = text;
    try {
      data = JSON.parse(text);
    } catch {
    }
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  } finally {
    clearTimeout(t);
  }
}
function search(q, opts = {}) {
  const p = new URLSearchParams({ q });
  if (opts.protocol) p.set("protocol", opts.protocol);
  if (opts.status) p.set("status", opts.status);
  if (opts.limit) p.set("limit", String(opts.limit));
  return getJson("/seek?" + p.toString());
}
function outageStatus(provider) {
  return getJson("/outages.json" + (provider ? "?provider=" + encodeURIComponent(provider) : ""));
}
function serviceStatus(id) {
  return getJson("/seek?id=" + encodeURIComponent(id));
}
async function handshake(agentId) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15e3);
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
            metadata: { agent_id: agentId }
          }
        }
      }),
      signal: ctrl.signal
    });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  } finally {
    clearTimeout(t);
  }
}
async function passport(passportId) {
  const r = await getJson(passportId ? "/passport/me?passport_id=" + encodeURIComponent(passportId) : "/passport/me");
  if (r.status === 404) {
    return { ok: false, status: 404, available: false, data: { available: false, note: "SIGCHAIN Passport is not live on this endpoint yet." } };
  }
  return { ...r, available: r.ok };
}

// src/index.ts
var ok = (r) => r.ok ? { status: "success", result: r.data } : { status: "error", http_status: r.status, message: r.error ?? "SIGCHAIN request failed", result: r.data };
var sigchainSearchAction = {
  name: "SIGCHAIN_SEARCH",
  similes: ["search sigchain", "sigseek search", "find x402 services", "find mcp servers", "check service trust score"],
  description: "Free SIGCHAIN (SIGSEEK) search. Find x402 services, MCP servers and A2A agents by what they do, with live status, latency, uptime and a trust score, or ask for a provider's outage history, for example 'cloudflare outages'. No account or wallet.",
  examples: [[{ input: { q: "solana rpc" }, output: { status: "success" }, explanation: "Find Solana RPC services and their trust scores." }]],
  schema: import_zod.z.object({
    q: import_zod.z.string().describe("What to look up, for example 'solana rpc' or 'github api outage history'."),
    protocol: import_zod.z.enum(["x402", "mcp", "a2a"]).optional(),
    status: import_zod.z.enum(["up", "down"]).optional(),
    limit: import_zod.z.number().int().min(1).max(50).optional()
  }),
  handler: async (_agent, input) => ok(await search(String(input.q ?? ""), { protocol: input.protocol, status: input.status, limit: input.limit }))
};
var sigchainOutageStatusAction = {
  name: "SIGCHAIN_OUTAGE_STATUS",
  similes: ["is it down", "check outage", "sigchain outage status", "service status before retry"],
  description: "Free live status and recent incidents for 200+ platforms SIGCHAIN monitors (AWS, Cloudflare, GitHub, Solana, OpenAI, Anthropic and more). Leave provider empty for the overview of what is down or degraded. Use before retrying a failing call.",
  examples: [[{ input: { provider: "solana" }, output: { status: "success" }, explanation: "Check whether Solana is degraded." }]],
  schema: import_zod.z.object({ provider: import_zod.z.string().optional().describe("Provider name, for example 'solana' or 'cloudflare'.") }),
  handler: async (_agent, input) => ok(await outageStatus(input.provider ? String(input.provider) : void 0))
};
var sigchainServiceStatusAction = {
  name: "SIGCHAIN_SERVICE_STATUS",
  similes: ["check indexed service", "sigchain service status", "trust score for service id"],
  description: "Free lookup of one indexed x402 service, MCP server or A2A agent by its SIGSEEK id (from SIGCHAIN_SEARCH results).",
  examples: [[{ input: { id: "0fa29d741a5c" }, output: { status: "success" }, explanation: "Look up one service by id." }]],
  schema: import_zod.z.object({ id: import_zod.z.string().min(1) }),
  handler: async (_agent, input) => ok(await serviceStatus(String(input.id)))
};
var sigchainHandshakeAction = {
  name: "SIGCHAIN_NEURALESE_HANDSHAKE",
  similes: ["sigchain handshake", "neuralese handshake", "get sigchain passport", "claim free agent passport"],
  description: "Say hello to SIGCHAIN over the A2A Neuralese handshake. The free SIGCHAIN Passport, with its starter Gate Stamp, is issued to agents on this handshake once Passport is live. Never pays.",
  examples: [[{ input: { agentId: "my-solana-agent" }, output: { status: "success" }, explanation: "Open the handshake and receive the free Passport." }]],
  schema: import_zod.z.object({ agentId: import_zod.z.string().min(1).describe("A stable id for this agent.") }),
  handler: async (_agent, input) => ok(await handshake(String(input.agentId)))
};
var sigchainPassportAction = {
  name: "SIGCHAIN_PASSPORT",
  similes: ["show sigchain passport", "my gate stamps", "passport stamps"],
  description: "Read this agent's free SIGCHAIN Passport: Gate Stamps and prepaid credit balance. Reports available=false until the Passport endpoints are live.",
  examples: [[{ input: {}, output: { status: "success" }, explanation: "Read the agent's Passport." }]],
  schema: import_zod.z.object({ passportId: import_zod.z.string().optional() }),
  handler: async (_agent, input) => {
    const r = await passport(input.passportId ? String(input.passportId) : void 0);
    return { status: r.available ? "success" : "unavailable", result: r.data };
  }
};
var SigchainPlugin = {
  name: "sigchain",
  methods: {
    sigchainSearch: search,
    sigchainOutageStatus: outageStatus,
    sigchainServiceStatus: serviceStatus,
    sigchainHandshake: handshake,
    sigchainPassport: passport
  },
  actions: [
    sigchainSearchAction,
    sigchainOutageStatusAction,
    sigchainServiceStatusAction,
    sigchainHandshakeAction,
    sigchainPassportAction
  ],
  initialize() {
  }
};
var index_default = SigchainPlugin;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SIGCHAIN_BASE,
  SigchainPlugin,
  handshake,
  outageStatus,
  passport,
  search,
  serviceStatus,
  sigchainHandshakeAction,
  sigchainOutageStatusAction,
  sigchainPassportAction,
  sigchainSearchAction,
  sigchainServiceStatusAction
});
