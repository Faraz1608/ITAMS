import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Asset from './models/Asset.js';
import Allocation from './models/Allocation.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Asset.deleteMany({});
    await Allocation.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Admin
    const admin = await User.create({
      userId: 'A001',
      name: 'Admin',
      email: 'admin@company.com',
      password: 'admin123',
      role: 'admin',
      department: 'IT',
      status: 'Active',
    });
    console.log('👤 Admin created: admin@company.com / admin123');

    // Create Users
    const usersData = [
      { name: 'Rahul Sharma', email: 'rahul.sharma@company.com', password: 'password123', department: 'IT' },
      { name: 'Aisha Khan', email: 'aisha.khan@company.com', password: 'password123', department: 'HR' },
      { name: 'Arjun Patel', email: 'arjun.patel@company.com', password: 'password123', department: 'Finance' },
      { name: 'Neha Verma', email: 'neha.verma@company.com', password: 'password123', department: 'Marketing' },
      { name: 'Aman Gupta', email: 'aman.gupta@company.com', password: 'password123', department: 'IT' },
      { name: 'Kavya Nair', email: 'kavya.nair@company.com', password: 'password123', department: 'HR' },
      { name: 'Zaid Khan', email: 'zaid.khan@company.com', password: 'password123', department: 'Support' },
      { name: 'Priya Shah', email: 'priya.shah@company.com', password: 'password123', department: 'IT' },
      { name: 'Rohit Mehta', email: 'rohit.mehta@company.com', password: 'password123', department: 'Finance' },
      { name: 'Sneha Iyer', email: 'sneha.iyer@company.com', password: 'password123', department: 'Finance' },
    ];

    const users = [];
    for (const userData of usersData) {
      const user = await User.create({ ...userData, role: 'user', status: 'Active' });
      users.push(user);
    }
    console.log(`👥 ${users.length} users created`);

    // Create Assets
    const assetsData = [
      { serialNumber: 'SN23941', device: 'Dell Latitude 5420', deviceType: 'Laptop', configuration: { cpu: 'i5', ram: '16GB', storage: '512GB' }, warrantyExpiry: new Date('2027-06-15') },
      { serialNumber: 'SN49322', device: 'HP EliteBook 840', deviceType: 'Laptop', configuration: { cpu: 'i7', ram: '16GB', storage: '1TB' }, warrantyExpiry: new Date('2027-09-20') },
      { serialNumber: 'SN38291', device: 'Lenovo ThinkPad T14', deviceType: 'Laptop', configuration: { cpu: 'i5', ram: '8GB', storage: '256GB' }, warrantyExpiry: new Date('2026-12-01') },
      { serialNumber: 'SN92811', device: 'MacBook Air M1', deviceType: 'Laptop', configuration: { cpu: 'M1', ram: '8GB', storage: '256GB' }, warrantyExpiry: new Date('2026-08-10') },
      { serialNumber: 'SN77452', device: 'Dell OptiPlex 7090', deviceType: 'Desktop', configuration: { cpu: 'i7', ram: '16GB', storage: '512GB' }, warrantyExpiry: new Date('2027-03-01') },
      { serialNumber: 'SN66318', device: 'HP ProBook 450 G8', deviceType: 'Laptop', configuration: { cpu: 'i5', ram: '8GB', storage: '512GB' }, warrantyExpiry: new Date('2027-01-15') },
      { serialNumber: 'SN71245', device: 'Dell Latitude 7430', deviceType: 'Laptop', configuration: { cpu: 'i7', ram: '16GB', storage: '512GB' }, warrantyExpiry: new Date('2027-11-30') },
      { serialNumber: 'SN56329', device: 'Apple MacBook Pro M2', deviceType: 'Laptop', configuration: { cpu: 'M2', ram: '16GB', storage: '512GB' }, warrantyExpiry: new Date('2028-02-20') },
      { serialNumber: 'SN93482', device: 'Lenovo ThinkPad X13', deviceType: 'Laptop', configuration: { cpu: 'i5', ram: '16GB', storage: '512GB' } },
      { serialNumber: 'SN72918', device: 'Dell OptiPlex 7080', deviceType: 'Desktop', configuration: { cpu: 'i5', ram: '8GB', storage: '512GB' } },
      { serialNumber: 'SN88451', device: 'HP ProDesk 600 G6', deviceType: 'Desktop', configuration: { cpu: 'i5', ram: '16GB', storage: '512GB' }, warrantyExpiry: new Date('2027-05-10') },
      { serialNumber: 'SN78622', device: 'Dell Vostro 3510', deviceType: 'Laptop', configuration: { cpu: 'i5', ram: '8GB', storage: '256GB' } },
      { serialNumber: 'SN23478', device: 'MacBook Air M2', deviceType: 'Laptop', configuration: { cpu: 'M2', ram: '8GB', storage: '256GB' }, warrantyExpiry: new Date('2028-01-01') },
      { serialNumber: 'SN45273', device: 'HP EliteBook 850 G7', deviceType: 'Laptop', configuration: { cpu: 'i7', ram: '16GB', storage: '512GB' }, warrantyExpiry: new Date('2026-10-20') },
    ];

    const assets = [];
    for (const assetData of assetsData) {
      const asset = await Asset.create({ ...assetData, status: 'Available' });
      assets.push(asset);
    }
    console.log(`💻 ${assets.length} assets created`);

    // Create Allocations — assign assets to users
    const allocationsMap = [
      { userIdx: 0, assetIdx: 0, daysAgo: 0 },   // Rahul → Dell Latitude 5420
      { userIdx: 1, assetIdx: 1, daysAgo: 1 },   // Aisha → HP EliteBook 840
      { userIdx: 2, assetIdx: 4, daysAgo: 7 },   // Arjun → Dell OptiPlex 7090
      { userIdx: 3, assetIdx: 6, daysAgo: 8 },   // Neha → Dell Latitude 7430
      { userIdx: 4, assetIdx: 7, daysAgo: 10 },  // Aman → MacBook Pro M2 (Pending)
      { userIdx: 5, assetIdx: 10, daysAgo: 11 },  // Kavya → HP ProDesk 600 G6
      { userIdx: 6, assetIdx: 11, daysAgo: 12 },  // Zaid → Dell Vostro 3510
      { userIdx: 7, assetIdx: 12, daysAgo: 15 },  // Priya → MacBook Air M2
      { userIdx: 8, assetIdx: 13, daysAgo: 17 },  // Rohit → HP EliteBook 850 G7
    ];

    for (const { userIdx, assetIdx, daysAgo } of allocationsMap) {
      const allocDate = new Date();
      allocDate.setDate(allocDate.getDate() - daysAgo);

      const isPending = userIdx === 4; // Aman's allocation is Pending
      const status = isPending ? 'Pending' : 'Assigned';

      await Allocation.create({
        userId: users[userIdx]._id,
        assetId: assets[assetIdx]._id,
        allocationDate: allocDate,
        status,
      });

      // Update asset
      assets[assetIdx].status = 'Assigned';
      assets[assetIdx].assignedTo = users[userIdx]._id;
      assets[assetIdx].department = users[userIdx].department;
      await assets[assetIdx].save();
    }

    // Set some assets to Maintenance
    assets[3].status = 'Maintenance'; // MacBook Air M1
    await assets[3].save();
    assets[9].status = 'Maintenance'; // Dell OptiPlex 7080
    await assets[9].save();

    console.log('📦 Allocations created');
    console.log('\n✅ Seed complete!');
    console.log('---');
    console.log('Admin login: admin@company.com / admin123');
    console.log('User login:  rahul.sharma@company.com / password123');
    console.log('---');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedData();
