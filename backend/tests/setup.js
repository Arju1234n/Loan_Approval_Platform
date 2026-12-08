const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-creditwise-phase7';
process.env.JWT_EXPIRES_IN = '1h';
process.env.ML_SERVICE_URL = 'http://127.0.0.1:59999';
process.env.UPLOAD_DIR = path.join(os.tmpdir(), 'creditwise-test-uploads');
if (!process.env.PYTHON_BIN || (process.env.PYTHON_BIN.includes('/') && !fs.existsSync(process.env.PYTHON_BIN))) {
  process.env.PYTHON_BIN = 'python3';
}
