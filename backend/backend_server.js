// Filename: server.js
// VERSION 2: Added authorization to ensure doctors can only see their own patients.

// --- 1. Import necessary packages ---
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt =require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

// --- 2. Initialize Express App ---
const app = express();
const PORT = process.env.PORT || 5000;

// --- 3. Middleware ---
app.use(cors());
app.use(express.json());

// --- 4. MongoDB Connection ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medicalRecordDB';
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('Successfully connected to local MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// --- 5. Define Database Schemas ---

// Schema for Doctors (Users)
const UserSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});
const User = mongoose.model('User', UserSchema);

// Schema for Patients
const PatientSchema = new mongoose.Schema({
    // Link to the doctor who created this patient record
    createdByDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fullName: { type: String, required: true },
    dob: { type: String, required: true },
    gender: { type: String, required: true },
    phone: String,
    email: String,
    address: String,
    initialMedicalHistory: String,
    allergies: [String],
    visits: [{
        date: String,
        symptoms: String,
        diagnosis: String,
        prescription: String,
        notes: String,
        doctorId: String, // Doctor's email or name
    }],
    createdAt: { type: Date, default: Date.now },
});
const Patient = mongoose.model('Patient', PatientSchema);


// --- 6. Authentication Middleware ---
// This function will verify the token and protect our routes
const auth = (req, res, next) => {
    // Get token from header
    const authHeader = req.header('Authorization');
    if (!authHeader) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }
    
    // The header format is "Bearer <token>"
    const token = authHeader.split(' ')[1];

    // Check if no token
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // Verify token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
        req.user = decoded.user; // Add user from payload to the request object
        next(); // Move to the next piece of middleware/route handler
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};


// --- 7. API Routes ---

// -- Authentication Routes (Public) --

app.post('/api/auth/register', async (req, res) => {
    try {
        const { fullName, email, password } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'Doctor with this email already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        user = new User({ fullName, email, password: hashedPassword });
        await user.save();
        
        const payload = { user: { id: user.id, email: user.email } };
        jwt.sign(payload, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.status(201).json({ token });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        const payload = { user: { id: user.id, email: user.email } };
        jwt.sign(payload, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// -- Patient Data Routes (Protected by 'auth' middleware) --

// Get all patients FOR THE LOGGED-IN DOCTOR
app.get('/api/patients', auth, async (req, res) => {
    try {
        // Find patients created by the logged-in user (id comes from auth middleware)
        const patients = await Patient.find({ createdByDoctor: req.user.id }).sort({ createdAt: -1 });
        res.json(patients);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get a single patient by ID (and check ownership)
app.get('/api/patients/:id', auth, async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({ msg: 'Patient not found' });
        }
        // Ensure the logged-in doctor is the one who created the patient
        if (patient.createdByDoctor.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized to view this patient' });
        }
        res.json(patient);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Add a new patient FOR THE LOGGED-IN DOCTOR
app.post('/api/patients', auth, async (req, res) => {
    try {
        const newPatient = new Patient({
            ...req.body,
            createdByDoctor: req.user.id, // Set the creator to the logged-in doctor
            allergies: req.body.allergies.split(',').map(s => s.trim()).filter(Boolean),
        });
        const patient = await newPatient.save();
        res.status(201).json(patient);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Add a new visit to a patient's record (and check ownership)
app.put('/api/patients/:id/visits', auth, async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({ msg: 'Patient not found' });
        }
        // Ensure the logged-in doctor is the one who created the patient
        if (patient.createdByDoctor.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized to update this patient' });
        }
        
        // Add the new visit, including the doctor's email from the token
        const newVisit = {
            ...req.body,
            doctorId: req.user.email // Automatically add the doctor's email
        };

        patient.visits.unshift(newVisit);
        await patient.save();
        res.json(patient);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// --- 8. Start the Server ---
app.listen(PORT, () => {
    console.log("--- Backend Server v2 with Privacy Fix RUNNING ---");
    console.log(`Server is active on http://localhost:${PORT}`);
});
