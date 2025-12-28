// Gym Membership Backend Server
// Everything in one file - simple and easy to understand

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
require('dotenv').config();

const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads', 'profiles');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware setup
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration for admin authentication
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Serve uploaded profile photos as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads (profile photos)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files (jpg, jpeg, png) are allowed!'));
        }
    }
});

// Helper function to generate member ID (format: GYM-YYYYMMDD-XXXXX)
function generateMemberId() {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD
    const randomNum = Math.floor(10000 + Math.random() * 90000); // 5-digit random number
    return `GYM-${dateStr}-${randomNum}`;
}

// Authentication middleware - checks if admin is logged in
function requireAuth(req, res, next) {
    if (req.session && req.session.isLoggedIn) {
        next();
    } else {
        res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
    }
}

// ==================== AUTHENTICATION ROUTES ====================

// Admin login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Username and password are required' 
            });
        }

        // Find user in database
        const [users] = await db.execute(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        const user = users[0];

        // Verify password using bcrypt
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        // Create session
        req.session.isLoggedIn = true;
        req.session.username = username;

        res.json({ 
            success: true, 
            message: 'Login successful',
            user: { username: username }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login' 
        });
    }
});

// Check if user is logged in
app.get('/api/auth/check', (req, res) => {
    if (req.session && req.session.isLoggedIn) {
        res.json({ 
            success: true, 
            isLoggedIn: true,
            user: { username: req.session.username }
        });
    } else {
        res.json({ 
            success: true, 
            isLoggedIn: false 
        });
    }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ 
                success: false, 
                message: 'Error logging out' 
            });
        }
        res.json({ 
            success: true, 
            message: 'Logout successful' 
        });
    });
});

// ==================== MEMBER ROUTES ====================

// Create new member (public route - anyone can register)
app.post('/api/members', upload.single('profile_photo'), async (req, res) => {
    try {
        const { 
            full_name, 
            mobile_no, 
            email, 
            gender, 
            dob, 
            address, 
            emergency_contact 
        } = req.body;

        // Validate required fields
        if (!full_name || !mobile_no || !email || !gender || !dob || !address || !emergency_contact) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required' 
            });
        }

        // Validate mobile number format (10 digits)
        if (!/^\d{10}$/.test(mobile_no)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Mobile number must be exactly 10 digits' 
            });
        }

        // Validate emergency contact format (10 digits)
        if (!/^\d{10}$/.test(emergency_contact)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Emergency contact must be exactly 10 digits' 
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid email format' 
            });
        }

        // Validate gender
        if (!['male', 'female', 'other'].includes(gender)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid gender selection' 
            });
        }

        // Check if mobile number already exists
        const [mobileCheck] = await db.execute(
            'SELECT member_id FROM members WHERE mobile_no = ?',
            [mobile_no]
        );

        if (mobileCheck.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Mobile number already registered' 
            });
        }

        // Check if email already exists
        const [emailCheck] = await db.execute(
            'SELECT member_id FROM members WHERE email = ?',
            [email]
        );

        if (emailCheck.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email already registered' 
            });
        }

        // Generate member ID
        const memberId = generateMemberId();

        // Handle profile photo upload
        let profilePhotoPath = null;
        if (req.file) {
            profilePhotoPath = `profiles/${req.file.filename}`;
        }

        // Insert member into database
        await db.execute(
            `INSERT INTO members (
                member_id, full_name, mobile_no, email, gender, 
                dob, address, emergency_contact, profile_photo, join_date, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), 'active')`,
            [memberId, full_name, mobile_no, email, gender, dob, address, emergency_contact, profilePhotoPath]
        );

        res.status(201).json({ 
            success: true, 
            message: 'Member registered successfully',
            data: { member_id: memberId }
        });

    } catch (error) {
        console.error('Error creating member:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error while creating member',
            error: error.message
        });
    }
});

// Get all members (protected route - admin only)
app.get('/api/members', requireAuth, async (req, res) => {
    try {
        const [members] = await db.execute(
            'SELECT * FROM members ORDER BY created_at DESC'
        );

        res.json({ 
            success: true, 
            data: members 
        });

    } catch (error) {
        console.error('Error fetching members:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error while fetching members' 
        });
    }
});

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API endpoints available at http://localhost:${PORT}/api`);
});

