const jwt = require('jsonwebtoken');
const AppError = require('../../../utils/AppError');
const { createUser, findUserByEmail } = require('../repository/authRepository');
const { getEnvConfig } = require('../../../config/env');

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

  return { user: user.toJSON(), token: generateToken(user) };
};

module.exports = { registerUser, loginUser, loginAdmin };
