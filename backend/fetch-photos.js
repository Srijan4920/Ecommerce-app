// Gives every product a REAL photo.
//
// For each product it searches Pixabay (free stock photos), downloads the best match into
// frontend/public/products/ and saves that path in the database, so the photos are served
// from your own site (no hotlinking, nothing breaks if a website changes).
//
// ONE-TIME SETUP
//   1. Make a free account at https://pixabay.com  (Sign up / Log in)
//   2. Open https://pixabay.com/api/docs/  -> your key is shown in the green box ("Key: ...")
//   3. Add this line to backend/.env :     PIXABAY_API_KEY=your_key_here
//
// USAGE (run inside the backend folder)
//   node fetch-photos.js                      -> products that still have a generated picture
//   node fetch-photos.js --all                -> redo every product
//   node fetch-photos.js --only "Door Mat"    -> just one product
//   node fetch-photos.js --only "Door Mat" --pick 3     -> use the 3rd search result instead
//   node fetch-photos.js --only "Door Mat" --query "welcome doormat"   -> search other words
//
// It is safe to stop and re-run: finished products are skipped.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Product = require("./models/Product");

const KEY = process.env.PIXABAY_API_KEY;
const OUT_DIR = path.join(__dirname, "..", "frontend", "public", "products");

// ---- command line options ----
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const value = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const only = value("only");
const pick = Math.max(1, parseInt(value("pick") || "1", 10));
const customQuery = value("query");

// Words that confuse photo search; extra hints for products that are hard to find.
const OVERRIDES = {
  "door mat": "doormat",
  "mirror round": "round wall mirror",
  "curtains pair": "window curtains",
  "sweat headband": "sports headband",
  "index cards 100": "index cards",
  "memory card 128gb": "micro sd card",
  "phone cooling fan": "phone cooler",
  "gaming mouse pad xl": "mouse pad",
  "backpack pencil case": "pencil case",
  "tennis ball pack": "tennis balls",
  "jump rope weighted": "jump rope",
  "sticky notes pack": "sticky notes",
  "paper clips box": "paper clips",
  "ruler steel 30cm": "steel ruler",
  "planner weekly": "weekly planner",
  "hardbound diary 2027": "diary notebook",
  "smart plug wi-fi": "smart plug",
  "glass water jug": "glass water jug",
  "photo frame set": "photo frames wall",
  "hanging fairy lights": "fairy lights",
};
const cleanQuery = (name) =>
  OVERRIDES[name.toLowerCase()] ||
  name
    .replace(/\b(pack|pair|set|size|pro|xl|hd)\b/gi, "")
    .replace(/\b\S*\d\S*\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function searchPhoto(query, n) {
  const url =
    `https://pixabay.com/api/?key=${encodeURIComponent(KEY)}&q=${encodeURIComponent(query)}` +
    `&image_type=photo&safesearch=true&per_page=${Math.max(n, 5)}`;
  const res = await fetch(url);
  if (res.status === 400 || res.status === 401 || res.status === 403)
    throw new Error("Pixabay rejected the request. Check PIXABAY_API_KEY in .env");
  if (res.status === 429) throw new Error("RATE_LIMIT");
  if (!res.ok) throw new Error(`Pixabay search failed (${res.status})`);
  const data = await res.json();
  const hit = (data.hits || [])[n - 1];
  return hit ? { url: hit.webformatURL, by: hit.user } : null;
}

async function download(url, file) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed (${res.status})`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

(async () => {
  if (!KEY) {
    console.error("Missing PIXABAY_API_KEY. Get a free key at https://pixabay.com/api/docs/ and add it to backend/.env");
    process.exit(1);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await mongoose.connect(process.env.MONGO_URI);

  try {
    let products = await Product.find();
    if (only) products = products.filter((p) => p.name.toLowerCase() === only.toLowerCase());
    else if (!flag("all")) products = products.filter((p) => !p.image || p.image.startsWith("data:"));

    if (!products.length) return console.log("Nothing to do. (Use --all to redo every product.)");
    console.log(`Fetching photos for ${products.length} product(s)...\n`);

    let done = 0;
    const failed = [];
    for (const p of products) {
      const query = customQuery || cleanQuery(p.name);
      try {
        const photo = await searchPhoto(query, pick);
        if (!photo) throw new Error(`no photo found for "${query}"`);
        const file = `${slug(p.name)}.jpg`;
        await download(photo.url, path.join(OUT_DIR, file));
        p.image = `/products/${file}`;
        await p.save();
        done++;
        console.log(`OK    ${p.name}  <-  "${query}"  (photo by ${photo.by})`);
      } catch (err) {
        if (err.message === "RATE_LIMIT") {
          console.log("\nPixabay rate limit reached. Wait a few minutes and run the same command again - finished products are skipped.");
          break;
        }
        failed.push(p.name);
        console.log(`FAIL  ${p.name}: ${err.message}`);
      }
      await sleep(350); // be polite to the free API
    }
    console.log(`\nDone: ${done} updated, ${failed.length} failed.`);
    if (failed.length) console.log("Retry those with:  node fetch-photos.js --only \"<name>\" --query \"other words\"");
    console.log("Wrong photo? Use --only \"<name>\" --pick 2 (or 3, 4, 5) to try the next result.");
    console.log("Now commit and push the frontend/public/products folder so Vercel serves the photos.");
  } finally {
    await mongoose.disconnect();
  }
})();
