import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '20s', target: 10 },
    { duration: '40s', target: 25 },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<800'],
  },
};

const API_BASE = __ENV.K6_API_URL || 'http://localhost:5000';
const ML_BASE = __ENV.K6_ML_URL || 'http://localhost:8000';

export default function () {
  const apiHealth = http.get(`${API_BASE}/health`);
  check(apiHealth, {
    'backend health 200': (r) => r.status === 200,
  });

  const mlHealth = http.get(`${ML_BASE}/health`);
  check(mlHealth, {
    'ml health 200': (r) => r.status === 200,
  });

  const mlModelInfo = http.get(`${ML_BASE}/model-info`);
  check(mlModelInfo, {
    'ml model-info 200': (r) => r.status === 200,
  });

  sleep(1);
}
