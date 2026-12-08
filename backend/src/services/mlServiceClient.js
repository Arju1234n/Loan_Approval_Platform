const path = require('path');
const { spawn } = require('child_process');
const { randomUUID } = require('crypto');
const axios = require('axios');
const { getEnvConfig } = require('../config/env');

const BRIDGE_SCRIPT = path.resolve(__dirname, '../../ml/ml_bridge.py');
const ML_CWD = path.resolve(__dirname, '../../ml');

let workerProc = null;
let stdoutBuffer = '';
const pendingRequests = new Map();

function rejectAllPending(reason) {
  for (const [id, entry] of pendingRequests.entries()) {
    clearTimeout(entry.timer);
    entry.reject(new Error(reason));
    pendingRequests.delete(id);
  }
}

function ensureWorker() {
  if (workerProc && !workerProc.killed && workerProc.exitCode === null) {
    return workerProc;
  }

  const pythonBin = process.env.PYTHON_BIN || 'python3';
  workerProc = spawn(pythonBin, [BRIDGE_SCRIPT], {
    cwd: ML_CWD,
    stdio: ['pipe', 'pipe', 'pipe'],
    env: {
      ...process.env,
      MODELS_DIR: process.env.MODELS_DIR || path.resolve(ML_CWD, 'models'),
    },
  });

  // Don't keep Node alive indefinitely solely for an idle ML child if parent is exiting
  if (typeof workerProc.unref === 'function') {
    workerProc.unref();
  }

  stdoutBuffer = '';
  workerProc.stdout.on('data', (chunk) => {
    stdoutBuffer += chunk.toString('utf8');
    let idx;
    while ((idx = stdoutBuffer.indexOf('\n')) !== -1) {
      const line = stdoutBuffer.slice(0, idx).trim();
      stdoutBuffer = stdoutBuffer.slice(idx + 1);
      if (!line) continue;
      try {
        const msg = JSON.parse(line);
        const pending = pendingRequests.get(msg.id);
        if (!pending) continue;
        clearTimeout(pending.timer);
        pendingRequests.delete(msg.id);
        if (msg.ok) {
          pending.resolve(msg.data);
        } else {
          const err = new Error(msg.error || 'ML inference failed');
          err.statusCode = msg.status || 500;
          pending.reject(err);
        }
      } catch {
        // Ignore malformed lines from stray library output
      }
    }
  });

  workerProc.stderr.on('data', () => {
    // Suppress noisy Python deprecation warnings during normal operation
  });

  workerProc.on('error', (err) => {
    workerProc = null;
    rejectAllPending(`Embedded ML worker error: ${err.message}`);
  });

  workerProc.on('exit', (code) => {
    workerProc = null;
    rejectAllPending(`Embedded ML worker exited with code ${code}`);
  });

  return workerProc;
}

function callEmbeddedMl(action, payload = null, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    let proc;
    try {
      proc = ensureWorker();
    } catch (err) {
      return reject(err);
    }

    const id = randomUUID();
    const timer = setTimeout(() => {
      pendingRequests.delete(id);
      reject(new Error(`ML ${action} request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    pendingRequests.set(id, { resolve, reject, timer });
    proc.stdin.write(`${JSON.stringify({ id, action, payload })}\n`);
  });
}

function shutdownMlWorker() {
  rejectAllPending('ML worker shutting down');
  if (workerProc && !workerProc.killed) {
    workerProc.kill();
    workerProc = null;
  }
}

function shouldUseHttpMlService() {
  const { mlServiceUrl } = getEnvConfig();
  return Boolean(mlServiceUrl && /^https?:\/\//i.test(mlServiceUrl));
}

async function predictLoanRisk(payload) {
  if (shouldUseHttpMlService()) {
    const { mlServiceUrl } = getEnvConfig();
    const { data } = await axios.post(`${mlServiceUrl}/predict`, payload, { timeout: 10000 });
    return data;
  }
  return callEmbeddedMl('predict', payload, 10000);
}

async function getMlHealth() {
  if (shouldUseHttpMlService()) {
    const { mlServiceUrl } = getEnvConfig();
    const { data } = await axios.get(`${mlServiceUrl}/health`, { timeout: 5000 });
    return data;
  }
  return callEmbeddedMl('health', null, 5000);
}

async function getMlModelInfo() {
  if (shouldUseHttpMlService()) {
    const { mlServiceUrl } = getEnvConfig();
    const { data } = await axios.get(`${mlServiceUrl}/model-info`, { timeout: 5000 });
    return data;
  }
  return callEmbeddedMl('model-info', null, 5000);
}

module.exports = { predictLoanRisk, getMlHealth, getMlModelInfo, shutdownMlWorker };
