import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Asset from './models/Asset.js';
import Allocation from './models/Allocation.js';
import MaintenanceTicket from './models/MaintenanceTicket.js';
import AssetRequest from './models/AssetRequest.js';
import AuditLog from './models/AuditLog.js';
import Notification from './models/Notification.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Asset.deleteMany({});
    await Allocation.deleteMany({});
    await MaintenanceTicket.deleteMany({});
    await AssetRequest.deleteMany({});
    await AuditLog.deleteMany({});
    await Notification.deleteMany({});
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
      phone: '+91 9876543210',
    });
    console.log('👤 Admin created: admin@company.com / admin123');

    // Create Users
    const usersData = [
      { name: 'Rahul Sharma', email: 'rahul.sharma@company.com', password: 'password123', department: 'IT', phone: '+91 9876543211' },
      { name: 'Aisha Khan', email: 'aisha.khan@company.com', password: 'password123', department: 'HR', phone: '+91 9876543212' },
      { name: 'Arjun Patel', email: 'arjun.patel@company.com', password: 'password123', department: 'Finance', phone: '+91 9876543213' },
      { name: 'Neha Verma', email: 'neha.verma@company.com', password: 'password123', department: 'Marketing', phone: '+91 9876543214' },
      { name: 'Aman Gupta', email: 'aman.gupta@company.com', password: 'password123', department: 'IT', phone: '+91 9876543215' },
      { name: 'Kavya Nair', email: 'kavya.nair@company.com', password: 'password123', department: 'HR', phone: '+91 9876543216' },
      { name: 'Zaid Khan', email: 'zaid.khan@company.com', password: 'password123', department: 'Support', phone: '+91 9876543217' },
      { name: 'Priya Shah', email: 'priya.shah@company.com', password: 'password123', department: 'IT', phone: '+91 9876543218' },
      { name: 'Rohit Mehta', email: 'rohit.mehta@company.com', password: 'password123', department: 'Finance', phone: '+91 9876543219' },
      { name: 'Sneha Iyer', email: 'sneha.iyer@company.com', password: 'password123', department: 'Finance', phone: '+91 9876543220' },
    ];

    const users = [];
    for (const userData of usersData) {
      const user = await User.create({ ...userData, role: 'user', status: 'Active' });
      users.push(user);
    }
    console.log(`👥 ${users.length} users created`);

    // Create Assets with lifecycle data
    const assetsData = [
      { serialNumber: 'SN23941', device: 'Dell Latitude 5420', deviceType: 'Laptop', configuration: { cpu: 'i5-1145G7', ram: '16GB DDR4', storage: '512GB NVMe' }, warrantyExpiry: new Date('2027-06-15'), purchaseDate: new Date('2024-06-15'), purchaseCost: 78000, vendor: 'Dell Technologies', invoiceNumber: 'INV-2024-001', location: 'Building A, Floor 2', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN49322', device: 'HP EliteBook 840', deviceType: 'Laptop', configuration: { cpu: 'i7-1265U', ram: '16GB DDR5', storage: '1TB NVMe' }, warrantyExpiry: new Date('2027-09-20'), purchaseDate: new Date('2024-09-20'), purchaseCost: 95000, vendor: 'HP Inc.', invoiceNumber: 'INV-2024-002', location: 'Building A, Floor 3', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN38291', device: 'Lenovo ThinkPad T14', deviceType: 'Laptop', configuration: { cpu: 'i5-1235U', ram: '8GB DDR4', storage: '256GB SSD' }, warrantyExpiry: new Date('2026-05-01'), purchaseDate: new Date('2023-12-01'), purchaseCost: 62000, vendor: 'Lenovo India', invoiceNumber: 'INV-2023-015', location: 'Building B, Floor 1', lifecycleStatus: 'In Stock' },
      { serialNumber: 'SN92811', device: 'MacBook Air M1', deviceType: 'Laptop', configuration: { cpu: 'Apple M1', ram: '8GB', storage: '256GB SSD' }, warrantyExpiry: new Date('2026-08-10'), purchaseDate: new Date('2023-08-10'), purchaseCost: 92990, vendor: 'Apple India', invoiceNumber: 'INV-2023-010', location: 'Building A, Floor 1', lifecycleStatus: 'Maintenance' },
      { serialNumber: 'SN77452', device: 'Dell OptiPlex 7090', deviceType: 'Desktop', configuration: { cpu: 'i7-11700', ram: '16GB DDR4', storage: '512GB SSD' }, warrantyExpiry: new Date('2027-03-01'), purchaseDate: new Date('2024-03-01'), purchaseCost: 65000, vendor: 'Dell Technologies', invoiceNumber: 'INV-2024-003', location: 'Building A, Floor 2', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN66318', device: 'HP ProBook 450 G8', deviceType: 'Laptop', configuration: { cpu: 'i5-1135G7', ram: '8GB DDR4', storage: '512GB SSD' }, warrantyExpiry: new Date('2027-01-15'), purchaseDate: new Date('2024-01-15'), purchaseCost: 58000, vendor: 'HP Inc.', invoiceNumber: 'INV-2024-004', location: 'Building B, Floor 2', lifecycleStatus: 'In Stock' },
      { serialNumber: 'SN71245', device: 'Dell Latitude 7430', deviceType: 'Laptop', configuration: { cpu: 'i7-1265U', ram: '16GB DDR5', storage: '512GB NVMe' }, warrantyExpiry: new Date('2027-11-30'), purchaseDate: new Date('2024-11-30'), purchaseCost: 105000, vendor: 'Dell Technologies', invoiceNumber: 'INV-2024-005', location: 'Building A, Floor 4', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN56329', device: 'Apple MacBook Pro M2', deviceType: 'Laptop', configuration: { cpu: 'Apple M2', ram: '16GB', storage: '512GB SSD' }, warrantyExpiry: new Date('2028-02-20'), purchaseDate: new Date('2025-02-20'), purchaseCost: 149900, vendor: 'Apple India', invoiceNumber: 'INV-2025-001', location: 'Building A, Floor 5', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN93482', device: 'Lenovo ThinkPad X13', deviceType: 'Laptop', configuration: { cpu: 'i5-1240P', ram: '16GB DDR5', storage: '512GB NVMe' }, purchaseDate: new Date('2024-05-10'), purchaseCost: 72000, vendor: 'Lenovo India', invoiceNumber: 'INV-2024-006', location: 'Warehouse', lifecycleStatus: 'In Stock' },
      { serialNumber: 'SN72918', device: 'Dell OptiPlex 7080', deviceType: 'Desktop', configuration: { cpu: 'i5-10500', ram: '8GB DDR4', storage: '512GB SSD' }, purchaseDate: new Date('2022-07-20'), purchaseCost: 52000, vendor: 'Dell Technologies', invoiceNumber: 'INV-2022-008', location: 'Building B, Floor 1', lifecycleStatus: 'Maintenance' },
      { serialNumber: 'SN88451', device: 'HP ProDesk 600 G6', deviceType: 'Desktop', configuration: { cpu: 'i5-10500', ram: '16GB DDR4', storage: '512GB SSD' }, warrantyExpiry: new Date('2027-05-10'), purchaseDate: new Date('2024-05-10'), purchaseCost: 48000, vendor: 'HP Inc.', invoiceNumber: 'INV-2024-007', location: 'Building A, Floor 1', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN78622', device: 'Dell Vostro 3510', deviceType: 'Laptop', configuration: { cpu: 'i5-1135G7', ram: '8GB DDR4', storage: '256GB SSD' }, purchaseDate: new Date('2023-03-15'), purchaseCost: 45000, vendor: 'Dell Technologies', invoiceNumber: 'INV-2023-003', location: 'Building B, Floor 3', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN23478', device: 'MacBook Air M2', deviceType: 'Laptop', configuration: { cpu: 'Apple M2', ram: '8GB', storage: '256GB SSD' }, warrantyExpiry: new Date('2028-01-01'), purchaseDate: new Date('2025-01-01'), purchaseCost: 114900, vendor: 'Apple India', invoiceNumber: 'INV-2025-002', location: 'Building A, Floor 3', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN45273', device: 'HP EliteBook 850 G7', deviceType: 'Laptop', configuration: { cpu: 'i7-10510U', ram: '16GB DDR4', storage: '512GB NVMe' }, warrantyExpiry: new Date('2026-04-20'), purchaseDate: new Date('2023-04-20'), purchaseCost: 88000, vendor: 'HP Inc.', invoiceNumber: 'INV-2023-005', location: 'Building A, Floor 2', lifecycleStatus: 'Deployed' },
      { serialNumber: 'SN11234', device: 'Samsung Monitor 27"', deviceType: 'Monitor', configuration: { screenSize: '27"', resolution: '2560×1440', panelType: 'IPS' }, warrantyExpiry: new Date('2027-08-01'), purchaseDate: new Date('2024-08-01'), purchaseCost: 22000, vendor: 'Samsung India', invoiceNumber: 'INV-2024-010', location: 'Warehouse', lifecycleStatus: 'In Stock' },
      { serialNumber: 'SN11235', device: 'HP LaserJet Pro', deviceType: 'Printer', configuration: { printType: 'Laser', color: 'Yes', connectivity: 'USB, Wi-Fi, Ethernet' }, warrantyExpiry: new Date('2027-06-01'), purchaseDate: new Date('2024-06-01'), purchaseCost: 28000, vendor: 'HP Inc.', invoiceNumber: 'INV-2024-011', location: 'Building A, Floor 1', lifecycleStatus: 'Deployed' },
    ];

    const assets = [];
    for (const assetData of assetsData) {
      const asset = await Asset.create({ ...assetData, status: 'Available' });
      assets.push(asset);
    }
    console.log(`💻 ${assets.length} assets created`);

    // Create Allocations — assign assets to users
    const allocationsMap = [
      { userIdx: 0, assetIdx: 0, daysAgo: 0 },
      { userIdx: 1, assetIdx: 1, daysAgo: 1 },
      { userIdx: 2, assetIdx: 4, daysAgo: 7 },
      { userIdx: 3, assetIdx: 6, daysAgo: 8 },
      { userIdx: 4, assetIdx: 7, daysAgo: 10 },
      { userIdx: 5, assetIdx: 10, daysAgo: 11 },
      { userIdx: 6, assetIdx: 11, daysAgo: 12 },
      { userIdx: 7, assetIdx: 12, daysAgo: 15 },
      { userIdx: 8, assetIdx: 13, daysAgo: 17 },
    ];

    for (const { userIdx, assetIdx, daysAgo } of allocationsMap) {
      const allocDate = new Date();
      allocDate.setDate(allocDate.getDate() - daysAgo);

      const isPending = userIdx === 4;
      const status = isPending ? 'Pending' : 'Assigned';

      await Allocation.create({
        userId: users[userIdx]._id,
        assetId: assets[assetIdx]._id,
        allocationDate: allocDate,
        status,
      });

      assets[assetIdx].status = 'Assigned';
      assets[assetIdx].assignedTo = users[userIdx]._id;
      assets[assetIdx].department = users[userIdx].department;
      assets[assetIdx].lifecycleStatus = 'Deployed';
      await assets[assetIdx].save();
    }

    // Set some assets to Maintenance
    assets[3].status = 'Maintenance';
    assets[3].lifecycleStatus = 'Maintenance';
    await assets[3].save();
    assets[9].status = 'Maintenance';
    assets[9].lifecycleStatus = 'Maintenance';
    await assets[9].save();

    // Create sample maintenance tickets
    await MaintenanceTicket.create({
      assetId: assets[3]._id,
      reportedBy: users[0]._id,
      issueType: 'Hardware',
      priority: 'High',
      subject: 'Battery not holding charge',
      description: 'MacBook Air M1 battery drains to 0% within 2 hours even with minimal usage. Battery health shows 72%.',
      status: 'In Progress',
      assignedTo: admin._id,
    });

    await MaintenanceTicket.create({
      assetId: assets[9]._id,
      reportedBy: users[4]._id,
      issueType: 'Hardware',
      priority: 'Medium',
      subject: 'System freezing randomly',
      description: 'Desktop freezes randomly during use, requiring hard restart. Happens 2-3 times per day.',
      status: 'Open',
    });

    await MaintenanceTicket.create({
      assetId: assets[1]._id,
      reportedBy: users[1]._id,
      issueType: 'Software',
      priority: 'Low',
      subject: 'Slow boot time',
      description: 'HP EliteBook takes more than 3 minutes to boot. Was under 1 minute last month.',
      status: 'Resolved',
      resolution: 'Disabled unnecessary startup programs and ran disk cleanup.',
      resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      assignedTo: admin._id,
    });

    console.log('🔧 Maintenance tickets created');

    // Create sample asset requests
    await AssetRequest.create({
      requestedBy: users[9]._id,
      assetType: 'Laptop',
      justification: 'Need a laptop for working on financial reports and data analysis. Current desktop does not support remote work.',
      specifications: 'Minimum i5 processor, 16GB RAM, 512GB SSD',
      priority: 'High',
      status: 'Pending',
    });

    await AssetRequest.create({
      requestedBy: users[3]._id,
      assetType: 'Monitor',
      justification: 'Need an external monitor for design work. 27-inch or larger with color accuracy.',
      specifications: '27" IPS, 2K resolution or higher, color calibrated',
      priority: 'Medium',
      status: 'Approved',
      reviewedBy: admin._id,
      reviewNotes: 'Approved. Samsung 27" monitors are in stock.',
      reviewedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    });

    console.log('📝 Asset requests created');

    // Create sample notifications
    await Notification.create({
      userId: admin._id,
      type: 'WARRANTY_EXPIRING',
      title: 'Warranty Expiry Notice',
      message: 'HP EliteBook 850 G7 (SN45273) warranty expires in 19 days',
      link: '/assets',
    });

    await Notification.create({
      userId: admin._id,
      type: 'TICKET_CREATED',
      title: 'New Maintenance Ticket',
      message: 'Rahul Sharma reported: Battery not holding charge (MacBook Air M1)',
      link: '/tickets',
    });

    await Notification.create({
      userId: admin._id,
      type: 'REQUEST_SUBMITTED',
      title: 'New Asset Request',
      message: 'Sneha Iyer requested a Laptop: Need for financial reports...',
      link: '/asset-requests',
      read: false,
    });

    await Notification.create({
      userId: users[0]._id,
      type: 'ASSET_ASSIGNED',
      title: 'New Asset Assigned',
      message: 'Dell Latitude 5420 (SN23941) has been assigned to you',
      link: '/my-assets',
    });

    console.log('🔔 Sample notifications created');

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
