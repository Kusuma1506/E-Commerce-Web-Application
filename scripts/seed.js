const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { connectDb } = require('../src/config/db');
const User = require('../src/models/User');
const Product = require('../src/models/Product');

dotenv.config();

const products = [
  {
    name: 'Everyday Canvas Tote',
    description: 'Durable cotton tote with reinforced handles for daily errands.',
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
    price: 24,
    stock: 34
  },
  {
    name: 'Desk Focus Lamp',
    description: 'Adjustable LED lamp with warm and cool light modes.',
    category: 'Home',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    price: 58,
    stock: 18
  },
  {
    name: 'Stainless Travel Bottle',
    description: 'Insulated bottle that keeps drinks cold for 24 hours.',
    category: 'Lifestyle',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
    price: 32,
    stock: 42
  },
  {
    name: 'Minimal Wireless Keyboard',
    description: 'Low-profile bluetooth keyboard for laptops, tablets, and desktops.',
    category: 'Tech',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    price: 79,
    stock: 16
  }
];

async function seed() {
  await connectDb();
  await Promise.all([User.deleteMany({}), Product.deleteMany({})]);

  const passwordHash = await bcrypt.hash('password123', 10);
  await User.create([
    { name: 'Admin Demo', email: 'admin@example.com', passwordHash, role: 'admin' },
    { name: 'User Demo', email: 'user@example.com', passwordHash, role: 'user' }
  ]);
  await Product.insertMany(products);

  console.log('Seed complete.');
  console.log('Admin: admin@example.com / password123');
  console.log('User: user@example.com / password123');
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
