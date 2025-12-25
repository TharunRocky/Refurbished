const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config({ path: '.env' });

async function seedData() {
  const client = await MongoClient.connect(process.env.MONGO_URL);
  const db = client.db('retechie');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  await db.collection('users').insertOne({
    id: uuidv4(),
    email: 'admin@retechie.com',
    password: adminPassword,
    name: 'Admin User',
    role: 'admin',
    createdAt: new Date().toISOString()
  });

  // Create test user
  const userPassword = await bcrypt.hash('user123', 10);
  await db.collection('users').insertOne({
    id: uuidv4(),
    email: 'user@test.com',
    password: userPassword,
    name: 'Test User',
    role: 'user',
    createdAt: new Date().toISOString()
  });

  // Create sample products
  const products = [
    {
      id: uuidv4(),
      name: 'Dell Latitude 5440',
      brand: 'Dell',
      processor: 'Intel i5 13th Gen',
      ram: '16GB DDR4',
      storage: '512GB SSD',
      price: 49999,
      originalPrice: 152500,
      warranty: '3 Years Warranty',
      condition: 'Excellent',
      stock: 5,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: 'HP EliteBook 840 G8',
      brand: 'HP',
      processor: 'Intel i7 11th Gen',
      ram: '16GB DDR4',
      storage: '512GB NVMe SSD',
      price: 39990,
      originalPrice: 89500,
      warranty: '3 Years Warranty',
      condition: 'Excellent',
      stock: 8,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: 'Lenovo ThinkPad T14 Gen 1',
      brand: 'Lenovo',
      processor: 'Intel i7 10th Gen',
      ram: '16GB DDR4',
      storage: '512GB NVMe SSD',
      price: 32500,
      originalPrice: 110500,
      warranty: '2 Years Warranty',
      condition: 'Excellent',
      stock: 10,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: 'Apple MacBook Pro M2',
      brand: 'Apple',
      processor: 'M2 Pro Chip',
      ram: '16GB Unified Memory',
      storage: '512GB SSD',
      price: 88900,
      originalPrice: 159999,
      warranty: '2 Years Warranty',
      condition: 'Excellent',
      stock: 3,
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
      createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: 'HP ProBook x360 435G8',
      brand: 'HP',
      processor: 'Ryzen 7',
      ram: '16GB DDR4',
      storage: '512GB SSD',
      price: 34500,
      originalPrice: 125000,
      warranty: '2 Years Warranty',
      condition: 'Excellent',
      stock: 7,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: 'Dell Precision 5560',
      brand: 'Dell',
      processor: 'Intel i7 11th Gen',
      ram: '32GB DDR4',
      storage: '512GB SSD',
      price: 65999,
      originalPrice: 124000,
      warranty: '2 Years Warranty',
      condition: 'Excellent',
      stock: 4,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      createdAt: new Date().toISOString()
    }
  ];

  await db.collection('products').insertMany(products);

  console.log('Seed data inserted successfully!');
  console.log('Admin credentials: admin@retechie.com / admin123');
  console.log('User credentials: user@test.com / user123');
  
  await client.close();
}

seedData().catch(console.error);
