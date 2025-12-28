// Script to seed admin user with properly hashed password
const bcrypt = require('bcrypt');
const db = require('./database');

async function seedAdmin() {
    try {
        const username = 'admin';
        const password = 'admin123';
        
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert or update admin user
        await db.execute(
            'INSERT INTO users (username, password) VALUES (?, ?) ON DUPLICATE KEY UPDATE password = ?',
            [username, hashedPassword, hashedPassword]
        );
        
        console.log('Admin user seeded successfully!');
        console.log('Username: admin');
        console.log('Password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
}

seedAdmin();

