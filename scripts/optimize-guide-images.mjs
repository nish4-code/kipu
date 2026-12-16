import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const directory = path.resolve(process.cwd(), "public/images/guides");
const files = await readdir(directory);
const sources = files.filter((file) => /\.(jpe?g|png)$/i.test(file));

for (const file of sources) {
  const input = path.join(directory, file);
  const output = path.join(directory, `${path.parse(file).name}.webp`);
  const before = (await stat(input)).size;

  await sharp(input)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 })
    .toFile(output);

  const after = (await stat(output)).size;
  console.log(
    `${file}: ${(before / 1024).toFixed(0)} KB -> ${path.basename(output)}: ${(after / 1024).toFixed(0)} KB`
  );

  await unlink(input);
}
