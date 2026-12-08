const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// Generate signed JWT token for authenticated user
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/v1/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: 'Name, email, password, and phone are required.',
      });
    }

    const existingUser = await Customer.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const userRole = role === 'agent' ? 'agent' : 'customer';

    const customer = await Customer.create({
      name,
      email,
      password,
      phone,
      role: userRole,
    });

    const token = generateToken(customer);

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    // Explicitly select password since it is hidden by default in the schema
    const customer = await Customer.findOne({
      email: email.toLowerCase().trim(),
    }).select('+password');

    if (!customer) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await customer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(customer);

    res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
