// Adds 120 more products WITHOUT deleting the ones you already have.
// Run once with:   node seed-more.js
// Safe to run again: products whose name already exists are skipped.
//
// Images: each product gets a small generated picture (category colour + icon + name),
// so every card looks consistent and nothing depends on an outside website.
// Later you can replace any product's "image" with a real photo URL.
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const CATEGORIES = {
  Electronics: {
    color: "#2563eb",
    items: [
      ["Bluetooth Speaker", 1799, "Portable waterproof speaker with 12-hour battery and punchy bass.", "🔊"],
      ["Power Bank 20000mAh", 1599, "Fast-charging power bank with dual USB ports and an LED battery indicator.", "🔋"],
      ["USB-C Fast Charger", 899, "33W wall charger that powers phones and tablets quickly and safely.", "🔌"],
      ["Wireless Earbuds", 2199, "True wireless earbuds with noise reduction and a pocket charging case.", "🎧"],
      ["Webcam HD 1080p", 1999, "Full HD webcam with built-in microphone for classes and meetings.", "📷"],
      ["Gaming Mouse Pad XL", 599, "Extra-large stitched-edge mouse pad with a smooth, non-slip surface.", "🖱️"],
      ["Laptop Stand", 1199, "Foldable aluminium stand that raises your screen to eye level.", "💻"],
      ["USB Hub 4-Port", 749, "Compact hub adding four USB 3.0 ports to any laptop.", "🔗"],
      ["Smart LED Bulb", 449, "Colour-changing Wi-Fi bulb you can control from your phone.", "💡"],
      ["Portable SSD 500GB", 4499, "Pocket-size solid state drive with fast read and write speeds.", "💾"],
      ["Wireless Keyboard", 1399, "Slim quiet-key keyboard with a long-lasting battery and USB receiver.", "⌨️"],
      ["Action Camera", 5999, "4K waterproof action camera with a wide-angle lens and mounts included.", "🎥"],
      ["Fitness Band", 2299, "Lightweight band tracking steps, sleep and heart rate for 10 days per charge.", "⌚"],
      ["Phone Tripod", 699, "Flexible tripod with a Bluetooth remote for photos and videos.", "📱"],
      ["HDMI Cable 2m", 349, "High-speed 4K HDMI cable with gold-plated connectors.", "📺"],
      ["Wi-Fi Router Dual Band", 2599, "Dual-band router with strong coverage for the whole house.", "📶"],
      ["Noise Cancelling Headset", 3299, "Over-ear headset with active noise cancellation and a boom mic.", "🎧"],
      ["Phone Cooling Fan", 999, "Clip-on cooling fan that keeps your phone cool while gaming.", "🌀"],
      ["Memory Card 128GB", 899, "High-speed microSD card for phones, cameras and drones.", "💳"],
      ["Mini Projector", 7999, "Portable LED projector for movies and presentations up to 120 inches.", "📽️"],
      ["E-Reader 6 inch", 8499, "Glare-free e-ink reader with adjustable warm light and weeks of battery.", "📖"],
      ["Smart Plug Wi-Fi", 599, "Switch appliances on and off from your phone or with voice commands.", "🔌"],
      ["Car Phone Holder", 499, "Strong magnetic dashboard mount that fits all phone sizes.", "🚗"],
      ["Drawing Tablet", 3799, "Pen tablet for digital art and note taking with a battery-free stylus.", "✏️"],
    ],
  },
  Fashion: {
    color: "#db2777",
    items: [
      ["Denim Jacket", 2199, "Classic washed denim jacket with a comfortable relaxed fit.", "🧥"],
      ["Cotton T-Shirt", 499, "Soft 100% cotton round-neck tee that stays comfortable all day.", "👕"],
      ["Slim Fit Jeans", 1699, "Stretch denim jeans with a modern slim cut.", "👖"],
      ["Hooded Sweatshirt", 1399, "Warm fleece-lined hoodie with a front pocket and adjustable hood.", "🧶"],
      ["Formal Shirt", 1199, "Wrinkle-resistant formal shirt for college events and interviews.", "👔"],
      ["Casual Sneakers", 1999, "Everyday canvas sneakers with a cushioned insole.", "👟"],
      ["Leather Wallet", 799, "Slim genuine leather wallet with card slots and a coin pocket.", "👛"],
      ["Analog Wrist Watch", 1799, "Minimal analog watch with a stainless steel case and leather strap.", "⌚"],
      ["Baseball Cap", 349, "Adjustable cotton cap with a curved brim.", "🧢"],
      ["Wool Scarf", 599, "Soft knitted scarf that keeps you warm in winter.", "🧣"],
      ["Leather Belt", 649, "Durable leather belt with a polished metal buckle.", "🪢"],
      ["Sports Socks 3-Pack", 299, "Breathable cushioned socks for running and the gym.", "🧦"],
      ["Track Pants", 999, "Lightweight stretch track pants with zip pockets.", "👖"],
      ["Polo T-Shirt", 799, "Classic collar polo in a breathable cotton blend.", "👕"],
      ["Canvas Tote Bag", 449, "Roomy reusable tote bag for books, groceries and daily use.", "👜"],
      ["Sling Bag", 899, "Compact cross-body bag with a secure zip and padded strap.", "🎒"],
      ["Flip Flops", 399, "Comfortable lightweight slippers with a non-slip sole.", "🩴"],
      ["Printed Kurta", 1299, "Cotton kurta with a modern print, perfect for festivals and college.", "👘"],
      ["Winter Gloves", 499, "Touchscreen-friendly gloves lined with warm fleece.", "🧤"],
      ["Raincoat", 1099, "Lightweight waterproof raincoat that folds into its own pouch.", "🌧️"],
      ["Formal Shoes", 2499, "Polished faux-leather lace-ups for a sharp professional look.", "👞"],
      ["Beanie Cap", 299, "Stretchy knit beanie for cold mornings.", "🧢"],
      ["Aviator Sunglasses", 1199, "Metal-frame aviators with UV400 protection.", "🕶️"],
      ["Cotton Shorts", 599, "Relaxed-fit shorts with an elastic waist and drawstring.", "🩳"],
    ],
  },
  Home: {
    color: "#d97706",
    items: [
      ["Stainless Steel Bottle", 599, "Insulated 750ml bottle that keeps drinks cold 24h or hot 12h.", "🧴"],
      ["Table Fan", 1799, "Quiet three-speed table fan with oscillation.", "🌀"],
      ["Wall Clock", 699, "Silent sweep wall clock with a clean modern dial.", "🕰️"],
      ["Cotton Bedsheet Set", 1299, "Double bedsheet with two pillow covers in a soft cotton weave.", "🛏️"],
      ["Cushion Cover Set", 499, "Set of 5 decorative cushion covers in matching prints.", "🛋️"],
      ["Aroma Diffuser", 1099, "Ultrasonic diffuser with soft night light and auto shut-off.", "🌿"],
      ["Storage Boxes 3-Set", 799, "Stackable fabric storage boxes for wardrobes and shelves.", "📦"],
      ["Non-Stick Frying Pan", 899, "Induction-friendly non-stick pan with a heat-proof handle.", "🍳"],
      ["Electric Kettle", 1099, "1.5L stainless steel kettle with auto cut-off.", "☕"],
      ["Dinner Plate Set", 1499, "Set of 6 durable ceramic dinner plates.", "🍽️"],
      ["Wall Shelf Set", 899, "Floating wall shelves in a set of three for books and decor.", "📚"],
      ["Indoor Plant Pot", 349, "Matte ceramic planter with a drainage tray.", "🪴"],
      ["Table Lamp", 1199, "Bedside lamp with a fabric shade and warm glow.", "🛋️"],
      ["Door Mat", 299, "Heavy-duty anti-slip mat that traps dust and dirt.", "🚪"],
      ["Laundry Basket", 549, "Foldable breathable basket with strong carry handles.", "🧺"],
      ["Kitchen Knife Set", 1399, "5-piece stainless steel knife set with a wooden block.", "🔪"],
      ["Glass Water Jug", 499, "1.5L borosilicate jug with a leak-proof lid.", "🫗"],
      ["Mirror Round", 1299, "Round wall mirror with a slim metal frame.", "🪞"],
      ["Bath Towel Set", 999, "Set of 2 absorbent quick-dry cotton towels.", "🛁"],
      ["Lunch Box", 649, "Leak-proof 3-compartment lunch box with a spoon.", "🍱"],
      ["Photo Frame Set", 799, "Collage set of 6 frames for walls and shelves.", "🖼️"],
      ["Hanging Fairy Lights", 399, "10m string of warm LED lights for rooms and festivals.", "✨"],
      ["Spice Rack", 1099, "Rotating 12-jar spice rack for the kitchen counter.", "🧂"],
      ["Curtains Pair", 1599, "Two room-darkening curtains with eyelet rings.", "🪟"],
    ],
  },
  Fitness: {
    color: "#16a34a",
    items: [
      ["Dumbbell Set 10kg", 1999, "Pair of adjustable dumbbells with anti-slip grips.", "🏋️"],
      ["Resistance Bands Set", 699, "Five bands of different strengths for full-body workouts.", "💪"],
      ["Skipping Rope", 249, "Speed rope with ball bearings and comfortable handles.", "🤸"],
      ["Gym Gloves", 449, "Padded gloves with wrist support for lifting.", "🧤"],
      ["Foam Roller", 899, "Firm foam roller for muscle recovery and mobility.", "🧘"],
      ["Push-Up Bars", 599, "Non-slip bars that protect your wrists during push-ups.", "💪"],
      ["Shaker Bottle", 349, "700ml protein shaker with a mixing ball and leak-proof lid.", "🥤"],
      ["Ab Wheel", 549, "Dual-wheel roller with foam handles for core training.", "🛞"],
      ["Yoga Block Pair", 599, "High-density foam blocks to deepen your stretches.", "🧘"],
      ["Gym Duffel Bag", 1299, "Spacious duffel with a shoe compartment and wet pocket.", "🎒"],
      ["Sports Water Bottle 1L", 399, "BPA-free bottle with time markers to track hydration.", "💧"],
      ["Badminton Racket Pair", 1499, "Two lightweight rackets with shuttlecocks and a carry bag.", "🏸"],
      ["Football Size 5", 799, "Durable stitched football for grass and hard ground.", "⚽"],
      ["Cricket Bat Kashmir Willow", 1999, "Balanced bat for tennis-ball and leather-ball practice.", "🏏"],
      ["Basketball", 999, "Grippy composite basketball for indoor and outdoor courts.", "🏀"],
      ["Cycling Helmet", 1399, "Lightweight ventilated helmet with an adjustable fit.", "🚴"],
      ["Knee Support Brace", 549, "Breathable compression brace for running and workouts.", "🦵"],
      ["Sweat Headband", 199, "Moisture-wicking headband that stays in place.", "🏃"],
      ["Jump Rope Weighted", 649, "Weighted rope that adds intensity to cardio sessions.", "🤸"],
      ["Exercise Mat Thick", 899, "10mm cushioned mat for floor workouts and stretching.", "🧘"],
      ["Kettlebell 8kg", 1599, "Cast-iron kettlebell with a smooth wide handle.", "🏋️"],
      ["Pull-Up Bar Doorway", 1299, "No-screw bar that fits standard doorways.", "💪"],
      ["Tennis Ball Pack", 399, "Pack of 3 pressurised practice tennis balls.", "🎾"],
      ["Swimming Goggles", 499, "Anti-fog UV-protected goggles with a soft silicone seal.", "🏊"],
    ],
  },
  Stationery: {
    color: "#7c3aed",
    items: [
      ["Gel Pen Pack of 10", 199, "Smooth-writing gel pens in assorted colours.", "🖊️"],
      ["Spiral Notebook A4", 149, "200-page ruled notebook with a durable cover.", "📓"],
      ["Sticky Notes Pack", 129, "Pack of 6 bright pads for reminders and bookmarks.", "🗒️"],
      ["Highlighter Set", 179, "Set of 6 pastel highlighters with chisel tips.", "🖍️"],
      ["Geometry Box", 249, "Complete maths set with compass, protractor and rulers.", "📐"],
      ["Desk Organizer", 549, "Multi-compartment organizer for pens, notes and phone.", "🗃️"],
      ["Scientific Calculator", 799, "Calculator with 240+ functions for school and college.", "🧮"],
      ["Hardbound Diary 2027", 349, "Dated 2027 diary with a ribbon marker and pocket.", "📔"],
      ["Whiteboard Small", 449, "Magnetic whiteboard with marker and eraser.", "🧑‍🏫"],
      ["Fountain Pen", 699, "Classic fountain pen with a smooth steel nib and ink cartridges.", "🖋️"],
      ["Colour Pencils 48-Set", 399, "Vibrant pencils for sketching and colouring.", "🎨"],
      ["Sketchbook A3", 299, "Heavy 160gsm paper for pencil, ink and light colour.", "🖼️"],
      ["Stapler with Pins", 199, "Easy-press stapler with a box of 1000 pins.", "📎"],
      ["File Folder Set", 249, "Pack of 12 plastic folders to keep papers organised.", "📁"],
      ["Mechanical Pencil Set", 229, "0.5mm pencils with refill leads and erasers.", "✏️"],
      ["Planner Weekly", 399, "Undated weekly planner with goals and habit tracker pages.", "📅"],
      ["Marker Pens Pack", 299, "Pack of 12 permanent markers in bold colours.", "🖍️"],
      ["Index Cards 100", 99, "Ruled cards for flashcards and quick notes.", "🗂️"],
      ["Paper Clips Box", 79, "Box of 200 rust-proof paper clips.", "📎"],
      ["Clipboard A4", 149, "Sturdy clipboard with a strong spring clip.", "📋"],
      ["Washi Tape Set", 249, "Ten decorative tapes for journals and crafts.", "🎀"],
      ["Correction Tape 5-Pack", 149, "Smooth, quick-dry correction tape.", "🩹"],
      ["Ruler Steel 30cm", 89, "Rust-proof steel ruler with clear markings.", "📏"],
      ["Backpack Pencil Case", 199, "Zip pouch with multiple compartments for stationery.", "👝"],
    ],
  },
};

