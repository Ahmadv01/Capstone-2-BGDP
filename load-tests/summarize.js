// Usage: node load-tests/summarize.js load-tests/results/results.jtl
const fs = require('fs');
const [head, ...lines] = fs.readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/);
const cols = head.split(',');
const rows = lines.map(l => l.split(',')).map(r => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
const span = (Math.max(...rows.map(r => +r.timeStamp + +r.elapsed)) - Math.min(...rows.map(r => +r.timeStamp))) / 1000;
const stats = label => {
  const set = rows.filter(r => label ? r.label === label : r.label !== 'POST login');
  const t = set.map(r => +r.elapsed).sort((a, b) => a - b);
  const p = q => t[Math.ceil(q * t.length / 100) - 1];
  return { name: label || 'Both endpoints', n: set.length, p50: p(50), p90: p(90), p95: p(95), p99: p(99),
    rps: set.length / span, err: 100 * set.filter(r => r.success !== 'true').length / set.length };
};
const all = [stats('GET balance'), stats('POST transfer'), stats()];
const total = all[2], verdict = ok => ok ? 'PASS' : 'FAIL';
const out = `# Load test summary

Duration: ${span.toFixed(0)} s. Profile: 0 to 50 users over 60 s, hold 5 min, 30 s stepped ramp-down, 1 s think time.

| Endpoint | Requests | p50 ms | p90 ms | p95 ms | p99 ms | Req/s | Errors % |
|---|---|---|---|---|---|---|---|
${all.map(a => `| ${a.name} | ${a.n} | ${a.p50} | ${a.p90} | ${a.p95} | ${a.p99} | ${a.rps.toFixed(1)} | ${a.err.toFixed(2)} |`).join('\n')}

## Acceptance criteria (set before the run)
- p95 <= 2000 ms: ${verdict(total.p95 <= 2000)}
- Error rate <= 1%: ${verdict(total.err <= 1)}
- Throughput >= 20 req/s: ${verdict(total.rps >= 20)}
`;
fs.writeFileSync('load-tests/summary.md', out);
console.log(out);
