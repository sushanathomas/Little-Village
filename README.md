# Little Village 🧸

**Little essentials. Big beginnings.**

Little Village is a full-stack, community-driven marketplace that connects new and expecting parents and caregivers with free newborn and infant essentials, making the transition into parenthood more accessible and affordable.

## Live Application

[Visit Little Village](https://little-village.onrender.com/)

## About the Project

Little Village was created to reduce the financial barriers associated with preparing for and raising a child.

The platform connects families with community members who want to donate essential items such as baby clothing, strollers, diapers, feeding supplies, books, toys, and other necessities.

By encouraging community support and the reuse of essential items, Little Village aims to make the journey into parenthood more accessible while creating a welcoming space for families and caregivers.

## Technologies

### Frontend
- HTML5
- CSS3
- JavaScript
- EJS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Authentication and Image Management
- Passport.js
- bcrypt
- Express Session
- Connect Mongo
- Cloudinary
- Multer

### Development and Deployment
- Git & GitHub
- MongoDB Atlas
- Render

## Implemented Features

### Community Marketplace
- Browse available donations without creating an account.
- Search for items using multiple keywords.
- Filter donations by category and condition.
- View individual donation details.
- Browse donation images and availability information.

### User Authentication
- User registration, login, and logout.
- Password hashing with bcrypt.
- Session-based authentication.
- Protected routes and user authorization.
- Registration and login validation.
- Authentication feedback through flash messages.
- Responsive login and signup pages.
- Password visibility controls.

### Donation Management
- Create, read, update, and delete donations (CRUD).
- Upload donation images using Cloudinary and Multer.
- Edit and delete personally owned donations.
- Mark donations as claimed.
- Remove claimed donations from the available marketplace.

### User Dashboard and Profiles
- Personalized user dashboard.
- View personal donation listings.
- Track available and claimed donations.
- Update profile information and biography.
- Upload, replace, and remove profile pictures.

### Community Interaction
- View and participate in donation comment sections.
- Display commenter names and profile pictures.
- Allow authenticated users to delete their own comments.

## Application Architecture

Little Village follows the Model-View-Controller (MVC) architecture to separate application data, business logic, and presentation.

- **Models:** Define MongoDB schemas for users, donations, and comments.
- **Views:** Use EJS templates to dynamically render application pages.
- **Controllers:** Handle application logic, database operations, and HTTP requests.
- **Routes:** Define application endpoints and connect requests to controllers.
- **Middleware:** Handle authentication, authorization, image uploads, and errors.
- **Public:** Contains CSS, client-side JavaScript, and image assets.
- **Config:** Contains database and authentication configuration.

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Cloudinary account

### Installation

Clone the repository:

```bash
git clone https://github.com/sushanathomas/Little-Village.git
```

Navigate into the project directory:

```bash
cd Little-Village
```

Install dependencies:

```bash
npm ci
```

### Environment Variables

Create a `.env` file inside the `config` directory and configure the following environment variables:

```env
PORT=8500
DB_STRING=your_mongodb_connection_string
SESSION_SECRET=your_session_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Environment variables should never be committed to GitHub.

### Running the Application

Start the application:

```bash
npm start
```

For development with automatic server restarts:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:8500
```

## Features in Development

- Homepage and navigation redesign.
- Marketplace interface improvements.
- Donation form redesign.
- Donation details and comment section styling.
- Application-wide responsive design.
- Accessibility improvements.
- Additional regression testing and security improvements.

## Future Features

- Item request and reservation system.
- Smart matching by age and category.
- Private communication between donors and recipients.
- Multiple images per donation.
- JSON REST API endpoints.
- Community impact dashboard.
- Nonprofit organization support.
- Multilingual accessibility.

## Project Status

Little Village is currently in active development as a full-stack Demo Day project for Resilient Coders.

## Author

**Sushana Thomas**

Software Engineer | Resilient Coders

[GitHub](https://github.com/sushanathomas)

---

Built with community, kindness, and the belief that every family deserves a village.