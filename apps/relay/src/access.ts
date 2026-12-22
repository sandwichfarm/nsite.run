import { RELAY_TOKEN_PARAM, verifyRelayToken } from "@nsite/shared/relay-token";

/**
 * Reject requests that did not come through the gateway.
 * Returns null when the request may proceed. With no secret configured the check is
 * inactive, which allows the secret to be rolled out to the gateway first.
 */
export async function rejectDirectAccess(
  request: Request,
  secret: string | undefined,
): Promise<Response | null> {
  if (!secret) return null;
  const token = new URL(request.url).searchParams.get(RELAY_TOKEN_PARAM);
  if (await verifyRelayToken(secret, token)) return null;
  return new Response("Forbidden: connect to wss://nsite.run", { status: 403 });
}
