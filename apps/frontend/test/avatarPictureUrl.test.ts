import { expect, test } from "bun:test";
import { avatarPictureUrl } from "../src/shared/avatar/avatarPictureUrl.ts";

test("a Discord avatar is loaded as WebP", () => {
  expect(avatarPictureUrl("https://cdn.discordapp.com/avatars/1077/af50.png")).toBe(
    "https://cdn.discordapp.com/avatars/1077/af50.webp",
  );
});

test("an animated Discord avatar stays animated", () => {
  expect(avatarPictureUrl("https://cdn.discordapp.com/avatars/1077/a_af50.gif")).toBe(
    "https://cdn.discordapp.com/avatars/1077/a_af50.webp?animated=true",
  );
});

test("any other picture is loaded as is", () => {
  expect(avatarPictureUrl("https://cdn.discordapp.com/embed/avatars/3.png")).toBe(
    "https://cdn.discordapp.com/embed/avatars/3.png",
  );
  expect(avatarPictureUrl("https://cdn.discordapp.com/avatars/1077/af50.png?size=64")).toBe(
    "https://cdn.discordapp.com/avatars/1077/af50.png?size=64",
  );
  expect(avatarPictureUrl("https://example.com/me.png")).toBe("https://example.com/me.png");
});
