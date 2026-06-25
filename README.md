# PawHaven – Pet Shop & Veterinary Appointment Booking System

**By: Olabiyi Malik Olalekan | 210591093 | CSC 392**

---

## Technologies Used

The same technologies used in the CSC 392 Subscription System project:

| Technology   | Role in this project |
|--------------|----------------------|
| **PHP**      | Backend scripting — handles POST/PUT/GET requests from JavaScript |
| **MySQL**    | Stores appointments and orders in relational tables |
| **HTML**     | Structure of all web pages |
| **CSS**      | Styling and responsive layout |
| **JavaScript** | Dynamic UI, event handling, Fetch API calls to PHP |
| **XAMPP**    | Runs PHP and provides MySQL service locally |
| **phpMyAdmin** | Used to run SQL commands and manage the database |

---

## Project Setup

### 1. Install & Start XAMPP
Download XAMPP from https://www.apachefriends.org/download.html and start **Apache** and **MySQL** modules.

### 2. Place Project Files
Copy the entire `pet-shop-vet-system/` folder into:
```
C:/xampp/htdocs/pet-shop-vet-system/
```

### 3. Set Up the Database (phpMyAdmin)
1. Open your browser and go to `http://localhost/phpmyadmin`
2. Click **SQL** tab
3. Paste the contents of **setup.sql** and click **Go**

This will:
- Create the `pawhaven` database
- Create the `appointments` table
- Create the `orders` table
- Insert 3 sample appointments for testing

### 4. Run the Project
Open your browser and visit:
```
http://localhost/pet-shop-vet-system/index.html
```

---

## Features

### 🛒 Pet Shop
- Browse 16 products across 4 categories (Food, Toys, Accessories, Grooming)
- Filter products by category
- Add items to cart, adjust quantities, remove items
- Cart bar shows live count and total
- Checkout with order summary

### 🏥 Veterinary Appointment Booking
- Book appointments with full form validation
- Choose from 3 certified veterinarians
- Select service type: Check-up, Vaccination, Surgery, Grooming, Dental, Emergency
- Pick date and time slot
- Prevents booking past dates
- `book-appointment.php` stores data using `INSERT INTO` SQL command

### 📋 My Appointments
- Search appointments by email address
- View appointment status (pending / confirmed / cancelled)
- Cancel appointments (sends PUT request to `cancel-appointment.php`)

---

## File Structure

```
pet-shop-vet-system/
├── index.html               ← Main HTML page
├── style.css                ← All styles (CSS)
├── app.js                   ← JavaScript (events, Fetch API calls)
├── book-appointment.php     ← POST handler — books appointment in MySQL
├── get-appointments.php     ← GET handler — fetches appointments by email
├── cancel-appointment.php   ← PUT handler — cancels an appointment
├── setup.sql                ← SQL commands to create DB & tables
└── README.md                ← This file
```

---

## Database Schema

```sql
appointments (
    id, reference, owner_name, phone, email,
    pet_name, pet_type, service_type,
    appt_date, appt_time, notes, status, created_at
)

orders (
    id, order_ref, customer_name, email,
    items_json, total_amount, status, created_at
)
```

---

## Demo Mode
If XAMPP is not running, the frontend still works in **demo mode**:
- Appointments are stored in `localStorage`
- The shop cart functions fully in-memory
- All UI interactions work without a live server

---

*PawHaven — Built with the same PHP + MySQL + HTML + CSS + JavaScript + XAMPP stack as the CSC 392 Subscription System project.*
