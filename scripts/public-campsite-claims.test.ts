import assert from "node:assert/strict";
import test from "node:test";
import { getFeeEvidence, publicCampsiteClaims, publicMatchClaims } from "../src/lib/curation/public-campsite-claims";

test("paid official records override stale free flags in cards, detail and static matching", () => {
  for (const [id, min] of [["gc-101520", 17000], ["gc-420", 90000], ["gc-550", 80000]] as const) {
    assert.equal(getFeeEvidence(id)?.min, min);
    assert.equal(publicCampsiteClaims({ id, price1Night: 0, isFree: true }).price1Night, min);
    assert.equal(publicCampsiteClaims({ id, price1Night: 0, isFree: true }).isFree, false);
    const match = publicMatchClaims({ id, price1Night: 0, themes: ["무료", "가성비", "차박"], chabakTrustLevel: "confirmed" });
    assert.equal(match.price1Night, min);
    assert.ok(!match.themes.includes("무료"));
    if (id === "gc-550") {
      assert.equal(publicCampsiteClaims({ id, isChabak: true }).isChabak, false);
      assert.equal(match.chabakTrustLevel, null);
      assert.ok(!match.themes.includes("차박"));
    }
  }
});
test("missing or unconfirmed rates never render as free", () => {
  assert.equal(publicCampsiteClaims({ id: "unknown", isFree: true }).isFree, false);
  assert.equal(publicCampsiteClaims({ id: "unknown", price1Night: 0 }).price1Night, null);
  assert.equal(publicCampsiteClaims({ id: "genuine", price1Night: 0, isFree: true }).isFree, true);
  assert.equal(publicMatchClaims({ id: "unknown", price1Night: 0, themes: [], chabakTrustLevel: null }).price1Night, null);
});
