import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { formEncode, idempotencyKey, isMissingStripeObject, StripeError, membershipColumns, shouldApplySubscription, signPayload, verifyStripeSignature } from "./stripe.ts";

Deno.test("formEncode uses Stripe's bracket syntax", () => {
  const s = formEncode({
    mode: "subscription",
    line_items: [{ price: "price_123", quantity: 1 }],
    subscription_data: { metadata: { user_id: "u1" } },
    skipped: undefined,
  });
  assertEquals(
    decodeURIComponent(s),
    "mode=subscription&line_items[0][price]=price_123&line_items[0][quantity]=1&subscription_data[metadata][user_id]=u1",
  );
});

Deno.test("verifyStripeSignature accepts a correct signature and rejects tampering", async () => {
  const secret = "whsec_test";
  const payload = '{"id":"evt_1","type":"customer.subscription.updated"}';
  const t = 1_700_000_000;
  const v1 = await signPayload(secret, t, payload);
  const header = `t=${t},v1=${v1}`;
  assert(await verifyStripeSignature(payload, header, secret, t + 10));
  assert(!(await verifyStripeSignature(payload + " ", header, secret, t + 10)), "tampered body");
  assert(!(await verifyStripeSignature(payload, header, "whsec_other", t + 10)), "wrong secret");
  assert(!(await verifyStripeSignature(payload, header, secret, t + 3600)), "replayed too late");
  assert(!(await verifyStripeSignature(payload, null, secret, t)), "missing header");
  assert(await verifyStripeSignature(payload, `t=${t},v1=deadbeef,v1=${v1}`, secret, t), "any v1 may match");
});

Deno.test("membershipColumns reads the period end from either API shape", () => {
  const old = membershipColumns({ id: "sub_1", customer: "cus_1", status: "active", current_period_end: 1_800_000_000 });
  assertEquals(old.current_period_end, new Date(1_800_000_000_000).toISOString());
  const neu = membershipColumns({
    id: "sub_2", customer: "cus_2", status: "past_due", cancel_at_period_end: true,
    items: { data: [{ current_period_end: 1_800_000_000, price: { id: "price_9" } }] },
  });
  assertEquals(neu.current_period_end, new Date(1_800_000_000_000).toISOString());
  assertEquals(neu.price_id, "price_9");
  assertEquals(neu.cancel_at_period_end, true);
});

Deno.test("shouldApplySubscription: a dead duplicate never overwrites a live subscription", () => {
  const live = { stripe_subscription_id: "sub_live", status: "active" };
  assertEquals(shouldApplySubscription(live, { id: "sub_dup", status: "canceled" }), false);
  assertEquals(shouldApplySubscription(live, { id: "sub_dup", status: "incomplete_expired" }), false);
  assertEquals(shouldApplySubscription({ stripe_subscription_id: "sub_live", status: "past_due" }, { id: "sub_dup", status: "canceled" }), false);
});

Deno.test("shouldApplySubscription: same subscription, entitling newcomer, or empty row always apply", () => {
  assert(shouldApplySubscription(null, { id: "sub_1", status: "canceled" }));
  assert(shouldApplySubscription({ stripe_subscription_id: null, status: "none" }, { id: "sub_1", status: "active" }));
  assert(shouldApplySubscription({ stripe_subscription_id: "sub_1", status: "active" }, { id: "sub_1", status: "canceled" }));
  assert(shouldApplySubscription({ stripe_subscription_id: "sub_old", status: "canceled" }, { id: "sub_new", status: "active" }));
  assert(shouldApplySubscription({ stripe_subscription_id: "sub_old", status: "active" }, { id: "sub_new", status: "trialing" }));
  assert(shouldApplySubscription({ stripe_subscription_id: "sub_old", status: "canceled" }, { id: "sub_new", status: "incomplete" }));
});

Deno.test("idempotencyKey is stable, param-sensitive and hides its inputs", async () => {
  const a = await idempotencyKey("nv-cust", "user-1", "a@b.c");
  assertEquals(a, await idempotencyKey("nv-cust", "user-1", "a@b.c"));
  assertEquals(a.startsWith("nv-cust-"), true);
  assertEquals(a.length, "nv-cust-".length + 40);
  assertEquals(a.includes("user-1") || a.includes("a@b.c"), false);
  assertEquals(a === await idempotencyKey("nv-cust", "user-1", "x@b.c"), false);
  // Part boundaries matter: ("ab","c") != ("a","bc").
  assertEquals(await idempotencyKey("k", "ab", "c") === await idempotencyKey("k", "a", "bc"), false);
});

Deno.test("isMissingStripeObject: only 404 / resource_missing are permanent", () => {
  assert(isMissingStripeObject(new StripeError(404, "resource_missing", "No such subscription")));
  assert(isMissingStripeObject(new StripeError(400, "resource_missing", "No such subscription")));
  assert(!isMissingStripeObject(new StripeError(401, undefined, "bad key")));
  assert(!isMissingStripeObject(new StripeError(429, "rate_limit", "slow down")));
  assert(!isMissingStripeObject(new StripeError(500, undefined, "boom")));
  assert(!isMissingStripeObject(new Error("timeout")));
  assert(!isMissingStripeObject(null));
});
