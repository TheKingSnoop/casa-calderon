/**
 * Makes the link-preview image (Open Graph), shown when someone shares a
 * link to the site on WhatsApp, LinkedIn, Slack and so on: the Sajama cover
 * at dusk with the name and the tagline, at 1200×630. The family chose dusk
 * and no logo (2026-12-21).
 *
 * Usage: npm run og-image [-- --logo=simple|none] [--out=<file.png>]
 *   → public/og-image.png (every page links to it: OG_IMAGE in
 *     src/lib/site.ts). No logo by default; --logo=simple adds the simple
 *     cauldron from src/app/icon.svg, to compare.
 *
 * The PNG is committed, so the build doesn't depend on the fonts of the
 * machine it runs on. Run this again if the cover, logo, name or tagline
 * change. Next.js's own image generator (next/og) can't read our WebP/AVIF
 * covers, hence sharp, which is already a dependency.
 */
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { siteConfig } from "../src/lib/site";

const WIDTH = 1200;
const HEIGHT = 630;
const COVER = "public/images/site/sajama-dusk-1920.webp";
const option = (name: string) =>
  process.argv.find((arg) => arg.startsWith(`--${name}=`))?.split("=")[1];
const LOGO = option("logo") ?? "none";
const OUT = option("out") ?? "public/og-image.png";
if (LOGO !== "simple" && LOGO !== "none") {
  console.error('--logo must be "simple" or "none"');
  process.exit(1);
}

/** The simple logo's drawing from the tab icon, in white (its <style>
 * switches colours by theme, which a PNG can't) */
function simpleLogo(): string {
  const icon = readFileSync("src/app/icon.svg", "utf8");
  const body = icon
    .replace(/^[\s\S]*?<\/style>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/class="line"/g, 'stroke="#ffffff"')
    .replace(/class="solid"/g, 'fill="#ffffff"');
  const viewBox = /viewBox="([^"]+)"/.exec(icon)![1];
  return `<svg x="80" y="110" width="150" height="150" viewBox="${viewBox}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The tagline over two lines, split at the word nearest the middle */
function twoLines(text: string): [string, string] {
  const words = text.split(" ");
  let best = 1;
  for (let i = 1; i < words.length; i++) {
    const left = words.slice(0, i).join(" ").length;
    const bestLeft = words.slice(0, best).join(" ").length;
    if (Math.abs(left - text.length / 2) < Math.abs(bestLeft - text.length / 2))
      best = i;
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

const [line1, line2] = twoLines(siteConfig.description);
const font = "Segoe UI, Helvetica, Arial, sans-serif";
// Where the text block starts: under the logo, or centred without one
const top = LOGO === "simple" ? 300 : 200;

// Same idea as the hero in dark mode: a dark wash from the left keeps the
// light text readable over the photo, which shows through on the right.
const overlay = `
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <linearGradient id="wash" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#0a0a0a" stop-opacity="0.85"/>
      <stop offset="0.55" stop-color="#0a0a0a" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#0a0a0a" stop-opacity="0.05"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#wash)"/>
  ${LOGO === "simple" ? simpleLogo() : ""}
  <text x="80" y="${top + 90}" font-family="${font}" font-size="88" font-weight="700" fill="#ffffff">${escape(siteConfig.name)}</text>
  <text x="82" y="${top + 150}" font-family="${font}" font-size="34" fill="#e5e5e5">${escape(line1)}</text>
  <text x="82" y="${top + 196}" font-family="${font}" font-size="34" fill="#e5e5e5">${escape(line2)}</text>
</svg>`;

async function main() {
  const image = await sharp(COVER)
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" })
    .composite([{ input: Buffer.from(overlay), top: 0, left: 0 }])
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toBuffer({ resolveWithObject: true });
  await sharp(image.data).toFile(OUT);
  console.log(
    `✔ ${OUT} (${image.info.width}×${image.info.height}, ${Math.round(image.data.length / 1024)} KB)`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
