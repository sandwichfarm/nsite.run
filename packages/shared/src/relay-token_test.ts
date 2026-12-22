import { assertEquals } from "@std/assert";
import { createRelayToken, verifyRelayToken } from "./relay-token.ts";

const NOW = 1_800_000_000_000;

Deno.test("relay token: accepts a fresh token", async () => {
  const token = await createRelayToken("secret", NOW);
  assertEquals(await verifyRelayToken("secret", token, NOW), true);
});

Deno.test("relay token: rejects an expired token", async () => {
  const token = await createRelayToken("secret", NOW);
  assertEquals(await verifyRelayToken("secret", token, NOW + 61_000), false);
});

Deno.test("relay token: rejects a token signed with another secret", async () => {
  const token = await createRelayToken("other", NOW);
  assertEquals(await verifyRelayToken("secret", token, NOW), false);
});

Deno.test("relay token: rejects an altered expiry", async () => {
  const [expiry, mac] = (await createRelayToken("secret", NOW)).split(".");
  assertEquals(await verifyRelayToken("secret", `${Number(expiry) + 999}.${mac}`, NOW), false);
});

Deno.test("relay token: rejects missing and malformed tokens", async () => {
  for (const token of [null, "", "abc", "123.", "123.zz"]) {
    assertEquals(await verifyRelayToken("secret", token, NOW), false);
  }
});
