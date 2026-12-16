const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const test = require('node:test');

process.env.JWT_SECRET = 'test-secret-for-support-ticket-api-tests';
const app = require('../app');

async function startTestServer(t) {
  const server = http.createServer(app);
  server.listen(0);
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test('requires authentication for every ticket operation', async (t) => {
  const baseUrl = await startTestServer(t);
  const requests = [
    fetch(`${baseUrl}/api/tickets`),
    fetch(`${baseUrl}/api/tickets`, { method: 'POST' }),
    fetch(`${baseUrl}/api/tickets/507f1f77bcf86cd799439011`),
    fetch(`${baseUrl}/api/tickets/507f1f77bcf86cd799439011/status`, { method: 'PUT' }),
    fetch(`${baseUrl}/api/tickets/507f1f77bcf86cd799439011`, { method: 'DELETE' }),
  ];

  const responses = await Promise.all(requests);
  assert.deepEqual(responses.map((response) => response.status), [401, 401, 401, 401, 401]);
});

test('rejects login requests without email and password', async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Email and password are required.' });
});
