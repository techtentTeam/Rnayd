import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '1m', target: 200 },
    { duration: '2m', target: 500 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const homeRes = http.get(`${BASE_URL}/`);
  check(homeRes, {
    'home status is 200': (r) => r.status === 200,
  });

  const healthRes = http.get(`${BASE_URL}/api/health`);
  check(healthRes, {
    'health status is 200': (r) => r.status === 200,
  });

  const publishersRes = http.get(`${BASE_URL}/api/v1/publishers`);
  check(publishersRes, {
    'v1 publishers status is 200': (r) => r.status === 200,
    'v1 publishers returns json array': (r) => {
      try {
        const body = r.json();
        return Array.isArray(body && body.publishers);
      } catch {
        return false;
      }
    },
  });

  const weightsRes = http.get(`${BASE_URL}/api/governance/fair-weights`);
  check(weightsRes, {
    'fair weights status is 200': (r) => r.status === 200,
  });

  sleep(1);
}
