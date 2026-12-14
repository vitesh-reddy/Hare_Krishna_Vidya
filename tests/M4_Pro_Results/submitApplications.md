### Submitting job applications, `POST /api/applications/apply`

Apple M4 Pro laptop, 14 CPU cores, 48 GB of memory, macOS, Node.js 18.20.2. MongoDB 6.0 and autocannon 7.15.0 on the same laptop, with made-up data. Each run lasted 20 seconds after a 5-second warm-up.

#### One process (`server.js`)

| Connections | Duration | Total Requests | Req/sec | Median (ms) | P99 (ms) | Errors | Run Date |
|-------------|----------|----------------|---------|-------------|----------|--------|----------|
| 10 | 20s | 60139 | 3008 | 2 | 4 | 0 (0.00%) | 13/12/2026 |
| 50 | 20s | 62129 | 3107 | 15 | 20 | 0 (0.00%) | 13/12/2026 |
| 100 | 20s | 58251 | 2913 | 33 | 41 | 0 (0.00%) | 13/12/2026 |

#### All 14 cores (`clustered_server.js`)

| Connections | Duration | Total Requests | Req/sec | Median (ms) | P99 (ms) | Errors | Run Date |
|-------------|----------|----------------|---------|-------------|----------|--------|----------|
| 10 | 20s | 123890 | 6195 | 1 | 2 | 0 (0.00%) | 13/12/2026 |
| 50 | 20s | 149147 | 7458 | 4 | 33 | 0 (0.00%) | 13/12/2026 |
| 100 | 20s | 184507 | 9226 | 7 | 50 | 0 (0.00%) | 13/12/2026 |
