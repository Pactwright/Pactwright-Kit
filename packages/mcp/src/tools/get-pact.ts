import { z } from "zod";
import type { ToolDefinition } from "../tool.ts";

const input = z.object({ pactId: z.string().regex(/^[0-9a-fA-F]{64}$/, "a pact id is 64 hexadecimal characters") });

export const getPactTool: ToolDefinition<typeof input> = {
  name: "pactwright_get_pact",
  description:
    "Read a pact from the chain: its state, amounts, deadlines, and whether `release` would return money now. " +
    "Exact-refund pacts have no contract state; for those it says so and returns what this server saw when it bought them.",
  // A chain read: no side effects, same answer for the same ledger, but it reaches the network.
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  input,
  inputSchema: {
    type: "object",
    properties: {
      pactId: { type: "string", description: "Pact ID, 64 hex characters" },
    },
    required: ["pactId"],
  },
  handler: async (args, context) => {
    if (!context?.agent) throw new Error("Pactwright agent runtime is not initialized");
    const id = args.pactId.toLowerCase();
    // A failed chain read throws: an agent deciding whether its money is gone must not get a guess.
    const status = await context.agent.pact(id);
    const known = context.pacts?.get(id);
    if (status.found) return status;
    if (known?.terms.mode === "exact-refund") {
      return {
        found: false,
        pactId: id,
        mode: "exact-refund",
        reason: "an exact-refund pact is a plain USDC transfer to the seller, with no contract state; a refund is the seller's own transfer back",
        paymentTx: known.paymentTx ?? null,
        deliveryReceipt: known.deliveryReceipt ?? null,
        delivered: Boolean(known.deliveryReceipt),
      };
    }
    return status;
  },
};
