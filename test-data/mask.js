// Masks synthetic customer data. Run: node test-data/mask.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const file = f => path.join(__dirname, f);

const rows = [['id','fullName','nationalId','mobile','iban','balance']];
for (let i = 1; i <= 60; i++) {
  const n = String(i).padStart(3, '0');
  rows.push([`C${n}`, `Sample Person ${n}`, `1000000${n}`, `0500000${n}`, 'SA' + n.padStart(22, '0'), 10000 + i * 100]);
}
const salt = process.env.MASK_SALT || crypto.randomBytes(16).toString('hex');
const hash = v => crypto.createHmac('sha256', salt).update(v).digest('hex');
const masked = rows.map((r, i) => i === 0 ? r : [
  r[0],
  `Customer-${hash(r[1]).slice(0, 8)}`,
  '******' + r[2].slice(-4),
  '05******' + r[3].slice(-2),
  'SA' + '*'.repeat(18) + r[4].slice(-4),
  r[5]
]);
const csv = d => d.map(r => r.join(',')).join('\n') + '\n';
fs.writeFileSync(file('customers_before_synthetic.csv'), csv(rows));
fs.writeFileSync(file('customers_masked.csv'), csv(masked));
console.log(`Masked ${rows.length - 1} rows`);
