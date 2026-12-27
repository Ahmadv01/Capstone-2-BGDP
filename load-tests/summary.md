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

## Executive summary and findings
All three acceptance criteria passed: p95 1 ms, 0% errors, 44.1 requests/second.

- **Response times:** p99 was 1 ms on both endpoints. A p50 of 0 means under 1 ms at JMeter's millisecond resolution.
- **Bottlenecks:** none observed at 50 users. Throughput is mainly set by the 1 s think time, so this is not the app's maximum capacity.
- **Limits:** the app keeps data in memory and ran on the same machine as JMeter, with no database or real network. These results do not predict production performance.
- **Recommendation:** repeat against a deployed environment with a database, and monitor CPU and memory.
- **Next test:** increase the load in steps to find the breaking point, and run a longer test to check memory growth (login tokens never expire).