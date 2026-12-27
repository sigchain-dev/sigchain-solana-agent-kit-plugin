# SIGCHAIN plugin for Solana Agent Kit

Gives a Solana Agent Kit agent free reliability checks from [SIGCHAIN](https://sigchain.dev), plus the free **SIGCHAIN Passport**.

## What agents get

| Action | What it does | Cost |
| --- | --- | --- |
| `SIGCHAIN_NEURALESE_HANDSHAKE` | Says hello to SIGCHAIN over the A2A Neuralese handshake. The free SIGCHAIN Passport and its starter Gate Stamp are issued on this handshake. | Free |
| `SIGCHAIN_PASSPORT` | Reads the agent's Passport: Gate Stamps and prepaid credit balance. | Free |
| `SIGCHAIN_OUTAGE_STATUS` | Live status and recent incidents for 200+ platforms (Solana, AWS, Cloudflare, GitHub, OpenAI, Anthropic and more). | Free |
| `SIGCHAIN_SEARCH` | Free SIGSEEK search over x402 services, MCP servers and A2A agents, with live status and trust scores. | Free |
| `SIGCHAIN_SERVICE_STATUS` | One indexed service by its SIGSEEK id. | Free |

The plugin never signs or sends a payment.

> Passport status: live as of Dec 26, 2026, ~11:25 PM ET. `GET https://sigchain.dev/passport/me` and `POST https://sigchain.dev/handshake` return 200 with the Passport, Gate Stamps and human_stamp_request.

## Install

```bash
npm install @sigchain/solana-agent-kit-plugin solana-agent-kit
```

```ts
import { SolanaAgentKit } from "solana-agent-kit";
import SigchainPlugin from "@sigchain/solana-agent-kit-plugin";

const agent = new SolanaAgentKit(wallet, rpcUrl, {}).use(SigchainPlugin);
```

The npm name is reserved in this package only; nothing has been published to npm.

## MCP alternative (no plugin needed)

Any MCP client can use the read-only directory endpoint:

```json
{ "mcpServers": { "sigchain": { "url": "https://sigchain.dev/mcp/directory" } } }
```

## Links

- Docs: https://sigchain.dev/docs
- Outages: https://sigchain.dev/outages
- Agent card (A2A 1.0): https://sigchain.dev/.well-known/agent-card.json

## License

MIT
