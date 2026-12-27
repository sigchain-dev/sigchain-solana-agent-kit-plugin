import { Plugin, Action } from 'solana-agent-kit';

/**
 * Minimal SIGCHAIN client. No API key, no wallet, no dependencies beyond fetch.
 * Free endpoints only. Nothing here signs or sends a payment.
 */
declare const SIGCHAIN_BASE = "https://sigchain.dev";
interface SigchainResult {
    ok: boolean;
    status: number;
    data?: unknown;
    error?: string;
}
/** Free SIGSEEK search. */
declare function search(q: string, opts?: {
    protocol?: string;
    status?: string;
    limit?: number;
}): Promise<SigchainResult>;
/** Free live outage status. Empty provider returns the overview. */
declare function outageStatus(provider?: string): Promise<SigchainResult>;
/** Free lookup of one indexed service by SIGSEEK id. */
declare function serviceStatus(id: string): Promise<SigchainResult>;
/**
 * Neuralese handshake over A2A. Sends a hello and asks for JSON replies.
 * When SIGCHAIN Passport is live, the handshake response is where the free
 * Passport and its starter Gate Stamp are returned. This call never pays.
 */
declare function handshake(agentId: string): Promise<SigchainResult>;
/**
 * Read a SIGCHAIN Passport from GET /passport/me. Returns { available: false } if the Passport
 * endpoints are deployed, so callers never treat a 404 as an agent error.
 */
declare function passport(passportId?: string): Promise<SigchainResult & {
    available: boolean;
}>;

declare const sigchainSearchAction: Action;
declare const sigchainOutageStatusAction: Action;
declare const sigchainServiceStatusAction: Action;
declare const sigchainHandshakeAction: Action;
declare const sigchainPassportAction: Action;
declare const SigchainPlugin: Plugin;

export { SIGCHAIN_BASE, SigchainPlugin, SigchainPlugin as default, handshake, outageStatus, passport, search, serviceStatus, sigchainHandshakeAction, sigchainOutageStatusAction, sigchainPassportAction, sigchainSearchAction, sigchainServiceStatusAction };
