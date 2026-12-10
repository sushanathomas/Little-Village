# Little Village 🧸

<img src="public/imgs/little-village-logo.png" alt="Little Village teddy bear logo" width="300">

Little Village is a community donation marketplace where families can find free baby essentials and neighbors can pass along items their children have outgrown.

I built this full-stack app for Resilient Coders Demo Day.

The hosted demo is available when the Render service is running. This README describes the `frontend-final` branch.

## Live Link
https://little-village.onrender.com

## Why I built Little Village

I grew up in Jamaica. We didn’t have much, but if you cooked, you fed somebody else’s children too. If a parent needed someone to watch their kids, a neighbor would help. People shared food, household items, and whatever else they could. No child was ever really alone.

As I got older, I saw friends and family struggle through the first few years of their children’s lives. Baby essentials were expensive, and there often weren’t enough people around to lend a hand. I built Little Village to make it easier to pass along things like a bag of baby clothes to another family. It helps families stretch their budget and keeps good things in use longer.

## What you can do

| Feature | How it works |
| --- | --- |
| **Browse donations** | See available items, newest first, without creating an account. |
| **Sign up or log in** | Use the account forms on Home and go straight to Browse after signing in. |
| **Post a donation** | Add item details and an optional photo. The donation form includes guidelines on what can be donated. |
| **Request an item** | Open a listing and send a request to the donor. Signed-in members can also leave comments. |
| **Save for later** | Tap the heart on an item to save it. Open **Profile → Saved for Later** to revisit it and see its current status. |
| **Manage donations and requests** | Use Profile to manage listings, respond to requests, and share pickup instructions after accepting a request. |
| **Edit your profile** | Update your profile information and add a profile photo. |

## Tech stack

- **Frontend** — EJS, HTML, CSS, and JavaScript
- **Backend** — Node.js and Express
- **Database** — MongoDB and Mongoose
- **Authentication** — Passport.js and Express sessions
- **Image uploads** — Multer and Cloudinary

## How the app works

Little Village uses a routes, controllers, models, and views structure. For example, when a visitor opens `/browse`, an Express route calls the donations controller. The controller uses the `Donation` model to fetch available items from MongoDB, sorts them newest first, and passes the results to `browse.ejs` to display the cards.

When a donor attaches a photo, Multer receives the upload, and Cloudinary stores the image. The donation record stores the photo URL, which Browse and the item detail page use to display the image.

When a member taps the heart, the profile controller adds or removes the donation ID in that member’s `savedDonations` list. Profile uses those IDs to look up the listings and display their current status.

routes/main.js handles pages like Home, Browse, and Profile. routes/donations.js groups individual donation actions, including editing, commenting, requesting, and saving favorites. routes/api.js handles the read-only JSON endpoints.

```text
server.js     Express app setup
routes/       Page, form, and API routes
controllers/  Account, donation, comment, and request logic
models/       Mongoose schemas
middleware/   Authentication, uploads, CSRF, and rate limiting
config/       Database and Passport setup
views/        EJS pages and shared templates
public/       Stylesheets, browser JavaScript, and images
```

## Run locally

You’ll need Node.js 20.19 or later, npm, a MongoDB database, and Cloudinary credentials to test photo uploads.

1. Clone the project and install dependencies.

   ```bash
   git clone --branch frontend-final https://github.com/sushanathomas/Little-Village.git
   cd Little-Village
   npm ci
   ```

2. Create a file named `config/.env` with your own values. Use a long, random session secret and keep this file out of Git.

   ```dotenv
   DB_STRING=your_mongodb_connection_string
   SESSION_SECRET=your_random_session_secret
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

3. Start the development server.

   ```bash
   npm run dev
   ```

4. Open [http://localhost:8500](http://localhost:8500).

## Donation API

The app exposes two read-only JSON endpoints for available donations.

| Method | Endpoint | Returns |
| --- | --- | --- |
| `GET` | `/api/donations` | Up to 100 available donations, newest first |
| `GET` | `/api/donations/:id` | One available donation by its MongoDB ID |

## Try the marketplace flow

1. Create an account on Home and sign in.
2. Post a test donation with a photo. Check that the photo appears on Browse and on the item detail page.
3. Use a second account to save the item with the heart button. Open **Profile → Saved for Later** and confirm the item appears.
4. Open the item from the saved list and request it.
5. Return to the donor account, accept the request in **Profile → Incoming Requests**, and add pickup instructions.
6. Sign in as the requester to check the pickup instructions and the saved item’s **Reserved** status.

## Design credits

The homepage sign-in and sign-up card was inspired by
[Neo Brutalism Login Page Using HTML and CSS](https://codepen.io/islamlbnh/pen/qEONOvB)
by [@islamlbnh](https://codepen.io/islamlbnh), featured in the
[FreeFrontend CSS Login Forms collection](https://freefrontend.com/css-login-forms/).
I adapted the outlined fields and offset shadow to fit Little Village’s
yellow-and-chocolate palette.

## Author

**Sushana Thomas** · [GitHub](https://github.com/sushanathomas)
