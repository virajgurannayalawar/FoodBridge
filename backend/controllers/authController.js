 import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { sendEmail } from '../services/emailService.js';

// @route   POST /api/auth/signup
// @desc    Register new user (donor/ngo/volunteer)
// @access  Public
export const signup = async (req, res, next) => {
  try {
    const { role, name, email, phone, password, address, location, ngoManagerName } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const userData = {
      role,
      name,
      email,
      phone,
      passwordHash: password,
      address,
    };

    if (location && location.coordinates) {
      userData.location = location;
    }

    if (role === 'ngo' && ngoManagerName) {
      userData.ngoManagerName = ngoManagerName;
    }

    const user = await User.create(userData);

    const token = generateToken(user._id, user.role);

    // POSitional args: name, email, role
    sendEmail(user.email, 'signup', user.name, user.email, user.role).catch((err) =>
      console.error('Email send failed:', err.message),
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (error) {
    next(error);
  }
};
