// Run once from the backend folder:  node download-images.js
// Downloads every product image used in seed.js into frontend/public/images
// and rewrites seed.js to point at the saved files.
const fs = require("fs");
const path = require("path");

const seedFile = path.join(__dirname, "seed.js");
const outDir = path.join(__dirname, "..", "frontend", "public", "images");

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const lines = fs.readFileSync(seedFile, "utf8").split("\n");
  let saved = 0;

  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/name: "([^"]+)".*image: img\("([^"]+)"\)/);
    if (!m) continue; // not a product line, or already converted
    const [, name, id] = m;
    const file = `${slug(name)}.jpg`;
    const url = `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fs.writeFileSync(path.join(outDir, file), Buffer.from(await res.arrayBuffer()));
      lines[i] = lines[i].replace(/img\("[^"]+"\)/, `"/images/${file}"`);
      console.log("Saved", file);
      saved++;
    } catch (err) {
      console.log("FAILED:", name, "-", err.message, "(left unchanged)");
    }
  }

  fs.writeFileSync(seedFile, lines.join("\n"));
  console.log(`\nDone. ${saved} images saved to frontend/public/images`);
  console.log("Now run: npm run seed");
})();