import jwt from 'jsonwebtoken';

// Generate JWT token
export const generateToken = (userId, role) => {
  const payload = {
    userId,
    role
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '24h' // Token valid for 24 hours
  });
};

// Verify JWT token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};
