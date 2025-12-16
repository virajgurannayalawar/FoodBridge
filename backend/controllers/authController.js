import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { sendEmail } from '../services/emailService.js';

// @route   POST /api/auth/signup
// @desc    Register new user (donor/ngo/volunteer)
// @access  Public
export const signup = async (req, res, next) => {
  try {
    const { role, name, email, phone, password, address, location, ngoManagerName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Create user object
    const userData = {
      role,
      name,
      email,
      phone,
      passwordHash: password, // Will be hashed by pre-save hook
      address
    };

    // Add location if provided (for volunteers/donors)
    if (location && location.coordinates) {
      userData.location = location;
    }

    // Add NGO manager name if role is NGO
    if (role === 'ngo' && ngoManagerName) {
      userData.ngoManagerName = ngoManagerName;
    }

    // Save user to database
    const user = await User.create(userData);

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    // Send welcome email (don't block response)
    sendEmail(user.email, 'signup', [user.name, user.email, user.role])
      .catch(err => console.error('Email send failed:', err.message));

    // Return success response
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email
      }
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

    // Find user and include password field
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Compare passwords
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    // Return user data without password
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    next(error);
  }
};
