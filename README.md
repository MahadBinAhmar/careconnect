# CareConnect: A RESTful Healthcare Appointment Management System

**Student Name:** Mahad Ali  
**Roll No:** L1F23BSSE0374  
**Section:** SEE3

---

## Project Overview

**CareConnect** is a backend API built with **Node.js**, **Express.js**, and **MongoDB**.  
It facilitates a healthcare appointment management system where patients can search for doctors, book appointments, and provide feedback. Doctors can manage their profiles and appointment schedules, while admins oversee the entire user base.

**Features include:**

- **Authentication:** Secure user registration and login using JWT and Passport.js.
- **Role-Based Access:** Distinct roles for Patients, Doctors, and Admins.
- **Doctor Management:** Create/Update profiles, search by specialization.
- **Appointment System:** Book appointments, view schedules, update status (Approve/Complete), and cancellation logic.
- **Feedback Loop:** Patients can rate and review doctors after completed appointments.
- **Admin Controls:** View all users and cascade delete users (removing all associated data).

**Database Name:** `careconnect`

---

## Technologies Used

| Technology | Purpose                              |
| ---------- | ------------------------------------ |
| Node.js    | Runtime environment                  |
| Express.js | API routing and server framework     |
| MongoDB    | Database for storing users & data    |
| Mongoose   | ORM to interact with MongoDB         |
| Passport.js| Authentication middleware            |
| JWT        | JSON Web Tokens for stateless auth   |
| Bcrypt.js  | Password hashing for security        |

---

## Project Structure

CareConnect/
│
├── index.js          # Root entry point
├── package.json      # Project dependencies and scripts
├── README.md         # Project documentation
├── server/           # Server configuration
│   ├── index.js      # Express app setup
│   ├── db.js         # MongoDB connection
│   └── passport.js   # Auth strategy config
├── models/           # Mongoose Schemas
│   ├── User.js
│   ├── Doctor.js
│   ├── Appointment.js
│   └── Feedback.js
└── routes/           # API Route Handlers
    ├── authRoutes.js
    ├── doctorRoutes.js
    ├── appointmentRoutes.js
    ├── adminRoutes.js
    └── feedbackRoutes.js

---

## How to Run the Project

1. **Clone the repository** or extract the project folder.

2. **Install dependencies:**

```bash
npm init
npm install express
npm install mongoose
npm install passport
npm install passport-local
npm install bcryptjs
npm install jsonwebtoken
npm install body-parser
```

3. **Run the server:**

```bash
node index.js
```
*Alternatively, you can use `npm start`*

4. **Server Status:**
The server will start at: `http://localhost:3000`

---

## API Endpoints

### Authentication
| Method | Endpoint          | Description                              |
|--------|-------------------|------------------------------------------|
| POST   | `/auth/register`  | Register a new user (patient/doctor/admin)|
| POST   | `/auth/login`     | Login and receive JWT token              |

### Doctors
| Method | Endpoint               | Description                              |
|--------|------------------------|------------------------------------------|
| GET    | `/doctors`             | Fetch all doctors                        |
| GET    | `/doctors/search`      | Search doctors (e.g., `?spec=Cardiology`)|
| GET    | `/doctors/:id`         | Get specific doctor profile              |
| PUT    | `/doctors/profile`     | Create/Update doctor profile (Doctor only)|

### Appointments
| Method | Endpoint                     | Description                              |
|--------|------------------------------|------------------------------------------|
| POST   | `/appointments/book`         | Book a new appointment (Patient only)    |
| GET    | `/appointments/my`           | Fetch logged-in user's appointments      |
| GET    | `/appointments/today`        | Fetch appointments for today             |
| PUT    | `/appointments/status/:id`   | Update status (Doctor only)              |
| DELETE | `/appointments/:id`          | Cancel appointment (Patient only)        |

### Feedback
| Method | Endpoint               | Description                              |
|--------|------------------------|------------------------------------------|
| POST   | `/feedback/:doctorId`  | Submit review (Patient only, after completion)|
| GET    | `/feedback/:doctorId`  | View reviews for a specific doctor       |

### Admin
| Method | Endpoint               | Description                              |
|--------|------------------------|------------------------------------------|
| GET    | `/admin/all-users`     | List all registered users                |
| DELETE | `/admin/user/:id`      | Delete user & cascade delete related data|

---

## Example Requests

**1. Register a Patient:**
`POST http://localhost:3000/auth/register`
```json
{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "patient"
}
```

**2. Book an Appointment:**
`POST http://localhost:3000/appointments/book`
*(Requires Header: `Authorization: Bearer <token>`)*
```json
{
    "doctorId": "64f1b2c3d4e5f6a7b8c9d0e1", 
    "date": "2026-10-25T14:30:00.000Z"
}
```

**3. Update Doctor Profile:**
`PUT http://localhost:3000/doctors/profile`
*(Requires Header: `Authorization: Bearer <token>`)*
```json
{
    "specialization": "Cardiology",
    "experience": 10,
    "fees": 2000,
    "hospital": "City Hospital",
    "availability": "Mon-Fri 10am-4pm"
}
```

---

## Error Handling & Status Codes

- **200 OK:** Successful request.
- **201 Created:** Successful resource creation.
- **400 Bad Request:** Logic error (e.g., cancelling a completed appointment).
- **401 Unauthorized:** Invalid login credentials.
- **403 Forbidden:** Access denied (e.g., Patient trying to access Admin route).
- **404 Not Found:** Resource or endpoint not found.
- **500 Internal Server Error:** Server-side issues.

---

**Developed By:**

Mahad Ali  
BS Software Engineering - SEE3  
Roll No: L1F23BSSE0374
