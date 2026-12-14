# API reference

The server in `server/` is an Express 5 app that stores its data in MongoDB through Mongoose [[CP1](../server/package.json#L23-L29)]. It backs the public donations site in `client/` and the admin app in `admin/`. This page lists its routes, the request and response bodies they use, and how donations move through Stripe.

## Base URL and conventions

Locally the API listens on `http://localhost:3000`, or on the port set in `PORT` [[CP2](../server/server.js#L36)]. Public routes are mounted under `/api` [[CP3](../server/server.js#L74-L79)] and admin routes under `/api/admin` [[CP4](../server/server.js#L81-L87)], and `GET /health` answers with the text `OK` [[CP5](../server/server.js#L91)].

### Requests and responses

Request bodies are JSON. Image uploads are `multipart/form-data` with the file in a field named `image` [[CP6](../server/routes/blogAdminRoutes.js#L66-L78)].

Each route builds its own response object, and documents keep MongoDB's `_id`. The shapes in use:

| Kind of route | Response body | Example |
|---|---|---|
| List read | A bare array, or an object with a named key | `GET /api/kits/active` returns an array [[CP7](../server/routes/kitsRoutes.js#L7-L14)], and `GET /api/jobs/active` returns `{ "jobs": [...] }` [[CP8](../server/routes/jobRoutes.js#L7-L17)] |
| Single read | The document, or the document under a named key | `GET /api/blogs/:id` returns the post [[CP9](../server/routes/blogRoutes.js#L69-L89)], and `GET /api/jobs/:id` returns `{ "job": {...} }` [[CP10](../server/routes/jobRoutes.js#L19-L26)] |
| Create or update | A `message` and the saved document | `POST /api/admin/kits` returns `{ "message": "Kit created successfully.", "item": {...} }` [[CP11](../server/routes/kitsAdminRoutes.js#L42-L49)] |
| Count | A single number under a named key | `GET /api/admin/kits/active-count` returns `{ "count": 4 }` [[CP12](../server/routes/kitsAdminRoutes.js#L10-L17)], and `GET /api/blogs/count` returns `{ "totalCount": 12 }` [[CP13](../server/routes/blogRoutes.js#L28-L46)] |

### Errors

Most handlers catch their own errors and answer with a 4xx or 5xx status and a JSON body holding an `error` or a `message` string, such as `{ "error": "Job not found" }` [[CP10](../server/routes/jobRoutes.js#L19-L26)]. Express 5 passes any error a handler does not catch, rejected promises included, to `errorMiddleware`. It logs the error and answers 500 with `{ "message": "Internal server error" }` [[CP14](../server/middlewares/errorMiddleware.js#L1-L4)].

### Limits and middleware

Every route except the Stripe webhook passes through this middleware, in this order [[CP15](../server/server.js#L50-L72)]:

| Middleware | What it does |
|---|---|
| `express.json`, `express.urlencoded` | Parse bodies up to `PAYLOAD_LIMIT`, which defaults to `1mb` [[CP16](../server/server.js#L66-L67)] |
| `helmet()` | Sets Helmet's default security headers [[CP17](../server/middlewares/securityMiddleware.js#L1-L3)] |
| `express-rate-limit` | Allows `REQUEST_LIMIT` requests per IP address in each 15-minute window, 100 by default, and answers 429 after that [[CP18](../server/middlewares/rateLimitMiddleware.js#L3-L6)] |
| `express-fileupload` | Accepts files up to 2 MB and stops a larger upload with status 413 [[CP19](../server/middlewares/uploadMiddleware.js#L3-L8)] |
| `xss` filter | Cleans every string in the request body, except on `/api/admin/blogs/*`, so blog post content keeps its HTML [[CP20](../server/middlewares/xssMiddleware.js#L3-L18)] |

### CORS

The API accepts cross-origin requests from two origins, `CLIENT_URL` (default `http://localhost:5173`) and `ADMIN_URL` (default `http://localhost:5174`). It sets `credentials: true`, so browser requests from those origins can carry the admin cookie [[CP21](../server/server.js#L37-L48)].

## Admin authentication

An admin signs in with an email and a password. On success the server signs a JWT that holds the admin's id and expires in one hour, and sets it in an `adminToken` cookie that is `httpOnly` and also lasts one hour. With `NODE_ENV=production` the cookie is `secure` and `SameSite=None`, and otherwise it is `SameSite=Lax` without `secure` [[CP22](../server/controllers/adminController.js#L6-L20)].

Two middlewares read the cookie. `verifyAdminToken` guards every route under `/api/admin/jobs`, `/blogs`, `/kits`, `/grocery-items`, `/applications` and `/updates`, and also checks that the admin named in the token exists [[CP23](../server/middlewares/verifyAdminToken.js#L6-L25)]. `protectAdmin` guards `GET /api/admin/me`, `PATCH /api/admin/update-profile` and the Stripe refund route [[CP24](../server/middlewares/authMiddleware.js#L5-L16)]. Both answer 401 with a `message` when the cookie is missing or the token does not verify.

The account routes are in [`adminRoutes.js`](../server/routes/adminRoutes.js#L8-L13):

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/admin/login` | None | Checks the email and password and sets the `adminToken` cookie [[CP25](../server/controllers/adminController.js#L22-L32)] |
| GET | `/api/admin/logout` | None | Clears the `adminToken` cookie [[CP26](../server/controllers/adminController.js#L34-L37)] |
| GET | `/api/admin/me` | Cookie | Returns the signed-in admin's `_id`, `name` and `email` [[CP27](../server/controllers/adminController.js#L39-L43)] |
| PATCH | `/api/admin/update-profile` | Cookie | Changes the name, email or password after checking the current password |
| POST | `/api/admin/forgot-password` | None | Emails a password reset link |
| POST | `/api/admin/reset-password` | None | Sets a new password with the token from that link |

Login takes `{ "email": "admin@example.org", "password": "example-password" }` and answers 200 with `{ "message": "Login successful" }` and the `Set-Cookie` header for `adminToken`. A wrong email or password gets 401 with `{ "message": "Invalid credentials" }` [[CP25](../server/controllers/adminController.js#L22-L32)]. Login and forgot password both check first that `email` is a valid address, and answer 400 with `{ "message": "Invalid login input" }` when it is not [[CP28](../server/middlewares/authMiddleware.js#L18-L29)].

Password reset takes two requests [[CP29](../server/controllers/adminController.js#L72-L104)]:

1. `POST /api/admin/forgot-password` with `{ "email": "..." }` stores a token of 32 random bytes, written as hex, on the admin with a one-hour expiry, and emails a link to `<ADMIN_URL>/reset-password?token=<token>` through Brevo SMTP [[CP30](../server/config/brevoMailConfig.js#L3-L11)].
2. `POST /api/admin/reset-password` with `{ "token": "...", "newPassword": "..." }` sets the new password when the token matches and has not expired, then clears the token. Otherwise it answers 400 with `{ "message": "Invalid or expired token" }`.

`PATCH /api/admin/update-profile` needs `currentPassword`, plus any of `name`, `email` and `newPassword` to change. It answers 400 when `currentPassword` is missing, 401 when it is wrong, and 200 with `{ "message": "Profile updated successfully", "name": "...", "email": "..." }` on success [[CP31](../server/controllers/adminController.js#L45-L68)]. Passwords are hashed with bcrypt at cost 12 before they are saved [[CP32](../server/models/Admin.js#L12-L16)].

## Public endpoints

These routes need no cookie. They come from the mount points in [`server.js`](../server/server.js#L74-L79) and the routes in [`jobRoutes.js`](../server/routes/jobRoutes.js), [`blogRoutes.js`](../server/routes/blogRoutes.js), [`kitsRoutes.js`](../server/routes/kitsRoutes.js), [`groceryItemRoutes.js`](../server/routes/groceryItemRoutes.js), [`applicationRoutes.js`](../server/routes/applicationRoutes.js) and [`paymentRoutes.js`](../server/routes/paymentRoutes.js).

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | None | Answers `OK` |
| GET | `/api/jobs/active` | None | Active jobs, newest first, paged with `skip` and `limit` |
| GET | `/api/jobs/:id` | None | One job |
| GET | `/api/blogs/recent` | None | The newest published posts, `limit` 3 by default |
| GET | `/api/blogs/count` | None | The number of published posts |
| GET | `/api/blogs/published` | None | Published posts after the newest three, paged with `page` and `limit` |
| GET | `/api/blogs/:id` | None | One post with its full `content` |
| POST | `/api/blogs/add-subscriber` | None | Adds `{ "email": "..." }` to the blog subscriber list |
| GET | `/api/kits/active` | None | Kits with `active: true` |
| GET | `/api/grocery-items/active` | None | Grocery items with `active: true` |
| GET | `/api/grocery-items/:id` | None | One grocery item |
| POST | `/api/applications/apply` | None | Submits a job application |
| POST | `/api/payments/stripe/create-checkout-session` | None | Starts a Stripe Checkout payment for a donation |
| GET | `/api/payments/stripe/session/:id` | None | Returns a Checkout session's status and its donation |
| POST | `/api/payments/stripe/webhook` | Stripe signature | Receives payment events from Stripe |

The four blog reads cache their results in Redis. By default a single post stays cached for 12 hours, and the lists and the count for 6 hours. Each time can be changed with a `REDIS_CACHE_TTL_*` variable [[CP33](../server/config/redisConfig.js#L34-L46)]. Updating, toggling or deleting a post through the admin routes clears the cached count, the cached lists and that post's entry [[CP34](../server/routes/blogAdminRoutes.js#L29-L34)] [[CP35](../server/routes/blogAdminRoutes.js#L89-L135)]. An email that is already on the subscriber list gets 400 with `{ "message": "Already Subscribed" }` [[CP36](../server/routes/blogRoutes.js#L91-L105)].

## Admin endpoints

Every route in this section needs the `adminToken` cookie and goes through `verifyAdminToken`. The refund route sits with the other payment routes in [Refund a donation](#refund-a-donation). Each `upload-image` route stores the file in Cloudinary under `Hare Krishna Vidya/<folder>` and returns its `secure_url` as `{ "url": "..." }` [[CP37](../server/config/cloudinaryConfig.js#L17-L39)].

### Jobs

The routes are in [`jobAdminRoutes.js`](../server/routes/jobAdminRoutes.js). A job needs `title`, `description`, `location` and `type`, and takes `skills` as a list of strings and `requirements` as text [[CP38](../server/models/Job.js#L3-L14)].

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/admin/jobs/active-count` | Cookie | The number of active jobs as `{ "count": n }` |
| GET | `/api/admin/jobs/applicants-count/:id` | Cookie | A job's application count as `{ "applicantsCount": n }` |
| GET | `/api/admin/jobs/all` | Cookie | All jobs, newest first, paged with `skip` and `limit`, with `totalCount`, `page`, `pageSize` and `totalPages` in `metadata` |
| GET | `/api/admin/jobs/:id` | Cookie | One job |
| POST | `/api/admin/jobs` | Cookie | Creates a job |
| PATCH | `/api/admin/jobs/:id` | Cookie | Updates a job |
| PATCH | `/api/admin/jobs/:id/toggle-status` | Cookie | Switches a job between `active` and `inactive` |
| DELETE | `/api/admin/jobs/:id` | Cookie | Deletes a job and all of its applications |

### Blogs and subscribers

The routes are in [`blogAdminRoutes.js`](../server/routes/blogAdminRoutes.js). Images go to the `Blog` folder.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/admin/blogs/all` | Cookie | All posts, drafts included, newest first, paged with `page` (default 1) and `limit` (default 10), as `{ "blogs": [...], "totalCount": n }` |
| GET | `/api/admin/blogs/published-count` | Cookie | The number of published posts as `{ "count": n }` |
| POST | `/api/admin/blogs/upload-image` | Cookie | Uploads a post image |
| POST | `/api/admin/blogs/create` | Cookie | Creates a post, saved as `Draft` unless the body sets `status` |
| PUT | `/api/admin/blogs/update/:blogId` | Cookie | Updates a post |
| PATCH | `/api/admin/blogs/toggle-status/:blogId` | Cookie | Switches a post between `Draft` and `Published` |
| DELETE | `/api/admin/blogs/delete/:blogId` | Cookie | Deletes a post and its Cloudinary image |
| GET | `/api/admin/blogs/subscribers` | Cookie | All subscribers, newest first |

### Kits

The routes are in [`kitsAdminRoutes.js`](../server/routes/kitsAdminRoutes.js). Images go to the `Kits` folder.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/admin/kits` | Cookie | All kits, active or not |
| GET | `/api/admin/kits/active-count` | Cookie | The number of active kits as `{ "count": n }` |
| POST | `/api/admin/kits/upload-image` | Cookie | Uploads a kit image |
| POST | `/api/admin/kits` | Cookie | Creates a kit |
| PUT | `/api/admin/kits/:kitId` | Cookie | Updates a kit |
| PATCH | `/api/admin/kits/:kitId/active` | Cookie | Flips the kit's `active` flag |
| DELETE | `/api/admin/kits/:kitId` | Cookie | Deletes a kit and its Cloudinary image |

### Grocery items

The routes are in [`groceryItemAdminRoutes.js`](../server/routes/groceryItemAdminRoutes.js). Images go to the `Grocery Item` folder, and an update also sets `lastUpdated` to the time of the change [[CP39](../server/services/groceryItemServices.js#L12-L18)].

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/admin/grocery-items` | Cookie | All grocery items, active or not |
| GET | `/api/admin/grocery-items/active-count` | Cookie | The number of active grocery items as `{ "count": n }` |
| POST | `/api/admin/grocery-items/upload-image` | Cookie | Uploads a grocery item image |
| POST | `/api/admin/grocery-items` | Cookie | Creates a grocery item |
| PUT | `/api/admin/grocery-items/:groceryId` | Cookie | Updates a grocery item |
| PATCH | `/api/admin/grocery-items/:groceryId/active` | Cookie | Flips the item's `active` flag |
| DELETE | `/api/admin/grocery-items/:groceryId` | Cookie | Deletes a grocery item and its Cloudinary image |

### Applications

The routes are in [`applicationAdminRoutes.js`](../server/routes/applicationAdminRoutes.js). An application's `status` is `shortlisted`, `pending` or `rejected` in the model [[CP40](../server/models/Application.js#L3-L21)].

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/admin/applications/summary` | Cookie | Each job's applications counted as `pending`, `shortlisted` and `rejected`, as `{ "summary": [...] }` |
| GET | `/api/admin/applications/:jobId` | Cookie | One job's applications, newest first, paged with `skip` and `limit`, as `{ "data": [...], "metadata": {...} }` [[CP41](../server/services/applicationServices.js#L5-L30)] |
| GET | `/api/admin/applications/view/:id` | Cookie | One application as `{ "applicant": {...} }`, with the job's `title` filled in |
| PATCH | `/api/admin/applications/:id/status` | Cookie | Sets the application's `status` from `{ "status": "shortlisted" }` in the body |

### Updates

The routes are in [`updatesAdminRoutes.js`](../server/routes/updatesAdminRoutes.js).

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/admin/updates/recent-activity` | Cookie | Activity log entries, newest first, paged with `page` and `limit` (default 7) |
| GET | `/api/admin/updates/recent-donations` | Cookie | Donations, newest first by `donatedAt`, paged with `page` and `limit` (default 5) |
| GET | `/api/admin/updates/donation-summary` | Cookie | Totals for an optional `from` to `to` range, bucketed by `unit` (`day`, `week` or `month`) in a `timezone` |
| GET | `/api/admin/updates/donations` | Cookie | Donations, newest first, filtered by `search`, `cause`, `status`, `from` and `to`, paged with `page` and `limit` (up to 100) |
| GET | `/api/admin/updates/donations/export` | Cookie | The same filtered donations as a CSV download, without phone numbers or addresses |

The recent-activity and recent-donations routes return the page of results as `activities` or `donations`, a `hasMore` flag, and the total as `totalActivities` or `totalDonations`. A client that already knows the total can pass it as `activitiesCount` or `donationsCount`, and the server then skips the count query. A `page` or `limit` below 1 or not a number gets 400 with `{ "message": "Invalid page or limit parameter" }` [[CP42](../server/routes/updatesAdminRoutes.js#L54-L102)].

The Donations page in the admin app uses the other three. `donation-summary` runs one aggregation and returns `succeeded` (total, count, average and unique donors), `statusCounts`, `byCause`, `timeline`, `topItems` and `cities`. Everything in it except `statusCounts` counts succeeded donations only [[CP74](../server/services/updatesServices.js#L136)]. `donations` returns `{ donations, total, hasMore, page, limit }`, and each donation carries only the donor's name, email, city and state, its cause, items, amount, status and date [[CP75](../server/services/updatesServices.js#L42-L90)]. The export streams the same rows as CSV, with values that start like a formula made safe for spreadsheets. A bad date, `unit`, `timezone`, `cause`, `status`, `page` or `limit` gets 400 with a `message` [[CP76](../server/routes/updatesAdminRoutes.js#L104-L174)].

Each create, update, status toggle or delete of a job, kit or grocery item, and each create, update or status toggle of a blog post, adds an activity entry such as `Job created: <title>` with a `type` of `job`, `kit`, `grocery` or `blog` [[CP43](../server/services/jobServices.js#L5-L37)] [[CP44](../server/services/kitsServices.js#L4-L35)] [[CP45](../server/services/groceryItemServices.js#L4-L37)] [[CP46](../server/services/blogServices.js#L5-L31)]. MongoDB removes each entry 90 days after its `date` through a TTL index [[CP47](../server/models/RecentActivity.js#L21-L23)].

## Payments

Donations are paid through Stripe Checkout in INR. The client asks the server for a Checkout session, the server returns the URL of Stripe's hosted payment page, and Stripe reports the result to the webhook. Each donation is a `Donation` document whose `status` is `pending`, `succeeded`, `failed` or `refunded`, and every change adds an entry to its `statusHistory` [[CP48](../server/models/Donations.js#L6-L38)].

### Create a checkout session

`POST /api/payments/stripe/create-checkout-session` takes these fields [[CP49](../server/routes/paymentRoutes.js#L8-L39)]:

| Field | Type | Notes |
|---|---|---|
| `donationType` | `"amount"` or `"items"` | Required |
| `donorInfo` | object | Required. Inside it `firstName`, `email` and `phone` are required, and `lastName`, `address`, `city`, `state` and `pincode` are optional [[CP50](../server/models/DonorInfoSchema.js#L3-L12)] |
| `amount` | number, in rupees | Used for amount donations, where it must be above 0 [[CP51](../server/services/stripeService.js#L155-L156)] |
| `donatedFor` | string or `null` | `Annadaan`, `Sponsor a Child`, `Vidyadaan` or `null`, the default [[CP52](../server/models/Donations.js#L9-L12)] |
| `items` | array | Used for item donations. Each entry has `itemId`, `itemType` (`Kit` or `GroceryItem`) and `quantity` |
| `idempotencyKey` | string | Optional. The server makes a random UUID when it is missing [[CP53](../server/services/stripeService.js#L158-L163)] |

An amount donation:

```json
{
  "donationType": "amount",
  "amount": 1500,
  "donatedFor": "Annadaan",
  "idempotencyKey": "3f6c2a8e-5b1d-4c7a-9e2f-8d4b6a1c0e9f",
  "donorInfo": {
    "firstName": "Asha", "lastName": "Rao", "email": "asha.rao@example.com",
    "phone": "9000000001", "city": "Pune", "state": "Maharashtra", "pincode": "411001"
  }
}
```

An item donation sends no `amount`:

```json
{
  "donationType": "items",
  "items": [
    { "itemId": "6650a1b2c3d4e5f601234567", "itemType": "Kit", "quantity": 2 },
    { "itemId": "6650a1b2c3d4e5f601234568", "itemType": "GroceryItem", "quantity": 1 }
  ],
  "idempotencyKey": "9a1d7c3e-2b4f-4e6a-8c0d-1f3e5a7b9c2d",
  "donorInfo": { "firstName": "Asha", "email": "asha.rao@example.com", "phone": "9000000001" }
}
```

The server works out the rest itself:

| What | Amount donation | Item donation |
|---|---|---|
| Donation amount | The request's `amount` | The sum of each item's database price times its quantity, whatever `amount` the request sends [[CP54](../server/services/stripeService.js#L22-L57)] |
| Items stored | None | Each item is looked up, must exist and be active, and is stored with its database `itemName` and `price`. A `quantity` that is missing or not above 0 counts as 1 |
| Stripe line items | One line named `Donation - <donatedFor>`, or `Donation` | One line per item at its database price [[CP55](../server/services/stripeService.js#L94-L114)] |
| Cancel URL | `<CLIENT_URL>/donate-amount?paymentCancelled=true` | `<CLIENT_URL>/cart?paymentCancelled=true` [[CP56](../server/routes/paymentRoutes.js#L16-L21)] |

With a kit priced at 1200 and a grocery item at 350 in the database, the item donation above comes to 2750. Stripe gets each price in paise, so the kit line has a `unit_amount` of 120000. Both kinds share the success URL `<CLIENT_URL>/donation-success?session_id={CHECKOUT_SESSION_ID}` [[CP56](../server/routes/paymentRoutes.js#L16-L21)].

Before it calls Stripe, the server saves the donation with `status: "pending"`. It then creates a card-only Checkout session with the donor's email and the donation's id in the session `metadata`, and stores the session id on the donation [[CP57](../server/services/stripeService.js#L165-L198)]. The response holds the page to send the donor to:

```json
{ "url": "https://checkout.stripe.com/c/pay/cs_test_a1B2c3D4e5F6" }
```

`idempotencyKey` is unique across donations [[CP58](../server/models/Donations.js#L35)], and the server uses it to answer a repeated request with the same session:

1. When the request carries a key and a `pending` donation with that key already has a Checkout session, the server fetches that session from Stripe and returns its URL. It creates no new donation or session [[CP59](../server/services/stripeService.js#L14-L20)].
2. Otherwise it saves a new `pending` donation under the key.
3. When that save fails on the unique key, the server loads the donation that holds the key. If that donation is not `pending`, the request fails with `Donation attempt already finalized`. If it has a session, the server returns that session's URL, and if not, it goes on to create the session for that donation [[CP60](../server/services/stripeService.js#L59-L92)].

A request without `donationType` or `donorInfo` gets 400 with `{ "error": "donationType and donorInfo are required" }`. Any other failure gets 500 with the reason in `error`, such as `{ "error": "Invalid or inactive item in donation" }` [[CP49](../server/routes/paymentRoutes.js#L8-L39)].

### Read a session

`GET /api/payments/stripe/session/:id` takes the Checkout session id that Stripe puts in the success URL's `session_id`. The server fetches the session from Stripe and loads the donation named in its `metadata.donationId` [[CP61](../server/services/stripeService.js#L217-L226)]. It answers 404 with `{ "error": "Donation not found for this session" }` when there is none, and otherwise [[CP62](../server/routes/paymentRoutes.js#L41-L71)]:

```json
{
  "status": "succeeded",
  "donation": {
    "id": "6650a1b2c3d4e5f60123abcd", "donationType": "items", "donatedFor": null,
    "items": [
      { "itemId": "6650a1b2c3d4e5f601234567", "itemType": "Kit", "itemName": "Sample food kit", "quantity": 2, "price": 1200 },
      { "itemId": "6650a1b2c3d4e5f601234568", "itemType": "GroceryItem", "itemName": "Sample rice bag", "quantity": 1, "price": 350 }
    ],
    "amount": 2750, "currency": "INR",
    "donorInfo": { "firstName": "Asha", "email": "asha.rao@example.com", "phone": "9000000001" },
    "stripePaymentIntentId": "pi_3Example0001"
  },
  "session": { "id": "cs_test_a1B2c3D4e5F6", "payment_status": "paid" }
}
```

The top-level `status` is the donation's status in MongoDB, which the webhook sets. `session.payment_status` comes from Stripe.

### Stripe webhook

`POST /api/payments/stripe/webhook` is registered in `server.js` ahead of `express.json`, with `express.raw({ type: "application/json" })`, so the handler gets the body exactly as Stripe sent it. It needs the `stripe-signature` header and the `STRIPE_WEBHOOK_SECRET` variable [[CP63](../server/server.js#L50-L64)]. The server checks the signature with `stripe.webhooks.constructEvent` and then acts on two event types [[CP64](../server/services/stripeService.js#L201-L215)]:

| Event | Change to the donation | `statusHistory` source |
|---|---|---|
| `checkout.session.completed` | `status` becomes `succeeded` and the payment intent id is saved | `webhook:checkout.session.completed` |
| `checkout.session.expired` | `status` becomes `failed` with the reason `session_expired` | `webhook:checkout.session.expired` |

Both find the donation through `metadata.donationId` and leave a donation that is already `succeeded` or `failed` as it is [[CP65](../server/services/stripeService.js#L116-L148)]. Other event types change nothing. The webhook answers in plain text, with 200 `ok` on success, 400 `Missing Stripe webhook configuration` when the header or the secret is missing, and 400 `Webhook Error` when the signature check or the donation update fails [[CP63](../server/server.js#L50-L64)].

### Refund a donation

`POST /api/payments/stripe/refund/:id` takes the donation's `_id` and no body. It needs the `adminToken` cookie and goes through `protectAdmin` [[CP66](../server/routes/paymentRoutes.js#L73-L100)]. The server checks, in this order, that the donation exists, that its `status` is `succeeded`, that it has no earlier refund, and that it has a Stripe payment intent id. It then asks Stripe to refund the whole payment intent, sets `status` to `refunded`, adds a `statusHistory` entry with the source `admin:refund` and the reason `full_refund`, and records the refund id, the time and the admin's id in `refundHistory` [[CP67](../server/services/stripeService.js#L228-L260)].

```json
{ "message": "Donation refunded successfully", "refundId": "re_3Example0001", "status": "succeeded" }
```

`status` here is Stripe's status for the refund. A failed check gets 400 with its reason in `error`, such as `{ "error": "Only succeeded donations can be refunded" }`, and any other failure gets 500 with `{ "error": "Failed to refund donation" }` [[CP66](../server/routes/paymentRoutes.js#L73-L100)].

## Examples of public reads

This section shows the request and response for three public routes. All values are made up.

### Published blogs

`GET /api/blogs/published?page=1&limit=2`

```json
{
  "blogs": [
    {
      "_id": "6650a1b2c3d4e5f601234580", "title": "A day at the learning centre",
      "author": "Example Author", "date": "2026-04-18T09:30:00.000Z",
      "excerpt": "What a regular school day looks like for our students.",
      "image": "https://res.cloudinary.com/example/image/upload/v1/blog-1.jpg",
      "tags": ["education", "volunteering"]
    }
  ],
  "totalCount": 11
}
```

`page` defaults to 1 and `limit` to 6 [[CP68](../server/routes/blogRoutes.js#L48-L67)]. Posts come newest first, and paging starts after the three newest published posts, the same three `GET /api/blogs/recent` returns at its default limit. The server skips `3 + (page - 1) * limit` posts, so with 11 published posts, page 1 at a limit of 2 returns the fourth and fifth newest. `totalCount` counts every published post [[CP69](../server/services/blogServices.js#L59-L71)] [[CP70](../server/services/blogServices.js#L50-L57)]. The list leaves out `content`, which `GET /api/blogs/:id` returns.

### Active jobs

`GET /api/jobs/active?skip=0&limit=2`

```json
{
  "jobs": [
    {
      "_id": "6650a1b2c3d4e5f601234570", "title": "Volunteer maths teacher",
      "description": "Teach maths to students in grades 6 to 8 on weekends.",
      "skills": ["Teaching", "Mathematics"],
      "location": "Remote", "type": "Part-time",
      "requirements": "Two weekend mornings a month."
    }
  ]
}
```

`skip` defaults to 0 and `limit` to 10 [[CP8](../server/routes/jobRoutes.js#L7-L17)]. Only jobs with `status: "active"` come back, newest first, with the six fields above and `_id`. The response has no total count [[CP71](../server/services/jobServices.js#L82-L89)].

### Submit a job application

`POST /api/applications/apply`

```json
{
  "jobId": "6650a1b2c3d4e5f601234570",
  "fullname": "Ravi Kumar",
  "email": "ravi.kumar@example.com",
  "profileUrl": "https://example.com/ravi-kumar",
  "coverLetter": "I have taught maths to middle school students for three years."
}
```

```json
{ "message": "Application submitted" }
```

The server answers 201 on success and 400 with `{ "error": "Failed to submit application" }` when the save fails [[CP72](../server/routes/applicationRoutes.js#L6-L13)]. `jobId`, `fullname` and `email` are required. `status` defaults to `pending` and `appliedDate` to the time of the request [[CP40](../server/models/Application.js#L3-L21)]. Each application adds 1 to the job's `noOfApplications` [[CP73](../server/services/applicationServices.js#L56-L60)].
