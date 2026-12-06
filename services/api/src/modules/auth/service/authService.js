const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../model/User');
const AppError = require('../../../utils/AppError');
const { createUser, findUserByEmail } = require('../repository/authRepository');
const { getEnvConfig } = require('../../../config/env');
const { sendPasswordResetEmail } = require('../../../utils/email');

const generateToken = (user) => {
  const { jwtSecret, jwtExpiresIn } = getEnvConfig();
  return jwt.sign(
    { id: user._id, role: user.role },
    jwtSecret,
    { expiresIn: jwtExpiresIn },
  );
};

const registerUser = async ({ name, email, password }) => {
  const exists = await findUserByEmail(email);
  if (exists) {
    throw new AppError('Email already registered.', 409, 'EMAIL_EXISTS');
  }

  // Always force role to 'user' on public registration to prevent privilege escalation.
  const user = await createUser({ name, email, password, role: 'user' });
  return { user: user.toJSON(), token: generateToken(user) };
};

const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
  }
  if (user.role === 'admin') {
    throw new AppError('Administrators must sign in through the Admin Portal.', 403, 'USE_ADMIN_PORTAL');
  }
  if (user.isActive === false) {
    throw new AppError('This customer account has been disabled. Please contact support.', 403, 'ACCOUNT_DISABLED');
  }

  user.lastLoginAt = new Date();
  await user.save();

  return { user: user.toJSON(), token: generateToken(user) };
};

const loginAdmin = async ({ email, password }) => {
  const user = await findUserByEmail(email);
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
  }
  if (user.role !== 'admin') {
    throw new AppError('Access denied. Administrator account required.', 403, 'FORBIDDEN');
  }
  if (user.isActive === false) {
    throw new AppError('Administrator account is disabled.', 403, 'ACCOUNT_DISABLED');
  }

  user.lastLoginAt = new Date();
  await user.save();

  return { user: user.toJSON(), token: generateToken(user) };
};

const requestPasswordReset = async ({ email }) => {
  const user = await findUserByEmail(email);
  if (!user || user.role !== 'user' || user.isActive === false) {
    return { sent: true };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const { clientUrl } = getEnvConfig();
  const resetUrl = `${clientUrl.replace(/\/+$/, '')}/forgot-password?token=${rawToken}`;
  await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetUrl,
    userId: user._id,
  }).catch(() => {});

  return { sent: true };
};

const resetPassword = async ({ token, password }) => {
  const tokenHash = crypto.createHash('sha256').update(String(token || '')).digest('hex');
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    throw new AppError('Reset token is invalid or has expired.', 400, 'INVALID_RESET_TOKEN');
  }

  user.password = password;
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();

  return { reset: true };
};

module.exports = {
  registerUser,
  loginUser,
  loginAdmin,
  requestPasswordReset,
  resetPassword,
};
