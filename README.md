# Hare Krishna Vidya

**Hare Krishna Vidya** is a production-grade, full-stack web application for facilitating donations to the needy, built as part of an internship project. The platform enables individuals to contribute through monetary donations or by donating essential items, while also providing a transparent and interactive experience for donors, job seekers, and administrators.

A demo with test data runs at [hare-krishna-vidya.vercel.app](https://hare-krishna-vidya.vercel.app).

![The home page, with the hero "One Meal. One Book. One Child", the meals-served and children-educated counts, Donate Now, and the start of "Give Nourishment, Give Knowledge, Give Hope"](docs/images/home.jpg)

| Choosing a cause | Donating kits and groceries |
|---|---|
| ![Donate page with three causes to choose from: Annadaan, Sponsor a Child and Vidya Daan](docs/images/donate-amount.jpg) | ![Education, grocery and center kits, each with its price, what's inside, a quantity stepper and Add to Cart](docs/images/donate-items.jpg) |
| **The donation form** | **Blog** |
| ![Step 1 of 3 of the Annadan Seva donation form, with the amount and a Continue button](docs/images/amount-flow.jpg) | ![Recent and all blog posts, each with an image, author, date and tags](docs/images/blogs.jpg) |
| **Careers** | **On a phone** |
| ![Careers page with a job search and job cards, each with its skills, location and an Apply button](docs/images/careers.jpg) | <img src="docs/images/home-mobile.jpg" alt="The home page on a phone" width="280"> |

The admin app, shown with made-up data:

| Dashboard | Blog posts |
|---|---|
| ![Admin dashboard with counts of published blogs, active jobs, kits and groceries, the recent activity feed and received donations](docs/images/admin-dashboard.jpg) | ![Blog management table with each post's title, author, date, draft or published status, and view, edit and delete actions](docs/images/admin-blogs.png) |
| **Donations** | **Breakdowns and the donation table** |
| ![Donations page for the last 30 days, with money raised, gifts, average gift and donors, a bar chart of money raised per day, and totals by cause](docs/images/admin-donations.png) | ![Payment status, most-given items and donor cities above the searchable, filterable donation table with CSV export](docs/images/admin-donations-table.png) |
| **Jobs and applications** | **Donation kits** |
| ![Job postings table with location, type, skills, each job's applications split by stage, and active or inactive status](docs/images/admin-jobs.png) | ![Donation kits table with category, price, item count and active or inactive status](docs/images/admin-kits.png) |

## Features

### Donation platform
- **Amount donations**
  - **Annadaan:** Sponsor meals for the underprivileged.
  - **Vidyadaan:** Support education for children.
  - **Sponsor a Child:** Fund a child's holistic development.
- **Item donations**
  - Donate pre-defined kits or groceries directly to beneficiaries, from a cart that holds both.
- **Donation flow**
  - Secure payment integration.
  - Real-time progress bars and impact visualization.
  - Success receipts and sharing options.

### Blog and updates
- **Blog page:** paginated blog listing for updates, stories, and transparency.
- **Recent activity:** admins can post updates on donation impact and organizational activities.

### Careers
- **Careers page:** paginated job listings for seekers, with online applications.
- Admins can post, edit, and remove vacancies, and shortlist or reject applicants.

### Super admin dashboard
- **Authentication:** secure JWT and cookie-based login, with password reset by email.
- **Analytics:** recent activities and donations, with counts of active kits, grocery items, jobs and published posts.
- **Management:** full CRUD for blogs, jobs, donation kits, groceries, and user roles, and refunds for donations.
- **Donations:** money raised over 7, 30 or 90 days or all time, totals by cause and payment status, the most-given kits and grocery items, donors by city, and a donation table with search, filters and CSV export.
- **Applications:** each job's applications by stage, shortlisted, pending or rejected.

### Transparency and trust
- **Impact sections:** visual breakdowns of how donations are used.
- **Certifications:** display of NGO certifications and compliance.
- **Bank details:** transparent bank and UPI details for direct donations.

### Additional features
- **Responsive design:** fully mobile-friendly and accessible.
- **SEO optimized:** meta tags, manifest, and best practices for discoverability.
- **Third-party integrations:** Razorpay for payments, Google Analytics, and more.

## How it's built

![The two browsers, the three apps on Vercel, and the services the API uses](docs/images/architecture.png)

The project is three apps, each deployed to Vercel from its own folder: the public site, the admin app, and an Express API that both of them call. The API keeps everything in MongoDB, caches the blog pages in Upstash Redis, stores images in Cloudinary, takes payments through Stripe Checkout, and sends password-reset emails through Brevo.

- **A retried donation reuses its payment.** The donation form sends an idempotency key made from what the donor is giving, and the key has a unique index, so sending the same donation again gets the first Stripe session back instead of a second payment.
- **The server decides what an item donation costs.** The browser sends only item ids and quantities, and the API prices each item from the database.
- **A donation is marked paid only by Stripe.** The webhook checks Stripe's signature against the raw request body before it changes a donation, and a donation that is already finished never changes again.
- **Every change to a donation is kept**, with its time and its cause, in the donation's status history. Admins can refund a paid donation from the dashboard.
- **The blog pages are served from Redis** for 6 to 12 hours, and editing or deleting a post in the admin app clears its cached copies.
- **The API can use every CPU core.** [clustered_server.js](server/clustered_server.js) runs one worker per core and replaces any that exits.
- **Donation analytics are worked out in MongoDB.** One aggregation returns the totals, the timeline and every breakdown for a date range, and the donation table searches, filters and pages on the server, so the admin app never downloads every donation.
- **Photos load lazily behind a blurred placeholder,** from right-sized copies of the site's images, 1.9 MB in place of 18.7 MB. Cloudinary serves its images at the size and format each screen needs.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains each part, and [docs/API.md](docs/API.md) lists every endpoint.

## How a donation is paid

![An amount donation, from the donate button to the success page](docs/images/payment_flow.png)

1. The donation form sends the donor's details, the amount or the items, and the idempotency key to the API.
2. If a pending donation already has that key and a Stripe session, the API sends that same session back.
3. Otherwise it saves the donation as `pending`, creates a Stripe Checkout Session, and saves the session's id.
4. The donor pays on Stripe's hosted page.
5. Stripe calls the webhook with `checkout.session.completed`, and the API checks the signature and marks the donation `succeeded`.
6. Stripe sends the donor back to the success page, which reads the donation's status from the API.

An unpaid session that expires marks the donation `failed`.

## Load test

The API ran as one process and then on all 14 cores through [clustered_server.js](server/clustered_server.js), on one Apple M4 Pro laptop with 14 CPU cores and 48 GB of memory. MongoDB 6.0 and the load generator, [autocannon](https://github.com/mcollina/autocannon), ran on the same laptop, against made-up data. Each run lasted 20 seconds with 100 connections, and no request failed.

| Workload | One process | All 14 cores | Improvement |
|---|---|---|---|
| Reading the active jobs, `GET /api/jobs/active` | 4,120 requests a second, 24 ms median | 12,547 requests a second, 4 ms median | 3.0 times as many |
| Submitting a job application, `POST /api/applications/apply` | 2,913 requests a second, 33 ms median | 9,226 requests a second, 7 ms median | 3.2 times as many |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#using-every-cpu-core) has every run and how to repeat it.

## Tech stack

| Part | Built with |
|---|---|
| Public site | React 19, Vite, TypeScript and JavaScript, Tailwind CSS, Radix UI, framer-motion, React Router, Axios |
| Admin app | React 18, Vite, Tailwind CSS, react-quill, Axios |
| API | Node.js, Express 5, Mongoose 8, Stripe, ioredis, Cloudinary, nodemailer, jsonwebtoken, bcryptjs, Helmet, express-rate-limit, zod, xss |
| Data | MongoDB, with Upstash Redis as the blog cache |
| Hosting | Vercel, with the API as a serverless function |
| Load testing | autocannon, and k6 for the earlier scripts in `tests/` |

## Codebase structure

```text
client/      public site (React and Tailwind CSS)
  src/pages/       home, donate, cart, blogs, careers, about and policy pages
  src/contexts/    cart, kits and groceries, blogs and careers
admin/       admin dashboard (React and Tailwind CSS)
  src/pages/       dashboard sections, blog editor, sign-in and password reset
  src/contexts/    one context per dashboard section
server/      API (Node.js, Express, MongoDB and Redis)
  routes/          one router per resource, admin routers behind the auth check
  services/        Stripe payments and each resource's reads and writes
  models/          Mongoose schemas
  middlewares/     auth, rate limit, uploads, XSS filter, Helmet, errors
  config/          MongoDB, Redis, Cloudinary and Brevo
  clustered_server.js   the API on every CPU core
tests/       load tests and their results
docs/        architecture, API reference and diagrams
```

## Getting started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB instance (local or cloud)
- Redis Upstash instance
- [Stripe](https://stripe.com/) account for Checkout and webhooks
- [Razorpay](https://razorpay.com/) account for payment integration
- [Cloudinary](https://cloudinary.com/) account for images, and an SMTP account such as [Brevo](https://www.brevo.com/) for password-reset emails

### Installation

1. **Clone the repository:**
   ```sh
   git clone https://github.com/vitesh-reddy/Hare_Krishna_Vidya.git
   cd Hare_Krishna_Vidya
   ```

2. **Install dependencies for each app:**
   ```sh
   npm install --prefix client
   npm install --prefix admin
   npm install --prefix server
   ```

3. **Configure environment variables:** create a `.env` file in each folder with the settings below.

4. **Run the development servers from the root directory:**
   ```sh
   npm run server    # API on http://localhost:3000
   npm run client    # public site on http://localhost:5173
   npm run admin     # admin app on http://localhost:5174
   ```

   `node clustered_server.js` in `server/` runs the API on every CPU core.

### Settings

| App | Variable | What it's for |
|---|---|---|
| server | `MONGODB_URI` | MongoDB connection string |
| server | `REDIS_URL` | Upstash Redis URL for the blog cache |
| server | `JWT_SECRET` | Signs the admin's session token |
| server | `CLIENT_URL`, `ADMIN_URL` | The two apps' origins, for CORS, Stripe's return pages and the reset link |
| server | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe Checkout and the webhook's signature check |
| server | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads |
| server | `BREVO_SMTP_HOST`, `BREVO_SMTP_PORT`, `BREVO_SMTP_USER`, `BREVO_SMTP_PASS`, `BREVO_SMTP_FROM_MAIL` | Password-reset emails |
| server | `PORT`, `NODE_ENV`, `PAYLOAD_LIMIT`, `REQUEST_LIMIT` | Port, production mode, body size limit and rate limit |
| server | `REDIS_CACHE_TTL_RECENT_BLOGS`, `REDIS_CACHE_TTL_BLOG_DETAIL`, `REDIS_CACHE_TTL_PUBLISHED_COUNT`, `REDIS_CACHE_TTL_PUBLISHED_PAGE` | How long each blog read stays cached, in seconds |
| client | `VITE_BACKEND_URL` | The API's URL |
| client | `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | The contact form |
| admin | `VITE_BACKEND_URL` | The API's URL |
| admin | `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` | Image uploads from the blog editor |

## Security and best practices

- All sensitive operations are protected by JWT authentication and secure, `httpOnly` cookies.
- Input validation and sanitization are enforced on both client and server.
- Rate limiting, Helmet, and CORS are enabled on the backend.
- Stripe webhooks are accepted only with a valid signature, and item prices always come from the database.
- Production-ready error handling and logging.

## Contributing

Contributions are welcome. Please open issues or submit pull requests for improvements or bug fixes.

## Acknowledgements

- [Radix UI](https://www.radix-ui.com/) for accessible UI primitives.
- [Razorpay](https://razorpay.com/) and [Stripe](https://stripe.com/) for payment processing.
- [MongoDB](https://www.mongodb.com/) for the database.
- [Redis](https://redis.io/) for caching.
- All contributors and the Hare Krishna Movement for inspiration.

> **Hare Krishna Vidya**, spreading education and values through service.
