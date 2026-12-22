import { assertEquals } from "@std/assert";
import { createRelayToken } from "@nsite/shared/relay-token";
import { rejectDirectAccess } from "./access.ts";

const URL_BASE = "https://relay.example/";

Deno.test("relay access: rejects a direct request", async () => {
  const res = await rejectDirectAccess(new Request(URL_BASE), "secret");
  assertEquals(res?.status, 403);
});

Deno.test("relay access: allows a gateway-signed request", async () => {
  const token = await createRelayToken("secret");
  assertEquals(await rejectDirectAccess(new Request(`${URL_BASE}?gw=${token}`), "secret"), null);
});

Deno.test("relay access: inactive without a secret", async () => {
  assertEquals(await rejectDirectAccess(new Request(URL_BASE), undefined), null);
});
