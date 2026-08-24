import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Asset from './models/Asset.js';
import Allocation from './models/Allocation.js';
import MaintenanceTicket from './models/MaintenanceTicket.js';
import AssetRequest from './models/AssetRequest.js';
import AuditLog from './models/AuditLog.js';
import Notification from './models/Notification.js';
import Counter from './models/Counter.js';

dotenv.config();

const seedData = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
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
    await Counter.deleteMany({});
    console.log('🗑️  Cleared existing collections');

    // ── 1. Create Admin User ──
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

    // ── 2. Create Users (from Credentials.txt) ──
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

    // Helper for relative dates
    const now = new Date();
    const daysAgo = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const daysAhead = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const monthsAgo = (months) => {
      const d = new Date(now);
      d.setMonth(d.getMonth() - months);
      return d;
    };

    // ── 3. Create Assets ──
    const assetsData = [
      // Laptops
      {
        serialNumber: 'LAP-0001',
        device: 'Dell Latitude 5420',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i5-1145G7', ram: '16GB DDR4', storage: '512GB NVMe SSD' },
        warrantyExpiry: daysAhead(380),
        purchaseDate: monthsAgo(14),
        purchaseCost: 78000,
        vendor: 'Dell Technologies',
        invoiceNumber: 'INV-2024-001',
        location: 'Building A, Floor 2',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'LAP-0002',
        device: 'HP EliteBook 840 G9',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i7-1265U', ram: '16GB DDR5', storage: '1TB NVMe SSD' },
        warrantyExpiry: daysAhead(450),
        purchaseDate: monthsAgo(11),
        purchaseCost: 95000,
        vendor: 'HP Inc.',
        invoiceNumber: 'INV-2024-002',
        location: 'Building A, Floor 3',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'LAP-0003',
        device: 'Lenovo ThinkPad T14 Gen 3',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i5-1235U', ram: '16GB DDR4', storage: '512GB SSD' },
        warrantyExpiry: daysAhead(210),
        purchaseDate: monthsAgo(18),
        purchaseCost: 72000,
        vendor: 'Lenovo India',
        invoiceNumber: 'INV-2023-015',
        location: 'Building B, Floor 1',
        lifecycleStatus: 'In Stock',
      },
      {
        serialNumber: 'LAP-0004',
        device: 'Apple MacBook Air M1',
        deviceType: 'Laptop',
        configuration: { cpu: 'Apple M1 (8-core)', ram: '8GB Unified', storage: '256GB SSD' },
        warrantyExpiry: daysAhead(18), // Expiring soon (< 30 days)
        purchaseDate: monthsAgo(24),
        purchaseCost: 92990,
        vendor: 'Apple India',
        invoiceNumber: 'INV-2023-010',
        location: 'Building A, Floor 1',
        lifecycleStatus: 'Maintenance',
      },
      {
        serialNumber: 'LAP-0005',
        device: 'HP ProBook 450 G8',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i5-1135G7', ram: '8GB DDR4', storage: '512GB SSD' },
        warrantyExpiry: daysAhead(160),
        purchaseDate: monthsAgo(15),
        purchaseCost: 58000,
        vendor: 'HP Inc.',
        invoiceNumber: 'INV-2024-004',
        location: 'Building B, Floor 2',
        lifecycleStatus: 'In Stock',
      },
      {
        serialNumber: 'LAP-0006',
        device: 'Dell Latitude 7430',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i7-1265U', ram: '16GB DDR5', storage: '512GB NVMe' },
        warrantyExpiry: daysAhead(520),
        purchaseDate: monthsAgo(9),
        purchaseCost: 105000,
        vendor: 'Dell Technologies',
        invoiceNumber: 'INV-2024-005',
        location: 'Building A, Floor 4',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'LAP-0007',
        device: 'Apple MacBook Pro M2',
        deviceType: 'Laptop',
        configuration: { cpu: 'Apple M2 Pro (10-core)', ram: '16GB Unified', storage: '512GB SSD' },
        warrantyExpiry: daysAhead(610),
        purchaseDate: monthsAgo(6),
        purchaseCost: 149900,
        vendor: 'Apple India',
        invoiceNumber: 'INV-2025-001',
        location: 'Building A, Floor 5',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'LAP-0008',
        device: 'Lenovo ThinkPad X13',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i5-1240P', ram: '16GB DDR5', storage: '512GB NVMe' },
        warrantyExpiry: daysAhead(25), // Expiring soon (< 30 days)
        purchaseDate: monthsAgo(16),
        purchaseCost: 82000,
        vendor: 'Lenovo India',
        invoiceNumber: 'INV-2024-006',
        location: 'Warehouse IT Staging',
        lifecycleStatus: 'In Stock',
      },
      {
        serialNumber: 'LAP-0009',
        device: 'Dell Vostro 3510',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i5-1135G7', ram: '8GB DDR4', storage: '256GB SSD' },
        warrantyExpiry: daysAgo(40), // Expired warranty
        purchaseDate: monthsAgo(28),
        purchaseCost: 45000,
        vendor: 'Dell Technologies',
        invoiceNumber: 'INV-2023-003',
        location: 'Building B, Floor 3',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'LAP-0010',
        device: 'Apple MacBook Air M2',
        deviceType: 'Laptop',
        configuration: { cpu: 'Apple M2 (8-core)', ram: '16GB Unified', storage: '512GB SSD' },
        warrantyExpiry: daysAhead(580),
        purchaseDate: monthsAgo(8),
        purchaseCost: 119900,
        vendor: 'Apple India',
        invoiceNumber: 'INV-2025-002',
        location: 'Building A, Floor 3',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'LAP-0011',
        device: 'HP EliteBook 850 G7',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i7-10510U', ram: '16GB DDR4', storage: '512GB NVMe' },
        warrantyExpiry: daysAhead(12), // Expiring soon (< 30 days)
        purchaseDate: monthsAgo(22),
        purchaseCost: 88000,
        vendor: 'HP Inc.',
        invoiceNumber: 'INV-2023-005',
        location: 'Building A, Floor 2',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'LAP-0012',
        device: 'Asus ExpertBook B9',
        deviceType: 'Laptop',
        configuration: { cpu: 'Intel Core i7-1355U', ram: '32GB LPDDR5', storage: '1TB NVMe' },
        warrantyExpiry: daysAhead(700),
        purchaseDate: monthsAgo(2),
        purchaseCost: 135000,
        vendor: 'Asus India',
        invoiceNumber: 'INV-2025-088',
        location: 'Building A, Floor 5',
        lifecycleStatus: 'In Stock',
      },

      // Desktops
      {
        serialNumber: 'DSK-0001',
        device: 'Dell OptiPlex 7090 MT',
        deviceType: 'Desktop',
        configuration: { cpu: 'Intel Core i7-11700', ram: '16GB DDR4', storage: '512GB SSD + 1TB HDD' },
        warrantyExpiry: daysAhead(310),
        purchaseDate: monthsAgo(17),
        purchaseCost: 65000,
        vendor: 'Dell Technologies',
        invoiceNumber: 'INV-2024-003',
        location: 'Building A, Floor 2',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'DSK-0002',
        device: 'Dell OptiPlex 7080 SFF',
        deviceType: 'Desktop',
        configuration: { cpu: 'Intel Core i5-10500', ram: '8GB DDR4', storage: '512GB SSD' },
        warrantyExpiry: daysAgo(90), // Expired warranty
        purchaseDate: monthsAgo(34),
        purchaseCost: 52000,
        vendor: 'Dell Technologies',
        invoiceNumber: 'INV-2022-008',
        location: 'Building B, Floor 1',
        lifecycleStatus: 'Maintenance',
      },
      {
        serialNumber: 'DSK-0003',
        device: 'HP ProDesk 600 G6 Microtower',
        deviceType: 'Desktop',
        configuration: { cpu: 'Intel Core i5-10500', ram: '16GB DDR4', storage: '512GB SSD' },
        warrantyExpiry: daysAhead(280),
        purchaseDate: monthsAgo(16),
        purchaseCost: 48000,
        vendor: 'HP Inc.',
        invoiceNumber: 'INV-2024-007',
        location: 'Building A, Floor 1',
        lifecycleStatus: 'Deployed',
      },

      // Monitors
      {
        serialNumber: 'MON-0001',
        device: 'Samsung 27" Curved IPS Monitor',
        deviceType: 'Monitor',
        configuration: { screenSize: '27-inch', resolution: '2560×1440 QHD', refreshRate: '75Hz', panel: 'IPS' },
        warrantyExpiry: daysAhead(410),
        purchaseDate: monthsAgo(12),
        purchaseCost: 22000,
        vendor: 'Samsung India',
        invoiceNumber: 'INV-2024-010',
        location: 'Warehouse Floor 1',
        lifecycleStatus: 'In Stock',
      },
      {
        serialNumber: 'MON-0002',
        device: 'Dell UltraSharp 27" 4K USB-C Hub Monitor (U2723QE)',
        deviceType: 'Monitor',
        configuration: { screenSize: '27-inch', resolution: '3840×2160 4K UHD', colorAccuracy: '100% sRGB, 98% DCI-P3' },
        warrantyExpiry: daysAhead(590),
        purchaseDate: monthsAgo(5),
        purchaseCost: 46000,
        vendor: 'Dell Technologies',
        invoiceNumber: 'INV-2025-012',
        location: 'Building A, Floor 4',
        lifecycleStatus: 'Deployed',
      },

      // Printers
      {
        serialNumber: 'PRT-0001',
        device: 'HP LaserJet Pro MFP 4104fdw',
        deviceType: 'Printer',
        configuration: { printType: 'Monochrome Laser', speed: '42 ppm', connectivity: 'Wi-Fi, Ethernet, USB', duplex: 'Yes' },
        warrantyExpiry: daysAhead(360),
        purchaseDate: monthsAgo(14),
        purchaseCost: 38000,
        vendor: 'HP Inc.',
        invoiceNumber: 'INV-2024-011',
        location: 'Building A, Floor 1',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'PRT-0002',
        device: 'Canon imageRUNNER 2625i Multifunction',
        deviceType: 'Printer',
        configuration: { printType: 'Heavy-Duty Laser MFP', speed: '25 ppm A3/A4', connectivity: 'Network, USB' },
        warrantyExpiry: daysAhead(490),
        purchaseDate: monthsAgo(10),
        purchaseCost: 85000,
        vendor: 'Canon India',
        invoiceNumber: 'INV-2024-019',
        location: 'Building B, Floor 2',
        lifecycleStatus: 'Deployed',
      },

      // Tablets & Phones
      {
        serialNumber: 'TAB-0001',
        device: 'Apple iPad Pro 11" M2 (Wi-Fi + Cellular)',
        deviceType: 'Tablet',
        configuration: { cpu: 'Apple M2', display: '11" Liquid Retina', storage: '256GB' },
        warrantyExpiry: daysAhead(400),
        purchaseDate: monthsAgo(8),
        purchaseCost: 89900,
        vendor: 'Apple India',
        invoiceNumber: 'INV-2025-009',
        location: 'Building A, Floor 3',
        lifecycleStatus: 'Deployed',
      },
      {
        serialNumber: 'PHN-0001',
        device: 'Samsung Galaxy S23 Enterprise Edition',
        deviceType: 'Phone',
        configuration: { processor: 'Snapdragon 8 Gen 2', ram: '8GB', storage: '256GB' },
        warrantyExpiry: daysAhead(320),
        purchaseDate: monthsAgo(13),
        purchaseCost: 64999,
        vendor: 'Samsung India',
        invoiceNumber: 'INV-2024-023',
        location: 'Building A, Floor 1',
        lifecycleStatus: 'Deployed',
      },
    ];

    const assets = [];
    for (const assetData of assetsData) {
      const asset = await Asset.create({ ...assetData, status: 'Available' });
      assets.push(asset);
    }
    console.log(`💻 ${assets.length} assets created`);

    // Initialize Counters
    const deviceTypeCounts = {
      Laptop: 12,
      Desktop: 3,
      Monitor: 2,
      Printer: 2,
      Tablet: 1,
      Phone: 1,
      Other: 0,
    };

    for (const [deviceType, seq] of Object.entries(deviceTypeCounts)) {
      await Counter.create({ deviceType, seq });
    }
    console.log('🔢 Counters initialized for auto serial generation');

    // ── 4. Allocations (Active & Historical for Analytics) ──
    // Active Allocations
    const activeAllocations = [
      { userIdx: 0, assetIdx: 0, date: daysAgo(5) },   // Rahul -> Dell Latitude 5420
      { userIdx: 1, assetIdx: 1, date: daysAgo(20) },  // Aisha -> HP EliteBook 840
      { userIdx: 2, assetIdx: 12, date: daysAgo(45) }, // Arjun -> Dell OptiPlex 7090
      { userIdx: 3, assetIdx: 5, date: daysAgo(60) },  // Neha -> Dell Latitude 7430
      { userIdx: 4, assetIdx: 6, date: daysAgo(15) },  // Aman -> Apple MacBook Pro M2
      { userIdx: 5, assetIdx: 8, date: daysAgo(90) },  // Kavya -> Dell Vostro 3510
      { userIdx: 6, assetIdx: 10, date: daysAgo(75) }, // Zaid -> HP EliteBook 850 G7
      { userIdx: 7, assetIdx: 9, date: daysAgo(30) },  // Priya -> MacBook Air M2
      { userIdx: 8, assetIdx: 14, date: daysAgo(110) },// Rohit -> HP ProDesk 600
      { userIdx: 9, assetIdx: 16, date: daysAgo(40) }, // Sneha -> Dell UltraSharp Monitor
      { userIdx: 3, assetIdx: 19, date: daysAgo(25) }, // Neha -> iPad Pro (Secondary device)
      { userIdx: 6, assetIdx: 20, date: daysAgo(35) }, // Zaid -> Galaxy S23 (Support mobile)
    ];

    for (const { userIdx, assetIdx, date } of activeAllocations) {
      const user = users[userIdx];
      const asset = assets[assetIdx];

      await Allocation.create({
        userId: user._id,
        assetId: asset._id,
        allocationDate: date,
        status: 'Assigned',
      });

      asset.status = 'Assigned';
      asset.assignedTo = user._id;
      asset.department = user.department;
      asset.lifecycleStatus = 'Deployed';
      await asset.save();
    }

    // Historical Returned Allocations (to populate 6-month allocation trend and allocation history)
    const returnedAllocations = [
      { userIdx: 0, assetIdx: 2, allocDate: monthsAgo(5), retDate: monthsAgo(3) },
      { userIdx: 1, assetIdx: 4, allocDate: monthsAgo(4), retDate: monthsAgo(2) },
      { userIdx: 2, assetIdx: 3, allocDate: monthsAgo(3), retDate: monthsAgo(1) },
      { userIdx: 4, assetIdx: 2, allocDate: monthsAgo(2), retDate: daysAgo(20) },
      { userIdx: 7, assetIdx: 4, allocDate: monthsAgo(1), retDate: daysAgo(10) },
    ];

    for (const { userIdx, assetIdx, allocDate, retDate } of returnedAllocations) {
      await Allocation.create({
        userId: users[userIdx]._id,
        assetId: assets[assetIdx]._id,
        allocationDate: allocDate,
        returnDate: retDate,
        returnedDate: retDate,
        status: 'Returned',
      });
    }

    // Set Maintenance Assets
    assets[3].status = 'Maintenance'; // MacBook Air M1
    assets[3].lifecycleStatus = 'Maintenance';
    await assets[3].save();

    assets[13].status = 'Maintenance'; // Dell OptiPlex 7080
    assets[13].lifecycleStatus = 'Maintenance';
    await assets[13].save();

    console.log('📋 Allocations and device assignments configured');

    // ── 5. Maintenance Tickets ──
    const ticketsData = [
      {
        assetId: assets[3]._id,
        reportedBy: users[0]._id,
        assignedTo: admin._id,
        issueType: 'Hardware',
        priority: 'High',
        subject: 'Battery degradation and rapid drain',
        description: 'MacBook Air M1 battery drains from 100% to 0% within 90 minutes. Battery health status says Service Recommended.',
        status: 'In Progress',
        cost: 9500,
        createdAt: daysAgo(3),
      },
      {
        assetId: assets[13]._id,
        reportedBy: users[4]._id,
        assignedTo: admin._id,
        issueType: 'Hardware',
        priority: 'Medium',
        subject: 'Desktop random reboot and overheating',
        description: 'Desktop reboots intermittently during heavy compiles. SMPS fan seems noisy and dust clogged.',
        status: 'Open',
        cost: 0,
        createdAt: daysAgo(1),
      },
      {
        assetId: assets[1]._id,
        reportedBy: users[1]._id,
        assignedTo: admin._id,
        issueType: 'Software',
        priority: 'Low',
        subject: 'Slow OS startup and background process bloatware',
        description: 'Boot duration increased past 3 minutes after Windows update.',
        status: 'Resolved',
        resolution: 'Cleaned temp files, disabled unneeded startup entries, and optimized virtual memory paging.',
        cost: 0,
        resolvedAt: daysAgo(4),
        createdAt: daysAgo(7),
      },
      {
        assetId: assets[17]._id, // HP LaserJet Printer
        reportedBy: users[6]._id,
        assignedTo: admin._id,
        issueType: 'Hardware',
        priority: 'High',
        subject: 'Paper jam and roller squeaking',
        description: 'Paper feeder jams every 3 pages with error code 13.00.00.',
        status: 'Resolved',
        resolution: 'Replaced pickup roller assembly and cleaned internal feed path sensor.',
        cost: 2400,
        resolvedAt: daysAgo(8),
        createdAt: daysAgo(12),
      },
      {
        assetId: assets[0]._id,
        reportedBy: users[0]._id,
        assignedTo: admin._id,
        issueType: 'Network',
        priority: 'Medium',
        subject: 'Wi-Fi adapter intermittent disconnects',
        description: 'Intel Wi-Fi 6 AX201 loses connection every 30 minutes on 5GHz band.',
        status: 'Closed',
        resolution: 'Updated WLAN driver to v22.200.0 from vendor OEM portal.',
        cost: 0,
        resolvedAt: daysAgo(14),
        createdAt: daysAgo(18),
      },
    ];

    for (const ticket of ticketsData) {
      await MaintenanceTicket.create(ticket);
    }
    console.log(`🔧 ${ticketsData.length} maintenance tickets created`);

    // ── 6. Asset Requests ──
    const requestsData = [
      {
        requestedBy: users[9]._id, // Sneha Iyer
        assetType: 'Laptop',
        justification: 'Transitioning to hybrid work model. Need a portable laptop for financial audit presentations and remote financial modeling.',
        specifications: '16GB RAM, Intel Core i7 or Apple Silicon, 512GB SSD',
        priority: 'High',
        status: 'Pending',
        createdAt: daysAgo(2),
      },
      {
        requestedBy: users[3]._id, // Neha Verma
        assetType: 'Monitor',
        justification: 'Requires an external high-color-accuracy monitor for creative graphics and product banner reviews.',
        specifications: '27-inch 4K or QHD IPS with 99% sRGB coverage',
        priority: 'Medium',
        status: 'Approved',
        reviewedBy: admin._id,
        reviewNotes: 'Approved. Samsung 27" QHD monitor is available in inventory and will be dispatched.',
        reviewedAt: daysAgo(1),
        createdAt: daysAgo(5),
      },
      {
        requestedBy: users[7]._id, // Priya Shah
        assetType: 'Tablet',
        justification: 'Need tablet for testing mobile client responsive designs and on-site QA.',
        specifications: 'Apple iPad or Android Tablet 10"+',
        priority: 'Low',
        status: 'Fulfilled',
        reviewedBy: admin._id,
        reviewNotes: 'Fulfilled from central inventory.',
        reviewedAt: daysAgo(12),
        createdAt: daysAgo(15),
      },
      {
        requestedBy: users[8]._id, // Rohit Mehta
        assetType: 'Phone',
        justification: 'Need company phone for client calls.',
        specifications: 'Basic enterprise phone',
        priority: 'Low',
        status: 'Rejected',
        reviewedBy: admin._id,
        reviewNotes: 'Department policy covers VoIP software calling on assigned workstation instead of dedicated mobile hardware.',
        reviewedAt: daysAgo(6),
        createdAt: daysAgo(9),
      },
    ];

    for (const reqData of requestsData) {
      await AssetRequest.create(reqData);
    }
    console.log(`📝 ${requestsData.length} asset requests created`);

    // ── 7. Notifications ──
    const notificationsData = [
      {
        userId: admin._id,
        type: 'WARRANTY_EXPIRING',
        title: 'Warranty Expiry Alert',
        message: 'HP EliteBook 850 G7 (LAP-0011) warranty expires in 12 days',
        link: '/assets',
        read: false,
        createdAt: daysAgo(1),
      },
      {
        userId: admin._id,
        type: 'WARRANTY_EXPIRING',
        title: 'Warranty Expiry Alert',
        message: 'Apple MacBook Air M1 (LAP-0004) warranty expires in 18 days',
        link: '/assets',
        read: false,
        createdAt: daysAgo(2),
      },
      {
        userId: admin._id,
        type: 'TICKET_CREATED',
        title: 'New Maintenance Ticket',
        message: 'Aman Gupta reported: Desktop random reboot and overheating (DSK-0002)',
        link: '/tickets',
        read: false,
        createdAt: daysAgo(1),
      },
      {
        userId: admin._id,
        type: 'REQUEST_SUBMITTED',
        title: 'New Asset Request',
        message: 'Sneha Iyer requested a Laptop: Transitioning to hybrid work model...',
        link: '/asset-requests',
        read: false,
        createdAt: daysAgo(2),
      },
      {
        userId: users[0]._id,
        type: 'ASSET_ASSIGNED',
        title: 'Asset Allocated',
        message: 'Dell Latitude 5420 (LAP-0001) has been successfully assigned to you.',
        link: '/my-assets',
        read: true,
        createdAt: daysAgo(5),
      },
      {
        userId: users[3]._id,
        type: 'REQUEST_APPROVED',
        title: 'Asset Request Approved',
        message: 'Your request for a Monitor has been approved by IT Admin.',
        link: '/request-asset',
        read: false,
        createdAt: daysAgo(1),
      },
    ];

    for (const notif of notificationsData) {
      await Notification.create(notif);
    }
    console.log(`🔔 ${notificationsData.length} notifications created`);

    // ── 8. Audit Logs ──
    const auditLogsData = [
      {
        action: 'LOGIN',
        entityType: 'Auth',
        performedBy: admin._id,
        description: 'Admin logged into ITAMS administrative console',
        ipAddress: '192.168.1.10',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        createdAt: now,
      },
      {
        action: 'CREATE',
        entityType: 'Asset',
        entityId: assets[0]._id,
        performedBy: admin._id,
        description: `Created asset: ${assets[0].device} (${assets[0].serialNumber})`,
        ipAddress: '192.168.1.10',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        createdAt: daysAgo(10),
      },
      {
        action: 'ALLOCATE',
        entityType: 'Allocation',
        entityId: assets[0]._id,
        performedBy: admin._id,
        description: `Allocated ${assets[0].device} (${assets[0].serialNumber}) to ${users[0].name}`,
        changes: { status: { old: 'Available', new: 'Assigned' } },
        ipAddress: '192.168.1.10',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        createdAt: daysAgo(5),
      },
      {
        action: 'STATUS_CHANGE',
        entityType: 'Asset',
        entityId: assets[3]._id,
        performedBy: admin._id,
        description: `Status changed to Maintenance for ${assets[3].device} (${assets[3].serialNumber})`,
        changes: { status: { old: 'Assigned', new: 'Maintenance' }, lifecycleStatus: { old: 'Deployed', new: 'Maintenance' } },
        ipAddress: '192.168.1.10',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        createdAt: daysAgo(3),
      },
      {
        action: 'UPDATE',
        entityType: 'Ticket',
        performedBy: admin._id,
        description: 'Resolved Maintenance Ticket for HP LaserJet Pro MFP',
        changes: { status: { old: 'In Progress', new: 'Resolved' }, cost: { old: 0, new: 2400 } },
        ipAddress: '192.168.1.10',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        createdAt: daysAgo(8),
      },
      {
        action: 'RETURN',
        entityType: 'Allocation',
        entityId: assets[2]._id,
        performedBy: admin._id,
        description: `Returned asset ${assets[2].device} (${assets[2].serialNumber}) to inventory from ${users[4].name}`,
        changes: { status: { old: 'Assigned', new: 'Available' } },
        ipAddress: '192.168.1.10',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        createdAt: daysAgo(20),
      },
      {
        action: 'LOGIN',
        entityType: 'Auth',
        performedBy: users[0]._id,
        description: 'User Rahul Sharma logged in via employee portal',
        ipAddress: '192.168.1.45',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        createdAt: daysAgo(1),
      },
      {
        action: 'CREATE',
        entityType: 'AssetRequest',
        performedBy: users[9]._id,
        description: 'Sneha Iyer submitted new Asset Request for Laptop',
        ipAddress: '192.168.1.82',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        createdAt: daysAgo(2),
      },
    ];

    for (const log of auditLogsData) {
      await AuditLog.create(log);
    }
    console.log(`📜 ${auditLogsData.length} audit logs created`);

    console.log('\n=============================================');
    console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('=============================================');
    console.log('🔐 ADMIN CREDENTIALS:');
    console.log('   Email:    admin@company.com');
    console.log('   Password: admin123');
    console.log('   Role:     Admin (IT Dept)');
    console.log('---------------------------------------------');
    console.log('👥 USER CREDENTIALS (all passwords: password123):');
    usersData.forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.name.padEnd(16)} | ${u.email.padEnd(28)} | ${u.department}`);
    });
    console.log('=============================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database seeding error:', error);
    process.exit(1);
  }
};

seedData();
