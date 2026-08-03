# College Grievance and Facility Management System (CGMS)

A professional, production-quality Final Year MCA Project built using the MERN Stack. The application manages student grievances, anonymous reporting, duplicate complaint detection, status change timelines, and automatic Principal escalation.

---

## 🛠️ Technology Stack

- **Frontend**: React.js (Vite), Tailwind CSS, Framer Motion, Recharts, React Icons, React Hot Toast, Axios, React Router DOM.
- **Backend**: Node.js, Express.js, JWT Authentication, Bcrypt.js, Node-cron, Nodemailer, Helmet, Express-rate-limit.
- **Database**: MongoDB Atlas & Mongoose ODM.

---

## 📁 Folder Structure

```
college-grievance-management-system/
│
├── client/                     # Vite + React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable layouts and components
│   │   │   └── common/         # Navbar, Footer, Splash, ProtectedRoute
│   │   ├── layouts/            # DashboardLayout (role-based)
│   │   ├── pages/              # Views (Home, Login, Profile)
│   │   │   ├── student/        # Student views (Dashboard, Submit, My complaints)
│   │   │   ├── admin/          # Admin views (Dashboard, Backlog, Notice editor)
│   │   │   └── principal/      # Principal views (Dashboard, Backlog, Admins editor)
│   │   ├── services/           # Axios API Client (api.js)
│   │   ├── context/            # AuthContext (JWT session provider)
│   │   ├── App.jsx             # React Routes
│   │   └── main.jsx            # Entry point
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Express Backend (MVC Architecture)
│   ├── config/                 # Database configuration
│   ├── controllers/            # Request handlers
│   ├── middleware/             # Role authentication, error-handlers
│   ├── models/                 # Mongoose collection schemas
│   ├── routes/                 # API endpoints
│   ├── services/               # Similarity and Mail engines
│   ├── cron/                   # Node-cron automated escalation scanner
│   ├── validators/             # Request validations (express-validator)
│   ├── scripts/                # Database seeders
│   ├── app.js                  # App configurations
│   ├── server.js               # Entry point
│   └── package.json
│
├── .env.example                # Production env template
├── .gitignore                  # Git exclusions list
└── README.md                   # Project Documentation
```

---

## ⚙️ Environment Variables (`.env`)

Create a `.env` file in the root directory (or in the `server` directory) containing:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/college-grievance
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
ESCALATION_DAYS=7
CLIENT_URL=http://localhost:5173
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_gmail_app_password
```

---

## 🔒 Security Implementations

1. **Helmet & CORS**: Secures HTTP response headers and manages cross-origin resource sharing restrictions.
2. **Rate Limiting**: Throttles brute force requests at 200 requests per 15 minutes window.
3. **MongoDB Injection & XSS Protection**: Inputs are sanitized and escaped using `express-validator` to block malicious script injections.
4. **Bcrypt Hashing**: User passwords are encrypted before storage.
5. **Decrypted Profile Isolation**: Student profiles are only visible to the Principal. Admins review complaint queues with student details fully projected out.

---

## 🔑 Test Credentials

Use the database seeding script to quickly populate mock accounts:

- **Principal User**: `principal@bvc.in` / `Mahesh@45`
- **Admin User**: `admin@bvc.in` / `Mahesh@45`
- **Student Roll Numbers** (Pre-approved in master student database):
  - `22A91A0501` (Name: Mahesh Kumar, Dept: Computer Science, Year: 4)
  - `22A91A0502` (Name: Anjali Devi, Dept: Computer Science, Year: 4)
  - `22A91A0503` (Name: Suresh Babu, Dept: Computer Science, Year: 4)
  - `22A91A0504` (Name: Ramya Sree, Dept: Computer Science, Year: 4)
  - `22A91A0505` (Name: Dinesh Raju, Dept: Computer Science, Year: 4)
  - **Student Passwords**: Set during registration on the Login page (must be `@student.bvc.in` domain and email prefix must match the roll number, e.g. `22A91A0501@student.bvc.in`).

---

## 🚀 Local Installation & Execution

### 1. Database Seeding
Connect your Mongo database in `.env` and execute:
```bash
cd server
npm install
npm run seed
```

### 2. Launch Backend
```bash
npm start
```

### 3. Launch Frontend
Open a new terminal:
```bash
cd client
npm install
npm run dev
```

---

## 📧 Gmail App Password Setup

If you are using a Gmail account to dispatch automated status emails:
1. Navigate to your **Google Account Settings** -> **Security**.
2. Enable **2-Step Verification**.
3. Under 2-Step Verification, select **App passwords** (at the bottom).
4. Enter `CGMS Portal` in name, click **Create**, and copy the generated 16-character passcode.
5. Paste this code into `EMAIL_PASS` in your `.env`.

---

## ☁️ Deployment Guidelines

### Frontend: Vercel
1. Install Vercel CLI or link your repository to GitHub.
2. Create a project on Vercel pointing to the `client/` subdirectory.
3. Configure the build override command: `npm run build`.
4. Set Environment Variables: `VITE_API_URL=https://your-backend-render-url.onrender.com/api`.

### Backend: Render
1. Create a **Web Service** on Render linked to your repository.
2. Set the root directory to `server`.
3. Set the build command: `npm install`.
4. Set the start command: `npm start`.
5. Configure the environment variables (`MONGODB_URI`, `JWT_SECRET`, etc.).
