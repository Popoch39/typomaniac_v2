// Discord serves every avatar as WebP too: a fraction of the PNG's bytes at the same resolution.
const DISCORD_AVATAR = /^(https:\/\/cdn\.discordapp\.com\/avatars\/[^?#]+)\.(png|gif)$/;

/** Where an Avatar's picture is loaded from: a Discord avatar in its lightest format, any other URL as is. */
export function avatarPictureUrl(avatarUrl: string): string {
  const discord = DISCORD_AVATAR.exec(avatarUrl);
  if (!discord) return avatarUrl;
  const [, path, extension] = discord;
  // An animated avatar (a GIF) stays animated.
  return extension === "gif" ? `${path}.webp?animated=true` : `${path}.webp`;
}
