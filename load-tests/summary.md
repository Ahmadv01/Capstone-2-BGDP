# Load test summary

Duration: 389 s. Profile: 0 to 50 users over 60 s, hold 5 min, 30 s stepped ramp-down, 1 s think time.

| Endpoint | Requests | p50 ms | p90 ms | p95 ms | p99 ms | Req/s | Errors % |
|---|---|---|---|---|---|---|---|
| GET balance | 8588 | 0 | 1 | 1 | 1 | 22.1 | 0.00 |
| POST transfer | 8564 | 0 | 1 | 1 | 1 | 22.0 | 0.00 |
| Both endpoints | 17152 | 0 | 1 | 1 | 1 | 44.1 | 0.00 |

## Acceptance criteria (set before the run)
- p95 <= 2000 ms: PASS
- Error rate <= 1%: PASS
- Throughput >= 20 req/s: PASS
