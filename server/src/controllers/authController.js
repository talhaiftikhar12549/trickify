const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, department } = req.body;
  const result = await authService.registerUser({ name, email, password, role, department });
  res.status(201).json({ success: true, ...result });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  res.status(200).json({ success: true, data: user });
});

module.exports = { register, getMe };
