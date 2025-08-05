
Digital Medical Record Management System
A secure, full-stack MERN application designed to digitize and streamline patient record management for medical clinics. This system replaces traditional paper-based methods with a fast, reliable, and secure web-based platform.

The Problem
Traditional paper-based medical records are inefficient, prone to errors, and lack security. They are difficult to retrieve in emergencies, hard to read, and vulnerable to physical damage. This project aims to solve these problems by providing a centralized digital solution.

Key Features
Secure Doctor Authentication: Separate Sign Up and Login portals for doctors with password hashing (bcrypt) and JWT-based session management.

Strict Data Privacy: A robust authorization system ensures that doctors can only view and manage the patients they have created. Data is strictly segregated between different doctor accounts.

Complete Patient Management:

Add: Easily create new patient profiles with personal and medical details.

View: A clean dashboard lists all of a doctor's patients, with a real-time search function.

Update: Select any patient to view their complete history and add new visit notes.

Detailed Visit History: Log every patient visit with details like symptoms, diagnosis, and prescriptions, displayed in reverse chronological order.

Forgot Password: A user-friendly interface for password recovery.

Responsive Design: The user interface is built with Tailwind CSS and is fully responsive for use on desktops, tablets, and mobile devices.

🛠️ Technology Stack
This project is a full-stack application built using the MERN stack.

Frontend:

React.js (v18+)

Vite: For a fast and modern development environment.

Tailwind CSS: For professional, utility-first styling.

Backend:

Node.js: JavaScript runtime environment.

Express.js: Web application framework for creating the API.

Database:

MongoDB: NoSQL database for storing user and patient data.

Authentication & Authorization:

JSON Web Tokens (JWT): For securing API endpoints.

bcrypt.js: For hashing user passwords before storing them in the database.

⚙️ Setup and Installation
To run this project locally, you will need to have Node.js and MongoDB installed on your machine.

1. Clone the Repository
Bash

git clone https://github.com/rajeev-nte/medical-system.git
cd medical-system
2. Backend Setup
Bash

# Navigate to the backend folder
cd backend

# Install dependencies
npm install

# Start the backend server (runs on http://localhost:5000)
node backend_server.js
3. Frontend Setup
Bash

# Open a new terminal and navigate to the frontend folder
cd frontend

# Install dependencies
npm install

# Start the frontend development server (runs on http://localhost:5173 or similar)
npm run dev
