# Little Village 🧸

Little Village is a community donation marketplace that helps new and expecting parents and caregivers find free newborn and infant essentials. It connects families with neighbors who have items to give and helps keep gently used essentials in circulation.

## Live Demo

[Visit Little Village on Render](https://little-village.onrender.com/)

## What you can do

- Browse available donations and filter by category, condition, or age range.
- Create an account to post donations, upload photos, and manage listings from your dashboard.
- Open a donation to read its details, leave a comment, or request the item.
- Review requests for your donations and share pickup instructions after accepting a request.
- Edit your profile and upload a profile photo.

The donation form includes guidelines on which items the community accepts.

## Tech stack

- **Frontend** — EJS templates, HTML, CSS, and JavaScript
- **Backend** — Node.js and Express
- **Database** — MongoDB and Mongoose
- **Authentication** — Passport.js and Express sessions
- **Image uploads** — Multer and Cloudinary

## Run locally

You’ll need Node.js, npm, a MongoDB database, and a Cloudinary account if you want to test image uploads.

1. Clone the project and install its dependencies.

   ```bash
   git clone --branch frontend-final https://github.com/sushanathomas/Little-Village.git
   cd Little-Village
   npm ci
   ```

2. Create `config/.env` with your own values. Use a long, random value for `SESSION_SECRET`. Keep this file private.

   ```dotenv
   DB_STRING=your_mongodb_connection_string
   SESSION_SECRET=your_random_session_secret
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

3. Start the app.

   ```bash
   npm run dev
   ```

4. Open [http://localhost:8500](http://localhost:8500).

## Donation API

Little Village exposes its own read-only JSON endpoints for donation data.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/donations` | List donations |
| GET | `/api/donations/:id` | Get a donation by ID |

## Author

Sushana Thomas