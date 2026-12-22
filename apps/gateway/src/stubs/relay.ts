/**
 * Relay proxy handler.
 * Proxies WebSocket connections to the relay Edge Script.
 * Also handles NIP-11 (HTTP GET with nostr+json Accept header).
 */
import { createRelayToken, RELAY_TOKEN_PARAM } from "@nsite/shared/relay-token";

/** Relay URL, signed so the relay can tell gateway traffic from direct access. */
async function signedRelayUrl(relayUrl: string): Promise<string> {
  const secret = Deno.env.get("RELAY_GATEWAY_SECRET");
  if (!secret) return relayUrl;
  const url = new URL(relayUrl);
  url.searchParams.set(RELAY_TOKEN_PARAM, await createRelayToken(secret));
  return url.toString();
}

export function handleRelay(request: Request): Response | Promise<Response> {
  const relayUrl = Deno.env.get("RELAY_URL") ?? "";
  if (!relayUrl) {
    return new Response("Relay not configured", { status: 503 });
  }

  // NIP-11: HTTP GET with Accept: application/nostr+json → proxy as HTTP
  if (
    request.method === "GET" &&
    request.headers.get("accept")?.includes("application/nostr+json")
  ) {
    return signedRelayUrl(relayUrl).then((url) =>
      fetch(url, { headers: { Accept: "application/nostr+json" } })
    );
  }

  // WebSocket upgrade → bidirectional proxy
  // Bunny uses request.upgradeWebSocket(), not Deno.upgradeWebSocket()
  // deno-lint-ignore no-explicit-any
  const upgrade = (request as any).upgradeWebSocket();
  const client = upgrade.socket as WebSocket;

  // Signing is async, so the upstream socket opens after the client handlers are attached
  let upstream: WebSocket | null = null;
  let clientClosed = false;

  // Buffer client messages until upstream is ready
  const pendingMessages: string[] = [];

  const closeUpstream = () => {
    clientClosed = true;
    if (upstream?.readyState === WebSocket.OPEN) upstream.close();
  };
  const closeClient = () => {
    if (client.readyState === WebSocket.OPEN) client.close();
  };

  client.onmessage = (e: MessageEvent) => {
    if (upstream?.readyState === WebSocket.OPEN) {
      upstream.send(e.data as string);
    } else {
      pendingMessages.push(e.data as string);
    }
  };
  client.onclose = closeUpstream;
  client.onerror = closeUpstream;

  signedRelayUrl(relayUrl).then((url) => {
    if (clientClosed) return;
    const ws = new WebSocket(url.replace(/^http/, "ws"));
    upstream = ws;

    ws.onopen = () => {
      if (clientClosed) {
        ws.close();
        return;
      }
      for (const msg of pendingMessages) {
        ws.send(msg);
      }
      pendingMessages.length = 0;
    };
    ws.onmessage = (e: MessageEvent) => {
      if (client.readyState === WebSocket.OPEN) client.send(e.data as string);
    };
    ws.onclose = closeClient;
    ws.onerror = closeClient;
  }).catch((err) => {
    console.error("Relay proxy error:", err);
    closeClient();
  });

  return upgrade.response;
}
