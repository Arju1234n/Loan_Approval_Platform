const { registerUser, loginUser, loginAdmin } = require('../service/authService');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { user, token } = await registerUser(req.body);
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.body);
    res.json({ success: true, message: 'Login successful', token, user });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/admin/login
const adminLogin = async (req, res, next) => {
  try {
    const { user, token } = await loginAdmin(req.body);
    res.json({ success: true, message: 'Admin login successful', token, user });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// POST /api/auth/logout
const logout = (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};

module.exports = { register, login, adminLogin, getMe, logout };
