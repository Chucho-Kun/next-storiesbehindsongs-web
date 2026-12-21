import assert from "node:assert/strict";
import { test } from "node:test";
import {
  adSlotLayout,
  adSlotViewParams,
  isSlotVisible,
  SLOT_VIEW_THRESHOLD,
} from "./ad-slot";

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

test("auto layout keeps minHeight and full-width responsive", () => {
  assert.deepEqual(adSlotLayout({ format: "auto", minHeight: "280px" }), {
    containerStyle: { minHeight: "280px" },
    insStyle: { display: "block" },
    fullWidthResponsive: "true",
  });
});

test("in-article layout centers the block and fluid omits full-width responsive", () => {
  assert.deepEqual(
    adSlotLayout({ format: "fluid", layout: "in-article", minHeight: "250px" }),
    {
      containerStyle: { minHeight: "250px" },
      insStyle: { display: "block", textAlign: "center" },
      fullWidthResponsive: undefined,
    },
  );
});

test("fixed size reserves the exact box and disables responsive expansion", () => {
  assert.deepEqual(
    adSlotLayout({
      format: "auto",
      minHeight: "280px",
      width: 300,
      height: 250,
    }),
    {
      containerStyle: { minHeight: "250px", width: "300px" },
      insStyle: { display: "inline-block", width: "300px", height: "250px" },
      fullWidthResponsive: "false",
    },
  );
});

test("fixed size keeps in-article centering", () => {
  assert.deepEqual(
    adSlotLayout({
      format: "auto",
      layout: "in-article",
      minHeight: "280px",
      width: 336,
      height: 280,
    }),
    {
      containerStyle: { minHeight: "280px", width: "336px" },
      insStyle: {
        display: "inline-block",
        textAlign: "center",
        width: "336px",
        height: "280px",
      },
      fullWidthResponsive: "false",
    },
  );
});

test("partial fixed size falls back to the current responsive layout", () => {
  const fallback = {
    containerStyle: { minHeight: "280px" },
    insStyle: { display: "block" },
    fullWidthResponsive: "true",
  };
  assert.deepEqual(
    adSlotLayout({ format: "auto", minHeight: "280px", width: 300 }),
    fallback,
  );
  assert.deepEqual(
    adSlotLayout({ format: "auto", minHeight: "280px", height: 250 }),
    fallback,
  );
});

test("non-positive or non-finite fixed sizes fall back to responsive", () => {
  const fallback = {
    containerStyle: { minHeight: "280px" },
    insStyle: { display: "block" },
    fullWidthResponsive: "true",
  };
  for (const [width, height] of [
    [0, 250],
    [300, 0],
    [-300, 250],
    [300, -250],
    [Number.NaN, 250],
    [300, Number.POSITIVE_INFINITY],
  ]) {
    assert.deepEqual(
      adSlotLayout({ format: "auto", minHeight: "280px", width, height }),
      fallback,
    );
  }
});
