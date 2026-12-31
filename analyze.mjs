import sharp from "sharp";

const CHARS = " .:-=+*#%@";

function classify(r, g, b) {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  let tag = "";
  if (r > 150 && g > 90 && b < 110 && r > b + 40) tag = "O"; // warm / sun
  else if (b > r + 25 && b > 110) tag = "B"; // blue
  else if (g > b + 20 && g > r + 10) tag = "G"; // green
  else if (r > 120 && g < 90) tag = "R"; // red
  if (sat < 0.12) {
    const c = CHARS[Math.min(CHARS.length - 1, Math.round(lum * (CHARS.length - 1)))];
    return lum > 0.55 ? c.toLowerCase() === " " ? "." : c : c;
  }
  return tag || CHARS[Math.round(lum * (CHARS.length - 1))];
}

const files = process.argv.slice(2);
for (const f of files) {
  const { data, info } = await sharp(f)
    .resize({ width: 78, height: 44, fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  console.log("\n=== " + f + " ===");
  const stats = await sharp(f).stats();
  console.log(
    "mean RGB:",
    stats.channels.map((c) => c.mean.toFixed(0)).join(","),
    " dominant:",
    stats.dominant,
  );
  for (let y = 0; y < info.height; y++) {
    let row = "";
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * info.channels;
      row += classify(data[i], data[i + 1], data[i + 2]);
    }
    console.log(row);
  }
}
