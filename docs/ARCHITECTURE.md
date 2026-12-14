# Architecture

Hare Krishna Vidya is three apps: a public site where people donate, an admin app the NGO team runs it from, and an API both of them call. This page covers how the parts fit together, how a donation is paid and recorded, how admin access works, what is cached, and how the API spreads load across CPU cores. [API.md](API.md) lists every endpoint.

![The two browsers, the three apps on Vercel, and the services the API uses](images/architecture.png)

## The three apps

| App | Folder | Built with | What it does |
|---|---|---|---|
| Public site | [client/](../client) | React 19, Vite, TypeScript and JavaScript, Tailwind CSS, Radix UI, framer-motion | Amount donations, the item cart, blogs, careers and the NGO's information pages |
| Admin app | [admin/](../admin) | React 18, Vite, Tailwind CSS, react-quill, recharts | The dashboard, donation analytics, the blog editor, jobs and applications, kits, grocery items and the admin's profile |
| API | [server/](../server) | Express 5, Mongoose 8, Stripe, ioredis, Cloudinary, nodemailer | The REST API for both apps, and the Stripe webhook |

Each app deploys to Vercel from its own folder. The two React apps are single-page apps whose [client/vercel.json](../client/vercel.json) and [admin/vercel.json](../admin/vercel.json) send every path to `index.html`, and [server/vercel.json](../server/vercel.json) runs the API as a Node.js function.

The API talks to five services:

| Service | Used for |
|---|---|
| MongoDB | Every record: donations, blog posts, jobs, applications, kits, grocery items, admins and the activity log |
| Upstash Redis | The public blog pages' cache |
| Cloudinary | Images for blog posts, kits and grocery items |
| Stripe Checkout | Taking payments on Stripe's hosted page, then telling the API through a webhook |
| Brevo | The admin's password-reset email, over SMTP [[CP1](../server/config/brevoMailConfig.js#L3-L11)] |

## How a request is handled

