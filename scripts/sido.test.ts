import assert from "node:assert/strict";
import test from "node:test";
import { shortSido, sidoVariants } from "../src/lib/curation/sido";

test("short and long province names resolve to the same rows", () => {
  assert.deepEqual(sidoVariants("충북"), ["충북", "충청북"]);
  assert.deepEqual(sidoVariants("충청북"), ["충북", "충청북"]);
  assert.equal(shortSido("전라남"), "전남");
  assert.deepEqual(sidoVariants("경기"), ["경기"]);
});
