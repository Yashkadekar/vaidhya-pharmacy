import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const adminHash1 = await bcrypt.hash('Admin@123456', 10);
  const adminHash2 = await bcrypt.hash('Vaidhya@Admin2024!', 10);

  // Upsert admin users
  await prisma.user.upsert({
    where: { email: 'admin@vaidhya.com' },
    update: { passwordHash: adminHash1, role: 'admin' },
    create: {
      name: 'Vaidhya Admin',
      email: 'admin@vaidhya.com',
      phone: '99819 22469',
      passwordHash: adminHash1,
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@vaidhya-pharmacy.com' },
    update: { passwordHash: adminHash2, role: 'admin' },
    create: {
      name: 'Vaidhya Admin',
      email: 'admin@vaidhya-pharmacy.com',
      phone: '99819 22469',
      passwordHash: adminHash2,
      role: 'admin',
    },
  });

  console.log('✅ Admin users seeded');

  // Products
  const products = [
    {
      name: 'Vitamin C 500mg',
      category: 'Vitamins',
      description: 'Daily wellness supplement. Essential Vitamin C for immune support.',
      price: 180,
      stock: 40,
      prescriptionRequired: false,
      imageUrl: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500',
    },
    {
      name: 'Digital Thermometer',
      category: 'Health Devices',
      description: 'Fast, accurate, and easy-to-read digital fever thermometer.',
      price: 249,
      stock: 25,
      prescriptionRequired: false,
      imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=500',
    },
    {
      name: 'Gentle Skin Care Lotion',
      category: 'Personal Care',
      description: 'Gentle hydrating daily skin care lotion for all skin types.',
      price: 320,
      stock: 18,
      prescriptionRequired: false,
      imageUrl: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500',
    },
    {
      name: 'Baby Care Essentials',
      category: 'Baby Care',
      description: 'Pure, hypoallergenic baby lotion and soothing bath care pack.',
      price: 150,
      stock: 20,
      prescriptionRequired: false,
      imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500',
    },
    {
      name: 'Prescription Amoxicillin 500mg',
      category: 'Medicines',
      description: 'Antibiotic for bacterial infections. Valid doctor prescription required.',
      price: 210,
      stock: 15,
      prescriptionRequired: true,
      imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500',
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.product.create({ data: { ...p, active: true } });
    }
  }

  console.log('✅ Catalog products seeded');
  console.log('✨ Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
