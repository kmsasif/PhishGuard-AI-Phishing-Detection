const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { Readable, PassThrough } = require('node:stream');
const app = require('../server');

let userToken;
let adminToken;
let createdScanId;

/**
 * Dispatch an HTTP request directly through Express without opening a TCP socket.
 */
function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payloadStr = body ? JSON.stringify(body) : '';
    const req = new Readable({
      read() {
        if (payloadStr) {
          this.push(Buffer.from(payloadStr, 'utf8'));
        }
        this.push(null);
      },
    });
    req.method = method;
    req.url = path;
    req.originalUrl = path;
    req.headers = {
      host: 'localhost:5000',
      'content-type': 'application/json',
    };
    if (payloadStr) {
      req.headers['content-length'] = String(Buffer.byteLength(payloadStr));
    }
    if (token) {
      req.headers.authorization = `Bearer ${token}`;
    }
    const mockSocket = new PassThrough();
    mockSocket.remoteAddress = '127.0.0.1';
    req.connection = mockSocket;
    req.socket = mockSocket;

    const res = new EventEmitter();
    res.statusCode = 200;
    res.headersSent = false;
    const headers = {};
    const chunks = [];

    res.setHeader = (k, v) => { headers[k.toLowerCase()] = v; };
    res.getHeader = (k) => headers[k.toLowerCase()];
    res.removeHeader = (k) => { delete headers[k.toLowerCase()]; };
    res.writeHead = (code, hdrs) => {
      res.statusCode = code;
      if (hdrs) {
        for (const [k, v] of Object.entries(hdrs)) res.setHeader(k, v);
      }
      return res;
    };
    res.write = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      res.headersSent = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      let parsed = raw;
      try {
        parsed = JSON.parse(raw);
      } catch (_) {
        // non-JSON body
      }
      res.emit('finish');
      resolve({ status: res.statusCode, headers, body: parsed });
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

describe('PhishGuard Backend API & Security Suite', () => {
  it('GET /health returns ONLINE', async () => {
    const res = await request('GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ONLINE');
  });

  it('registers a user and fetches profile via JWT', async () => {
    const uniqueEmail = `tester_${Date.now()}@phishguard.ai`;
    const reg = await request('POST', '/api/auth/register', {
      name: 'Automated Tester',
      email: uniqueEmail,
      password: 'Password123!',
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.token);
    userToken = reg.body.token;

    const profile = await request('GET', '/api/auth/profile', null, userToken);
    assert.equal(profile.status, 200);
    assert.equal(profile.body.user.email, uniqueEmail);
    assert.equal(profile.body.user.role, 'USER');
  });

  it('blocks SSRF loopback, metadata, and dangerous schemes with 400', async () => {
    const dangerousUrls = [
      'http://127.0.0.1/admin',
      'http://169.254.169.254/latest/meta-data/',
      'javascript:alert(1)',
    ];
    for (const url of dangerousUrls) {
      const res = await request('POST', '/api/scan', { url }, userToken);
      assert.equal(res.status, 400, `Expected 400 for dangerous URL: ${url}`);
    }
  });

  it('scans a valid URL, records history, and deletes scan record', async () => {
    const scanRes = await request(
      'POST',
      '/api/scan',
      { url: 'https://example.com/login' },
      userToken
    );
    assert.equal(scanRes.status, 200);
    assert.ok(['LEGITIMATE', 'SUSPICIOUS', 'PHISHING'].includes(scanRes.body.prediction));
    createdScanId = scanRes.body.id;

    const hist = await request('GET', '/api/scan/history', null, userToken);
    assert.equal(hist.status, 200);
    assert.ok(Array.isArray(hist.body.scans));
    assert.ok(hist.body.scans.some((s) => s._id === createdScanId));

    const del = await request('DELETE', `/api/scan/${createdScanId}`, null, userToken);
    assert.equal(del.status, 200);
  });

  it('enforces RBAC on /api/admin/users and returns real model metrics', async () => {
    const forbidden = await request('GET', '/api/admin/users', null, userToken);
    assert.equal(forbidden.status, 403);

    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@phishguard.ai',
      password: 'Admin@123456',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.token;

    const usersRes = await request('GET', '/api/admin/users', null, adminToken);
    assert.equal(usersRes.status, 200);
    assert.ok(Array.isArray(usersRes.body.users));

    const metricsRes = await request('GET', '/api/admin/model-metrics', null, userToken);
    assert.equal(metricsRes.status, 200);
    assert.equal(metricsRes.body.model_trained, true);
  });
});
