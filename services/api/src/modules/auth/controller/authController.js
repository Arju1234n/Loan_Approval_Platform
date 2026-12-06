const {
  registerUser,
  loginUser,
  loginAdmin,
  requestPasswordReset,
  resetPassword,
} = require('../service/authService');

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

const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.body);
    res.json({ success: true, message: 'Login successful', token, user });
  } catch (err) {
    next(err);
  }
};

const adminLogin = async (req, res, next) => {
  try {
    const { user, token } = await loginAdmin(req.body);
    res.json({ success: true, message: 'Admin login successful', token, user });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    await requestPasswordReset(req.body);
    res.json({
      success: true,
      message: 'If an eligible account with that email exists, password reset instructions have been sent.',
    });
  } catch (err) {
    next(err);
  }
};

const resetPasswordHandler = async (req, res, next) => {
  try {
    await resetPassword(req.body);
    res.json({
      success: true,
      message: 'Your password has been reset. You may now sign in.',
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

const logout = (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};

module.exports = {
  register,
  login,
  adminLogin,
  forgotPassword,
  resetPasswordHandler,
  getMe,
  logout,
};