Every request to the API passes through the same middleware, in this order [[CP2](../server/server.js#L43-L93)]:

1. `trust proxy`, so the client's IP comes from the proxy in front of the function
2. request logging with morgan, which skips static files
3. cookie parsing, for the admin's session cookie
4. CORS, which allows only `CLIENT_URL` and `ADMIN_URL`, with credentials
5. the Stripe webhook, which reads the raw body before anything parses it
6. JSON and form bodies, up to `PAYLOAD_LIMIT` (1 MB by default)
7. Helmet's security headers [[CP3](../server/middlewares/securityMiddleware.js)]
8. a rate limit of `REQUEST_LIMIT` requests per IP every 15 minutes, 100 by default [[CP4](../server/middlewares/rateLimitMiddleware.js)]
9. file uploads up to 2 MB [[CP5](../server/middlewares/uploadMiddleware.js)]
10. an XSS filter that cleans every string in the body, except on the blog admin routes, whose rich-text HTML has to stay intact [[CP6](../server/middlewares/xssMiddleware.js)]
11. the routers, then the error handler

## Donations and payments

A donor gives in one of two ways:

- **An amount**, for Annadaan (meals), Vidyadaan (education) or Sponsor a Child.
- **Items**, kits and grocery items added to a cart and paid for together.

Both are paid on Stripe Checkout, in rupees.

![An amount donation, from the donate button to the success page](images/payment_flow.png)

The numbers below match the diagram.

1. The donation form sends the donor's details, the amount or the items, and an idempotency key to `POST /api/payments/stripe/create-checkout-session` [[CP7](../server/routes/paymentRoutes.js#L8-L39)].
2. If a pending donation already has that key and a Checkout Session, the API sends that same session back, so a retry never opens a second payment [[CP8](../server/services/stripeService.js#L14-L20)].
3. Otherwise it saves the donation with status `pending` [[CP9](../server/services/stripeService.js#L165-L176)].
4. It creates a Checkout Session for the amount, with the donation's id in the session's metadata.
5. It saves the session id on the donation.
6. It returns the session's URL [[CP10](../server/services/stripeService.js#L181-L198)].
7. The browser goes to Stripe's hosted page, and the donor pays there.
8. Stripe calls the webhook with `checkout.session.completed`.
9. The API checks the `stripe-signature` header against `STRIPE_WEBHOOK_SECRET` with the request's raw body, and rejects anything that doesn't match [[CP11](../server/services/stripeService.js#L201-L215)].
10. It marks the donation `succeeded` and saves the payment intent's id. A donation already `succeeded` or `failed` is left as it is, so a webhook Stripe sends twice changes nothing [[CP12](../server/services/stripeService.js#L116-L131)].
11. Stripe sends the donor to `/donation-success`, with the session id in the address.
12. The success page asks `GET /api/payments/stripe/session/:id` for the donation's status, and the API reads it from both Stripe and MongoDB [[CP13](../server/services/stripeService.js#L217-L226)].

An unpaid session that expires sends `checkout.session.expired`, and the donation is marked `failed` with the reason `session_expired` [[CP14](../server/services/stripeService.js#L133-L148)].

### Prices come from the database

For an item donation, the browser sends only item ids and quantities. The API looks each item up, rejects one that doesn't exist or isn't active, and works out the total from the prices in MongoDB, so nobody can change a kit's price in the browser [[CP15](../server/services/stripeService.js#L22-L57)].

### One payment per donation attempt

The amount form makes its idempotency key from what the donor is giving: a SHA-256 hash of the flow, the donation type, the amount and the email. It keeps one random UUID per hash in `localStorage`, so submitting the same donation again sends the same key [[CP16](../client/src/pages/donate-amount/AmountDonationFlow.jsx#L37-L82)].

On the server the key has a unique index [[CP17](../server/models/Donations.js#L35)]. Two requests with the same key that arrive together can't both save a donation. The second save fails on the index, and the API carries on with the donation that was saved, returning its session or creating one if it has none yet [[CP18](../server/services/stripeService.js#L59-L92)]. A key for a donation that is already finished is refused.

### A record of every change

Each donation keeps a `statusHistory`, where every change adds the new status, the time and what caused it, such as `api:create-checkout-session`, `webhook:checkout.session.completed` or `admin:refund` [[CP19](../server/models/StatusHistoryEntrySchema.js)].

### Refunds

An admin can refund a donation from the dashboard. The API refunds only a `succeeded` donation that has a payment intent and no earlier refund. It refunds the whole payment through Stripe, marks the donation `refunded`, and records the refund's id, the time and the admin in `refundHistory` [[CP20](../server/services/stripeService.js#L228-L260)].

## Admin access

The admin signs in with an email and a password, hashed with bcrypt at cost 12 [[CP21](../server/models/Admin.js#L12-L16)]. The API then sets an `adminToken` cookie holding a JWT that lasts an hour [[CP22](../server/controllers/adminController.js#L6-L20)]:
- The cookie is `httpOnly`, so page scripts can't read it.
- In production it is `Secure` and `SameSite=None`, because the admin app and the API are on different domains.

Every admin route checks the token, and the resource routes also check that the admin it names still exists [[CP23](../server/middlewares/verifyAdminToken.js#L6-L25)]. The admin app asks `GET /api/admin/me` when it loads and shows the login page until that succeeds [[CP24](../admin/src/contexts/AdminAuthContext.jsx#L23-L39)]. Once the hour is up, the next request gets a `401`, and the app says the session has expired and goes back to `/login` [[CP25](../admin/src/api/axiosInstance.jsx#L12-L31)].

A forgotten password is reset by email. The API stores a random 32-byte token that expires in an hour, and Brevo emails a link to `ADMIN_URL/reset-password?token=<token>` [[CP26](../server/controllers/adminController.js#L72-L104)].

## Caching blog pages in Redis

The public blog pages are read far more often than they change, so their four reads are cached in Upstash Redis [[CP27](../server/config/redisConfig.js#L34-L46)].

| Cached read | Key | Kept for, by default |
|---|---|---|
| Recent posts | `blogs:recent:limit:<n>` | 6 hours |
| One post | `blogs:<id>` | 12 hours |
| Published count | `blogs:publishedcount` | 6 hours |
| A page of posts | `published:page:<page>:limit:<limit>` | 6 hours |

Each time can be changed with a `REDIS_CACHE_TTL_*` setting. Updating, publishing, unpublishing or deleting a post in the admin app clears that post's entry, the count and every cached list, so the public site shows the change straight away [[CP28](../server/routes/blogAdminRoutes.js#L29-L34)].

## The dashboard's activity log

Every create, update, status change or delete of a job, kit, grocery item or blog post adds a line to an activity log, such as `Job created: Volunteer Coordinator`. MongoDB removes each line after 90 days through a TTL index [[CP29](../server/models/RecentActivity.js#L21-L23)]. The dashboard pages through the log and the latest donations, five or seven at a time [[CP30](../server/routes/updatesAdminRoutes.js#L54-L102)].

## Donation analytics

The admin app's Donations page shows how much came in, for what and from where, for 7, 30 or 90 days or all time. `GET /api/admin/updates/donation-summary` works it out in one MongoDB aggregation [[CP31](../server/services/updatesServices.js#L136-L213)]. A date-range `$match` comes first, so the `(donatedAt, _id)` index narrows the documents, and a `$facet` then computes each part from the same documents:
- the money raised, the number of gifts, the average gift and the unique donors, from succeeded donations only
- the count of donations in each status, `pending`, `succeeded`, `failed` and `refunded`
- the money raised for each cause, with kits and groceries as one cause
- a timeline bucketed by day, week or month in the admin's time zone
- the most-given kits and grocery items by quantity, and the cities that gave the most

The donation table below it is paged on the server. `GET /api/admin/updates/donations` takes the search text, the cause, the status and the range, escapes the search before it becomes a regex, and returns 20 rows at a time with only the fields the table shows, never phone numbers or addresses. The CSV export streams the same filtered rows from a MongoDB cursor, and a value that starts like a spreadsheet formula gets a leading apostrophe [[CP32](../server/routes/updatesAdminRoutes.js#L104-L174)]. Jobs & Applications shows each job's applications by stage from one `$group` over the applications [[CP33](../server/services/applicationServices.js#L31-L45)].

## Images on the public site

Every photo on the public site goes through one component, [BlurImage.jsx](../client/src/components/common/BlurImage.jsx). It shows a blurred copy at once and fades it out when the full image has loaded. Photos below the fold load only when the visitor scrolls near them, and each page's main image loads first, with `fetchpriority="high"`. Each image has a width and height set, so nothing moves when it arrives.

The site's own photos are served from right-sized copies in `client/public/assets/optimized/`, 1.9 MB in place of the 18.7 MB of original PNGs, and each one's 32-pixel placeholder is inlined in [optimizedImages.js](../client/src/lib/optimizedImages.js), so the blur shows before any request. Images stored in Cloudinary get a placeholder and a set of widths through Cloudinary's URL transformations, in the format each browser supports.

## Using every CPU core

[clustered_server.js](../server/clustered_server.js) runs the same API as one worker per CPU core on one port, and starts a new worker whenever one exits [[CP34](../server/clustered_server.js#L41-L58)].

A load test measured what that buys. The API ran as one process with `server.js`, then as 14 workers with `clustered_server.js`, on one Apple M4 Pro laptop with 14 CPU cores and 48 GB of memory, running Node.js 18.20.2. MongoDB 6.0 and the load generator, [autocannon](https://github.com/mcollina/autocannon) 7.15.0, ran on the same laptop, against made-up data. Each run lasted 20 seconds after a 5-second warm-up, and every one of the 1.4 million requests succeeded. The results are in [tests/M4_Pro_Results/](../tests/M4_Pro_Results).

Reading the active jobs, `GET /api/jobs/active`, which is one MongoDB query:

| Connections | One process, requests a second | One process, median and 99th percentile | 14 workers, requests a second | 14 workers, median and 99th percentile | Improvement |
|---|---|---|---|---|---|
| 10 | 4,382 | 1 and 3 ms | 9,162 | 0 and 1 ms | 2.1 times as many |
| 50 | 4,295 | 11 and 15 ms | 10,021 | 2 and 31 ms | 2.3 times as many |
| 100 | 4,120 | 24 and 30 ms | 12,547 | 4 and 52 ms | 3.0 times as many |

Submitting a job application, `POST /api/applications/apply`, which inserts the application and adds 1 to the job's count:

| Connections | One process, requests a second | One process, median and 99th percentile | 14 workers, requests a second | 14 workers, median and 99th percentile | Improvement |
|---|---|---|---|---|---|
| 10 | 3,008 | 2 and 4 ms | 6,195 | 1 and 2 ms | 2.1 times as many |
| 50 | 3,107 | 15 and 20 ms | 7,458 | 4 and 33 ms | 2.4 times as many |
| 100 | 2,913 | 33 and 41 ms | 9,226 | 7 and 50 ms | 3.2 times as many |

One process stays at about 4,200 reads and 3,000 writes a second however many connections it gets, so more connections only make each request wait longer. The workers keep gaining throughput up to 100 connections, and their median stays under 10 ms. Their 99th percentile is higher than one process's, most likely because the 14 workers share the laptop's cores with MongoDB and the load generator. On separate machines each worker would keep its core, so the cluster's figures here are a lower bound.

To repeat a run, start the API with `REQUEST_LIMIT` raised, since the rate limit allows 100 requests per IP every 15 minutes, then point autocannon at it:

```sh
cd server
REQUEST_LIMIT=100000000 node clustered_server.js    # or node server.js for one process
npx autocannon -c 100 -d 20 -w 4 http://127.0.0.1:3000/api/jobs/active
npx autocannon -c 100 -d 20 -w 4 -m POST -H 'Content-Type: application/json' \
  -b '{"jobId":"<an active job id>","fullname":"Load Test","email":"load.test@example.com"}' \
  http://127.0.0.1:3000/api/applications/apply
```

## Data model

| Collection | Holds | Indexes |
|---|---|---|
| `donations` | donor details, `amount` or `items`, `donatedFor`, `currency`, Stripe session and payment intent ids, `status`, `statusHistory`, `refundHistory`, `idempotencyKey` | `idempotencyKey` unique, `status`, both Stripe ids, `(donatedAt, _id)` for the newest-first feed [[CP35](../server/models/Donations.js)] |
| `admins` | name, email, bcrypt password hash, reset token and its expiry | `email` unique |
| `blogs` | title, author, date, `Draft` or `Published`, HTML content, excerpt, image, tags | `status` |
| `blogsubscribers` | email, signup time | `email` unique |
| `jobs` | title, description, skills, location, requirements, type, `active` or `inactive`, application count | a text index on title, location, skills and type |
| `applications` | name, email, profile link, cover letter, `pending`, `shortlisted` or `rejected`, the job | `jobId` |
| `kits` | name, description, price, image, category, the items inside, `active` | |
| `groceryitems` | name, price, image, description, how many it serves, `active`, last update | |
| `recentactivities` | the action, its type and its time | TTL of 90 days on `date` |

A donation's items point at either a kit or a grocery item through Mongoose's `refPath`, so one cart can hold both [[CP36](../server/models/ItemSchema.js)].

## Code layout

| Folder | What's in it |
|---|---|
| [server/routes/](../server/routes) | One router per resource, with the admin routers behind `verifyAdminToken` |
| [server/services/](../server/services) | Stripe payments, and the reads and writes for each resource |
| [server/controllers/](../server/controllers) | Admin sign-in, profile and password reset |
| [server/models/](../server/models) | The Mongoose schemas |
| [server/middlewares/](../server/middlewares) | Auth, rate limit, uploads, XSS filter, Helmet and errors |
| [server/config/](../server/config) | MongoDB, Redis, Cloudinary and Brevo |
| [client/src/](../client/src) | The public site's pages, components and contexts for the cart, kits and groceries, blogs and careers |
| [admin/src/](../admin/src) | The admin app's dashboard sections, one context per section, and its Axios instance |
| [tests/](../tests) | Load tests and their results |
