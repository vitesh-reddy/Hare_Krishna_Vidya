### Reading the active jobs, `GET /api/jobs/active`

Apple M4 Pro laptop, 14 CPU cores, 48 GB of memory, macOS, Node.js 18.20.2. MongoDB 6.0 and autocannon 7.15.0 on the same laptop, with made-up data. Each run lasted 20 seconds after a 5-second warm-up.

#### One process (`server.js`)

| Connections | Duration | Total Requests | Req/sec | Median (ms) | P99 (ms) | Errors | Run Date |
|-------------|----------|----------------|---------|-------------|----------|--------|----------|
| 10 | 20s | 87638 | 4382 | 1 | 3 | 0 (0.00%) | 13/12/2026 |
| 50 | 20s | 85901 | 4295 | 11 | 15 | 0 (0.00%) | 13/12/2026 |
| 100 | 20s | 82395 | 4120 | 24 | 30 | 0 (0.00%) | 13/12/2026 |

#### All 14 cores (`clustered_server.js`)

| Connections | Duration | Total Requests | Req/sec | Median (ms) | P99 (ms) | Errors | Run Date |
|-------------|----------|----------------|---------|-------------|----------|--------|----------|
| 10 | 20s | 183233 | 9162 | 0 | 1 | 0 (0.00%) | 13/12/2026 |
| 50 | 20s | 200400 | 10021 | 2 | 31 | 0 (0.00%) | 13/12/2026 |
| 100 | 20s | 250948 | 12547 | 4 | 52 | 0 (0.00%) | 13/12/2026 |
