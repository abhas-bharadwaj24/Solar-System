import sharp from "sharp";

const files = process.argv.slice(2);
for (const f of files) {
  const img = sharp(f);
  const meta = await img.metadata();
  const { data, info } = await sharp(f)
    .resize({ width: 40, height: 22, fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  console.log("\n=== " + f + " (" + meta.width + "x" + meta.height + ") ===");
  for (let y = 0; y < info.height; y++) {
    const row = [];
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 3;
      const hex =
        "#" +
        [data[i], data[i + 1], data[i + 2]]
          .map((v) => v.toString(16).padStart(2, "0"))
          .join("");
      row.push(hex);
    }
    console.log(row.join(" "));
  }
}
