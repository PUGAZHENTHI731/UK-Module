# Gym Membership Form System

A simple full-stack gym membership registration system with admin panel.

## Features

- Public membership registration form with validation
- Profile photo upload
- Admin login and authentication
- Admin panel to view all registered members
- Search and filter functionality
- Responsive design

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Authentication**: Session-based

## Setup Instructions

### 1. Database Setup

1. Make sure MySQL is installed and running
2. Create the database by running the schema file:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

### 2. Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (copy from `.env.example` if it exists):
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=gym_membership
   PORT=5000
   SESSION_SECRET=your-secret-key-change-this
   FRONTEND_URL=http://localhost:5173
   ```

4. Seed the admin user:
   ```bash
   npm run seed-admin
   ```
   Default credentials: `admin` / `admin123`

5. Start the server:
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:5173`

## Usage

1. **Registration**: Visit `http://localhost:5173` to access the membership form
2. **Admin Login**: Visit `http://localhost:5173/admin/login` (use admin/admin123)
3. **Admin Panel**: After logging in, view all registered members

## Project Structure

```
gym-membership/
├── backend/
│   ├── server.js          (Main server with all routes)
│   ├── database.js        (MySQL connection)
│   ├── seed-admin.js      (Admin user seeder)
│   ├── uploads/profiles/  (Uploaded photos)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.js         (Routing)
│   │   ├── MembershipForm.js
│   │   ├── AdminLogin.js
│   │   ├── AdminPanel.js
│   │   └── styles.css
│   └── package.json
└── database/
    └── schema.sql
```

## Notes

- Member ID is auto-generated in format: GYM-YYYYMMDD-XXXXX
- Profile photos are stored in `backend/uploads/profiles/`
- All validation is performed on both client and server side
- Change the default admin password in production!

