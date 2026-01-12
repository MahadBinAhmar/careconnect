# CareConnect: Step-by-Step Testing Guide

Follow this story-like flow to test the entire system from start to finish.

**Prerequisite**: Ensure server is running (`node index.js`) and MongoDB is connected.

---

## **Step 1: Setup - Create Users**

First, we need actors in our system: an Admin, a Doctor, and a Patient.

### 1. Register Admin
**Method**: `POST`
**URL**: `http://localhost:3000/auth/register`
**Body**:
```json
{
    "username": "super_admin",
    "email": "admin@hospital.com",
    "password": "adminpass",
    "role": "admin"
}
```

### 2. Register Doctor (Dr. House)
**Method**: `POST`
**URL**: `http://localhost:3000/auth/register`
**Body**:
```json
{
    "username": "dr_house",
    "email": "house@hospital.com",
    "password": "housepass",
    "role": "doctor"
}
```

### 3. Register Patient (John Doe)
**Method**: `POST`
**URL**: `http://localhost:3000/auth/register`
**Body**:
```json
{
    "username": "john_doe",
    "email": "john@gmail.com",
    "password": "johnpass",
    "role": "patient"
}
```

---

## **Step 2: Doctor Setup**

Dr. House needs to login and set up his profile so patients can find him.

### 4. Login as Doctor
**Method**: `POST`
**URL**: `http://localhost:3000/auth/login`
**Body**:
```json
{
    "username": "dr_house",
    "password": "housepass"
}
```
**Response**: Copy the `token`. Let's call this **[DOCTOR_TOKEN]**.

### 5. Create/Update Doctor Profile
**Method**: `PUT`
**URL**: `http://localhost:3000/doctors/profile`
**Header**: `Authorization`: `Bearer [DOCTOR_TOKEN]`
**Body**:
```json
{
    "specialization": "Diagnostician",
    "experience": 15,
    "fees": 5000,
    "hospital": "Princeton Plainsboro",
    "availability": "Mon-Fri 9am-5pm"
}
```

---

## **Step 3: Patient Booking Flow**

Now John Doe searches for a doctor and books an appointment.

### 6. Login as Patient
**Method**: `POST`
**URL**: `http://localhost:3000/auth/login`
**Body**:
```json
{
    "username": "john_doe",
    "password": "johnpass"
}
```
**Response**: Copy the `token`. Let's call this **[PATIENT_TOKEN]**.

### 7. Search for Doctor
**Method**: `GET`
**URL**: `http://localhost:3000/doctors/search?spec=Diagnostician`
**Response**: Copy the Doctor's `_id` (this is the Doctor Profile ID, not the User ID). Let's call this **[DOCTOR_ID]**.

### 8. Book Appointment
**Method**: `POST`
**URL**: `http://localhost:3000/appointments/book`
**Header**: `Authorization`: `Bearer [PATIENT_TOKEN]`
**Body**:
```json
{
    "doctorId": "[DOCTOR_ID]",
    "date": "2026-10-25T14:00:00.000Z"
}
```
*(Make sure the date is in the future!)*
**Response**: Note the appointment `_id`. Let's call this **[APPOINTMENT_ID]**.

### 9. Check 'My Appointments'
**Method**: `GET`
**URL**: `http://localhost:3000/appointments/my`
**Header**: `Authorization`: `Bearer [PATIENT_TOKEN]`
**Result**: Should show the pending appointment.

---

## **Step 4: Doctor Action**

Dr. House checks his schedule and approves the appointment.

### 10. Approve Appointment
**Method**: `PUT`
**URL**: `http://localhost:3000/appointments/status/[APPOINTMENT_ID]`
**Header**: `Authorization`: `Bearer [DOCTOR_TOKEN]`
**Body**:
```json
{
    "status": "approved"
}
```

### 11. View Today's Schedule
**Method**: `GET`
**URL**: `http://localhost:3000/appointments/today`
**Header**: `Authorization`: `Bearer [DOCTOR_TOKEN]`

---

## **Step 5: Completion & Feedback**

Imagine the appointment is done. The doctor marks it as complete, then the patient gives feedback.

### 12. Complete Appointment (Doctor)
**Method**: `PUT`
**URL**: `http://localhost:3000/appointments/status/[APPOINTMENT_ID]`
**Header**: `Authorization`: `Bearer [DOCTOR_TOKEN]`
**Body**:
```json
{
    "status": "completed"
}
```

### 13. Give Feedback (Patient)
**Method**: `POST`
**URL**: `http://localhost:3000/feedback/[DOCTOR_ID]`
**Header**: `Authorization`: `Bearer [PATIENT_TOKEN]`
**Body**:
```json
{
    "rating": 5,
    "comment": "He was rude but he saved my life!"
}
```

### 14. View Feedback (Public)
**Method**: `GET`
**URL**: `http://localhost:3000/feedback/[DOCTOR_ID]`

---

## **Step 6: Admin Power**

The Admin decides to remove a troublesome user.

### 15. Login as Admin
**Method**: `POST`
**URL**: `http://localhost:3000/auth/login`
**Body**:
```json
{
    "username": "super_admin",
    "password": "adminpass"
}
```
**Response**: Copy `token` -> **[ADMIN_TOKEN]**.

### 16. View All Users
**Method**: `GET`
**URL**: `http://localhost:3000/admin/all-users`
**Header**: `Authorization`: `Bearer [ADMIN_TOKEN]`
**Response**: Copy the `_id` of the user you want to delete (e.g., "john_doe").

### 17. Delete User (Cascade)
**Method**: `DELETE`
**URL**: `http://localhost:3000/admin/user/[USER_ID]`
**Header**: `Authorization`: `Bearer [ADMIN_TOKEN]`
**Result**: User deleted, and their appointments are also cleaned up.
