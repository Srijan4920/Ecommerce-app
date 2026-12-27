// Run once with:  npm run seed
// Clears the products collection and inserts the sample products below.
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

const products = [
  { name: "Wireless Headphones", price: 2499, category: "Electronics", image: "/images/wireless-headphones.jpg", description: "Over-ear Bluetooth headphones with deep bass, 30-hour battery life and a built-in microphone for calls." },
  { name: "Smart Watch", price: 3999, category: "Electronics", image: "/images/smart-watch.jpg", description: "Track steps, heart rate and sleep. Receives notifications and stays charged for up to 5 days." },
  { name: "Running Shoes", price: 2999, category: "Fashion", image: "/images/running-shoes.jpg", description: "Lightweight breathable running shoes with a cushioned sole for all-day comfort." },
  { name: "Backpack", price: 1499, category: "Fashion", image: "/images/backpack.jpg", description: "Water-resistant 25L backpack with a padded laptop sleeve and multiple pockets." },
  { name: "Sunglasses", price: 999, category: "Fashion", image: "/images/sunglasses.jpg", description: "UV-protected polarized sunglasses with a durable, lightweight frame." },
  { name: "Ceramic Coffee Mug", price: 399, category: "Home", image: "/images/ceramic-coffee-mug.jpg", description: "Handmade 350ml ceramic mug that keeps your drink warm and is microwave safe." },
  { name: "Desk Lamp", price: 1299, category: "Home", image: "/images/desk-lamp.jpg", description: "LED desk lamp with three brightness levels and an adjustable neck. Easy on the eyes." },
  { name: "Mechanical Keyboard", price: 3499, category: "Electronics", image: "/images/mechanical-keyboard.jpg", description: "Compact mechanical keyboard with tactile switches and white backlighting." },
  { name: "Bluetooth Speaker", price: 1799, category: "Electronics", image: "/images/bluetooth-speaker.jpg", description: "Portable waterproof speaker with 12 hours of battery life and punchy bass." },
  { name: "Steel Water Bottle", price: 599, category: "Fitness", image: "/images/steel-water-bottle.jpg", description: "Insulated 750ml stainless steel bottle that keeps drinks cold for 24 hours." },
  { name: "Yoga Mat", price: 899, category: "Fitness", image: "/images/yoga-mat.jpg", description: "Non-slip 6mm yoga mat with good cushioning for floor workouts and stretching." },
  { name: "Leather Wallet", price: 799, category: "Fashion", image: "/images/leather-wallet.jpg", description: "Slim genuine leather wallet with card slots and a coin pocket." },
  { name: "Wireless Mouse", price: 699, category: "Electronics", image: "/images/wireless-mouse.jpg", description: "Quiet-click wireless mouse with adjustable speed and a long-lasting battery." },
  { name: "Denim Jacket", price: 2199, category: "Fashion", image: "/images/denim-jacket.jpg", description: "Classic blue denim jacket with a comfortable regular fit." },
  { name: "Notebook Set", price: 349, category: "Stationery", image: "/images/notebook-set.jpg", description: "Set of 3 ruled notebooks with thick paper, ideal for notes and journaling." },
  { name: "Ceramic Plant Pot", price: 449, category: "Home", image: "/images/ceramic-plant-pot.jpg", description: "Minimal ceramic pot with a drainage hole, perfect for small indoor plants." },
  { name: "Baseball Cap", price: 499, category: "Fashion",image: "/images/baseball-cap.jpg", description: "Cotton cap with an adjustable strap, light and comfortable for daily wear." },
  { name: "Power Bank 10000mAh", price: 1599, category: "Electronics", image: "/images/power-bank-10000mah.jpg", description: "Compact fast-charging power bank with two USB ports and an LED indicator." },
  { name: "Scented Candle", price: 549, category: "Home", image: "/images/scented-candle.jpg", description: "Hand-poured soy wax candle with a calming lavender scent, burns for 40 hours." },
  { name: "Instant Camera", price: 5999, category: "Electronics", image: "/images/instant-camera.jpg", description: "Point-and-shoot instant camera that prints photos in seconds." },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
