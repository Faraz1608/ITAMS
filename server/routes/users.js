import express from 'express';
import User from '../models/User.js';
import Asset from '../models/Asset.js';
import { protect, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users — get all users (admin only)
router.get('/', protect, isAdmin, async (req, res) => {
  try {
    const { search, department, role, status, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { userId: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Attach assigned asset info to each user
    const usersWithAssets = await Promise.all(
      users.map(async (user) => {
        const asset = await Asset.findOne({ assignedTo: user._id, status: 'Assigned' });
        return {
          ...user.toObject(),
          assignedAsset: asset ? asset.device : null,
        };
      })
    );

    res.json({
      users: usersWithAssets,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/metrics — user metrics (admin only)
router.get('/metrics', protect, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'Active' });
    const inactiveUsers = await User.countDocuments({ status: 'Inactive' });
    const departmentManagers = await User.countDocuments({ role: 'admin' });

    res.json({ totalUsers, activeUsers, inactiveUsers, departmentManagers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/users — create user (admin only)
router.post('/', protect, isAdmin, async (req, res) => {
  try {
    const { name, email, password, role, department, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    const user = await User.create({
      name,
      email,
      password: password || 'password123',
      role: role || 'user',
      department,
      phone,
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/users/:id — update user (admin only)
router.put('/:id', protect, isAdmin, async (req, res) => {
  try {
    const { name, email, role, department, status, phone } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (department) user.department = department;
    if (status) user.status = status;
    if (phone) user.phone = phone;

    await user.save();

    // If user is set to Inactive, flag their assigned assets
    if (status === 'Inactive') {
      await Asset.updateMany(
        { assignedTo: user._id, status: 'Assigned' },
        { status: 'Available', assignedTo: null }
      );
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/users/:id — delete user (admin only)
router.delete('/:id', protect, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Unassign any assets
    await Asset.updateMany(
      { assignedTo: user._id },
      { status: 'Available', assignedTo: null }
    );

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
