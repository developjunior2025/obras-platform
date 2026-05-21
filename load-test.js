/**
 * k6 Load Test — Obras Platform critical endpoints
 * Run: k6 run load-test.js --vus 500 --duration 60s
 */

import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 100 },  // ramp up
    { duration: '30s', target: 500 },  // hold at 500 VUs
    { duration: '15s', target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],   // 95th percentile < 500ms
    http_req_failed: ['rate<0.01'],     // error rate < 1%
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  // Public: listings catalogue
  const listingsRes = http.get(`${BASE_URL}/marketplace/listings`);
  check(listingsRes, {
    'listings status 200': (r) => r.status === 200,
  });

  sleep(0.5);

  // Public: global search
  const searchRes = http.get(`${BASE_URL}/search?q=cemento&type=listing`);
  check(searchRes, {
    'search status 200': (r) => r.status === 200,
  });

  sleep(0.5);

  // Public: health check
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, {
    'health ok': (r) => r.status === 200,
    'db up': (r) => JSON.parse(r.body as string).services.database === 'up',
  });

  sleep(1);
}
