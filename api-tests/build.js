// Writes cases.json (the data that drives the API collection). Edit cases here.
const fs = require('fs'), path = require('path');
const str = { type: 'string' }, num = { type: 'number' };
const obj = props => ({ type: 'object', required: Object.keys(props), properties: props, additionalProperties: false });
const schemas = {
  error: obj({ error: str }),
  login: obj({ token: str, accountId: str }),
  balance: obj({ accountId: str, balance: num, currency: { const: 'SAR' } }),
  transfer: obj({ transferId: str, status: { const: 'COMPLETED' }, balance: num })
};
const c = (name, method, url, status, schema, extra = {}) => ({ name, method, url, status, schema: schemas[schema], auth: true, body: '', ...extra });
const login = (name, status, body) => c(name, 'POST', '/api/login', status, status === 200 ? 'login' : 'error', { auth: false, body });
const pay = (name, status, body) => c(name, 'POST', '/api/transfers', status, status === 201 ? 'transfer' : 'error', { body: typeof body === 'string' ? body : JSON.stringify(body) });
const bal = (name, id, status, extra) => c(name, 'GET', `/api/accounts/${id}/balance`, status, status === 200 ? 'balance' : 'error', extra);
const creds = (u, p) => JSON.stringify({ username: u, password: p });
const to = 'C041';
const cases = [
  login('Login succeeds', 200, creds('C040', '{{password}}')),
  login('Login rejects wrong password', 401, creds('C040', 'wrong')),
  login('Login rejects unknown user', 401, creds('C999', '{{password}}')),
  login('Login rejects empty body', 401, '{}'),
  login('Login rejects malformed JSON', 401, '{bad'),
  bal('Balance of own account', 'C040', 200),
  bal('Balance without token', 'C040', 401, { auth: false }),
  bal('Balance of another account', 'C041', 403),
  bal('Balance of unknown account', 'C999', 404),
  pay('Transfer succeeds', 201, { toAccountId: to, amount: 10 }),
  pay('Transfer of decimal amount', 201, { toAccountId: to, amount: 0.5 }),
  pay('Transfer rejects zero', 400, { toAccountId: to, amount: 0 }),
  pay('Transfer rejects negative', 400, { toAccountId: to, amount: -5 }),
  pay('Transfer rejects text amount', 400, { toAccountId: to, amount: '10' }),
  pay('Transfer rejects 3 decimals', 400, { toAccountId: to, amount: 1.001 }),
  pay('Transfer rejects own account', 400, { toAccountId: 'C040', amount: 1 }),
  pay('Transfer rejects unknown recipient', 404, { toAccountId: 'C999', amount: 1 }),
  pay('Transfer rejects insufficient funds', 422, { toAccountId: to, amount: 9999999 }),
  pay('Transfer rejects malformed JSON', 400, '{bad')
];
fs.writeFileSync(path.join(__dirname, 'cases.json'), JSON.stringify(cases, null, 2));
