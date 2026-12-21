import assert from "node:assert";
import { TestPaymentProvider } from "./test-payment-provider.ts";

describe("TestPaymentProvider", () => {
  const provider = new TestPaymentProvider();

  it("approves the purchase right away, without charging and without a pix", async () => {
    const result = await provider.charge({ purchaseId: "p-1", userId: "u-1", quantity: 1_000, amountCents: 100_000 });

    assert.deepStrictEqual(result, { providerTransactionId: "test:p-1", status: "PAID", pixCopyPaste: null });
    assert.strictEqual(provider.name, "TEST");
  });

  it("approves a purchase left pending", async () => {
    assert.strictEqual(await provider.status(), "PAID");
  });
});
