import assert from "node:assert/strict";
import { test } from "node:test";
import { adSlotViewParams, isSlotVisible, SLOT_VIEW_THRESHOLD } from "./ad-slot";

test("half on screen counts as visible", () => {
  assert.equal(
    isSlotVisible([{ isIntersecting: true, intersectionRatio: SLOT_VIEW_THRESHOLD }]),
    true,
  );
});

test("above the threshold counts as visible", () => {
  assert.equal(isSlotVisible([{ isIntersecting: true, intersectionRatio: 0.9 }]), true);
});

test("below the threshold does not count", () => {
  assert.equal(isSlotVisible([{ isIntersecting: true, intersectionRatio: 0.49 }]), false);
});

test("intersecting but with zero ratio does not count", () => {
  assert.equal(isSlotVisible([{ isIntersecting: true, intersectionRatio: 0 }]), false);
});

test("not intersecting never counts, even with a stale ratio", () => {
  assert.equal(isSlotVisible([{ isIntersecting: false, intersectionRatio: 1 }]), false);
});

test("any visible entry in the batch is enough", () => {
  assert.equal(
    isSlotVisible([
      { isIntersecting: false, intersectionRatio: 0 },
      { isIntersecting: true, intersectionRatio: 0.6 },
    ]),
    true,
  );
});

test("an empty batch is not visible", () => {
  assert.equal(isSlotVisible([]), false);
});

test("params use the resolved format and a none layout", () => {
  assert.deepEqual(
    adSlotViewParams({ slot: "7533649128", pathname: "/read/nirvana/polly/" }),
    {
      ad_slot: "7533649128",
      ad_format: "auto",
      ad_layout: "none",
      page_path: "/read/nirvana/polly/",
    },
  );
});

test("params keep the declared format and layout", () => {
  assert.deepEqual(
    adSlotViewParams({
      slot: "7533649128",
      format: "fluid",
      layout: "in-article",
      pathname: "/read/nirvana/polly/",
    }),
    {
      ad_slot: "7533649128",
      ad_format: "fluid",
      ad_layout: "in-article",
      page_path: "/read/nirvana/polly/",
    },
  );
});
