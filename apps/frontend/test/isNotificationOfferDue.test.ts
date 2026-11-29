import { expect, test } from "bun:test";
import { isNotificationOfferDue } from "../src/features/pairing-alert/offer/isNotificationOfferDue.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
const now = 100 * DAY_MS;

test("a Player who never answered is offered notifications", () => {
  expect(isNotificationOfferDue("default", null, now)).toBe(true);
});

test("a Player who said not now is offered them again 7 days later, not before", () => {
  expect(isNotificationOfferDue("default", now - 7 * DAY_MS + 1, now)).toBe(false);
  expect(isNotificationOfferDue("default", now - 7 * DAY_MS, now)).toBe(true);
});

test("a browser that already granted, refused or cannot notify is never offered them", () => {
  for (const access of ["granted", "denied", "unsupported"] as const)
    expect(isNotificationOfferDue(access, null, now)).toBe(false);
});
