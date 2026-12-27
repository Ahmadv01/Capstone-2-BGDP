// Dummy bank: UI + API, no dependencies. Run: APP_PASSWORD=... node app/server.js
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PASSWORD = process.env.APP_PASSWORD;
if (!PASSWORD) { console.error('Set APP_PASSWORD'); process.exit(1); }

const [, ...lines] = fs.readFileSync(path.join(__dirname, '../test-data/customers_masked.csv'), 'utf8').trim().split('\n');
const accounts = new Map(lines.map(l => { const [id, name, , , iban, bal] = l.split(','); return [id, { id, name, iban, balance: Number(bal) }]; }));
const tokens = new Map();

const send = (res, code, body, type = 'application/json') => {
  res.writeHead(code, { 'Content-Type': type });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
};
const readJson = req => new Promise(resolve => {
  let d = '';
  req.on('data', c => { d += c; if (d.length > 1e4) req.destroy(); });
  req.on('end', () => { try { resolve(JSON.parse(d)); } catch { resolve(null); } });
});

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'GET' && url === '/') return send(res, 200, fs.readFileSync(path.join(__dirname, 'index.html')), 'text/html');
  if (req.method === 'POST' && url === '/api/login') {
    const b = await readJson(req);
    if (!b || !accounts.has(b.username) || b.password !== PASSWORD) return send(res, 401, { error: 'Invalid credentials' });
    const token = crypto.randomUUID();
    tokens.set(token, b.username);
    return send(res, 200, { token, accountId: b.username });
  }
  const user = tokens.get((req.headers.authorization || '').replace('Bearer ', ''));
  if (!user) return send(res, 401, { error: 'Unauthorized' });
  const m = url.match(/^\/api\/accounts\/(C\d{3})\/balance$/);
  if (req.method === 'GET' && m) {
    if (!accounts.has(m[1])) return send(res, 404, { error: 'Account not found' });
    if (m[1] !== user) return send(res, 403, { error: 'Forbidden' });
    return send(res, 200, { accountId: user, balance: accounts.get(user).balance, currency: 'SAR' });
  }
  if (req.method === 'POST' && url === '/api/transfers') {
    const b = await readJson(req);
    if (!b) return send(res, 400, { error: 'Invalid JSON' });
    const from = accounts.get(user), to = accounts.get(b.toAccountId), amt = b.amount;
    if (!to) return send(res, 404, { error: 'Recipient not found' });
    if (to === from) return send(res, 400, { error: 'Cannot transfer to own account' });
    if (typeof amt !== 'number' || !(amt > 0) || Math.round(amt * 100) / 100 !== amt) return send(res, 400, { error: 'Invalid amount' });
    if (amt > from.balance) return send(res, 422, { error: 'Insufficient funds' });
    from.balance = Math.round((from.balance - amt) * 100) / 100;
    to.balance = Math.round((to.balance + amt) * 100) / 100;
    return send(res, 201, { transferId: crypto.randomUUID(), status: 'COMPLETED', balance: from.balance });
  }
  send(res, 404, { error: 'Not found' });
}).listen(process.env.PORT || 3000, () => console.log('Dummy bank running'));
