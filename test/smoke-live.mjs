// Live smoke test against https://sigchain.dev free endpoints. Spends nothing.
import { handshake, outageStatus, passport, search, serviceStatus } from "../dist/index.js";

const results = {};
results.search = await search("solana rpc", { limit: 2 });
results.outages = await outageStatus();
results.handshake = await handshake("sak-smoke-test");
results.passport = await passport();
for (const [k, v] of Object.entries(results)) {
  console.log(k, "http", v.status, "ok", v.ok, v.available === undefined ? "" : "available=" + v.available);
}
const failed = [results.search, results.outages, results.handshake].filter((r) => !r.ok);
process.exit(failed.length ? 1 : 0);
