const axios = require('axios');
const { getEnvConfig } = require('../config/env');

async function predictLoanRisk(payload) {
  const { mlServiceUrl } = getEnvConfig();
  const { data } = await axios.post(`${mlServiceUrl}/predict`, payload, {
    timeout: 10000,
  });
  return data;
}

async function getMlHealth() {
  const { mlServiceUrl } = getEnvConfig();
  const { data } = await axios.get(`${mlServiceUrl}/health`, {
    timeout: 5000,
  });
  return data;
}

async function getMlModelInfo() {
  const { mlServiceUrl } = getEnvConfig();
  const { data } = await axios.get(`${mlServiceUrl}/model-info`, {
    timeout: 5000,
  });
  return data;
}

module.exports = { predictLoanRisk, getMlHealth, getMlModelInfo };