// A small square picture: category colour, an icon, and the product name.
function makeImage(name, emoji, color) {
  const words = name.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > 16) { lines.push(line); line = w; }
    else line = (line + " " + w).trim();
  }
  lines.push(line);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const text = lines
    .slice(0, 3)
    .map((l, i) => `<text x='300' y='${430 + i * 38}' font-family='Arial,sans-serif' font-size='30' font-weight='700' fill='white' text-anchor='middle'>${esc(l)}</text>`)
    .join("");
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${color}'/><stop offset='1' stop-color='#111827'/></linearGradient></defs>` +
    `<rect width='600' height='600' fill='url(#g)'/>` +
    `<text x='300' y='320' font-size='190' text-anchor='middle'>${emoji}</text>${text}</svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = new Set((await Product.find().select("name")).map((p) => p.name.toLowerCase()));
    const toAdd = [];
    for (const [category, { color, items }] of Object.entries(CATEGORIES)) {
      for (const [name, price, description, emoji] of items) {
        if (existing.has(name.toLowerCase())) continue;
        toAdd.push({ name, price, description, category, image: makeImage(name, emoji, color) });
      }
    }
    if (toAdd.length) await Product.insertMany(toAdd);
    console.log(`Added ${toAdd.length} new products (${existing.size} already existed). Total now: ${existing.size + toAdd.length}`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
