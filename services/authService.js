const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const AppError = require('../utils/appError');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email: email.toLowerCase(), archived: false });
  if (existing) {
    throw new AppError('Email sudah terdaftar', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'user',
    created_by: 'register',
    updated_by: 'register'
  });

  await ActivityLog.create({
    user: user._id,
    activityType: 'user_register',
    description: `User baru terdaftar: ${user.email}`,
    source: 'internal',
    created_by: user._id.toString(),
    updated_by: user._id.toString()
  });

  const token = signToken(user._id);
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase(), archived: false });
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Email atau password salah', 401);
  }

  await ActivityLog.create({
    user: user._id,
    activityType: 'user_login',
    description: `User login ke sistem: ${user.email}`,
    source: 'internal',
    created_by: user._id.toString(),
    updated_by: user._id.toString()
  });

  const token = signToken(user._id);
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user || user.archived) {
    throw new AppError('User tidak ditemukan', 404);
  }
  return user;
};

module.exports = { registerUser, loginUser, getCurrentUser };