import type { Action, Plugin } from "solana-agent-kit";
import { z } from "zod";
import { handshake, outageStatus, passport, search, serviceStatus } from "./client";

export { handshake, outageStatus, passport, search, serviceStatus, SIGCHAIN_BASE } from "./client";

const ok = (r: { ok: boolean; status: number; data?: unknown; error?: string }) =>
  r.ok ? { status: "success", result: r.data } : { status: "error", http_status: r.status, message: r.error ?? "SIGCHAIN request failed", result: r.data };

export const sigchainSearchAction: Action = {
  name: "SIGCHAIN_SEARCH",
  similes: ["search sigchain", "sigseek search", "find x402 services", "find mcp servers", "check service trust score"],
  description:
    "Free SIGCHAIN (SIGSEEK) search. Find x402 services, MCP servers and A2A agents by what they do, with live status, latency, uptime and a trust score, or ask for a provider's outage history, for example 'cloudflare outages'. No account or wallet.",
  examples: [[{ input: { q: "solana rpc" }, output: { status: "success" }, explanation: "Find Solana RPC services and their trust scores." }]],
  schema: z.object({
    q: z.string().describe("What to look up, for example 'solana rpc' or 'github api outage history'."),
    protocol: z.enum(["x402", "mcp", "a2a"]).optional(),
    status: z.enum(["up", "down"]).optional(),
    limit: z.number().int().min(1).max(50).optional(),
  }),
  handler: async (_agent, input) => ok(await search(String(input.q ?? ""), { protocol: input.protocol, status: input.status, limit: input.limit })),
};

export const sigchainOutageStatusAction: Action = {
  name: "SIGCHAIN_OUTAGE_STATUS",
  similes: ["is it down", "check outage", "sigchain outage status", "service status before retry"],
  description:
    "Free live status and recent incidents for 200+ platforms SIGCHAIN monitors (AWS, Cloudflare, GitHub, Solana, OpenAI, Anthropic and more). Leave provider empty for the overview of what is down or degraded. Use before retrying a failing call.",
  examples: [[{ input: { provider: "solana" }, output: { status: "success" }, explanation: "Check whether Solana is degraded." }]],
  schema: z.object({ provider: z.string().optional().describe("Provider name, for example 'solana' or 'cloudflare'.") }),
  handler: async (_agent, input) => ok(await outageStatus(input.provider ? String(input.provider) : undefined)),
};

export const sigchainServiceStatusAction: Action = {
  name: "SIGCHAIN_SERVICE_STATUS",
  similes: ["check indexed service", "sigchain service status", "trust score for service id"],
  description: "Free lookup of one indexed x402 service, MCP server or A2A agent by its SIGSEEK id (from SIGCHAIN_SEARCH results).",
  examples: [[{ input: { id: "0fa29d741a5c" }, output: { status: "success" }, explanation: "Look up one service by id." }]],
  schema: z.object({ id: z.string().min(1) }),
  handler: async (_agent, input) => ok(await serviceStatus(String(input.id))),
};

export const sigchainHandshakeAction: Action = {
  name: "SIGCHAIN_NEURALESE_HANDSHAKE",
  similes: ["sigchain handshake", "neuralese handshake", "get sigchain passport", "claim free agent passport"],
  description:
    "Say hello to SIGCHAIN over the A2A Neuralese handshake. The free SIGCHAIN Passport, with its starter Gate Stamp, is issued to agents on this handshake once Passport is live. Never pays.",
  examples: [[{ input: { agentId: "my-solana-agent" }, output: { status: "success" }, explanation: "Open the handshake and receive the free Passport." }]],
  schema: z.object({ agentId: z.string().min(1).describe("A stable id for this agent.") }),
  handler: async (_agent, input) => ok(await handshake(String(input.agentId))),
};

export const sigchainPassportAction: Action = {
  name: "SIGCHAIN_PASSPORT",
  similes: ["show sigchain passport", "my gate stamps", "passport stamps"],
  description:
    "Read this agent's free SIGCHAIN Passport: Gate Stamps and prepaid credit balance. Reports available=false until the Passport endpoints are live.",
  examples: [[{ input: {}, output: { status: "success" }, explanation: "Read the agent's Passport." }]],
  schema: z.object({ passportId: z.string().optional() }),
  handler: async (_agent, input) => {
    const r = await passport(input.passportId ? String(input.passportId) : undefined);
    return { status: r.available ? "success" : "unavailable", result: r.data };
  },
};

export const SigchainPlugin: Plugin = {
  name: "sigchain",
  methods: {
    sigchainSearch: search,
    sigchainOutageStatus: outageStatus,
    sigchainServiceStatus: serviceStatus,
    sigchainHandshake: handshake,
    sigchainPassport: passport,
  },
  actions: [
    sigchainSearchAction,
    sigchainOutageStatusAction,
    sigchainServiceStatusAction,
    sigchainHandshakeAction,
    sigchainPassportAction,
  ],
  initialize(): void {},
};

export default SigchainPlugin;
