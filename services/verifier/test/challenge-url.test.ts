/** ADR-025: the challenge endpoint a seller publishes in its account data, and what the verifier refuses to call. */
import { describe, expect, it } from "vitest";
import { challengeUrlFromDataValue } from "../src/non-delivery.ts";

const v = (s: string) => new TextEncoder().encode(s);

describe("challengeUrlFromDataValue", () => {
  it("accepts an https URL on a public host name", () => {
    expect(challengeUrlFromDataValue(v("https://api.seller.example/pactwright/challenge"))).toBe("https://api.seller.example/pactwright/challenge");
    expect(challengeUrlFromDataValue(v("  https://seller.example/c \n"))).toBe("https://seller.example/c");
  });

  it("refuses anything that would make the verifier call its own network on a seller's say-so", () => {
    for (const bad of [
      "http://seller.example/c",
      "https://user:pw@seller.example/c",
      "https://localhost/c",
      "https://metadata.google.internal/c",
      "https://printer.local/c",
      "https://169.254.169.254/latest",
      "https://10.0.0.1/c",
      "https://[::1]/c",
      "https://intranet/c",
      "ftp://seller.example/c",
      "not a url",
      "",
    ]) {
      expect(challengeUrlFromDataValue(v(bad)), bad).toBeNull();
    }
  });
});
