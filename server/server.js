const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Configuration - Uses environment variables from app.yaml
const dbConfig = {
    user: process.env.DB_USER || 'keshavgupta',
    password: process.env.DB_PASSWORD || 'Keshav@123',
    database: process.env.DB_NAME || 'contact_db'
};

// Check if running on App Engine (uses Unix socket) or locally (uses TCP)
if (process.env.DB_HOST && process.env.DB_HOST.startsWith('/cloudsql/')) {
    // Running on App Engine - use Unix socket
    dbConfig.socketPath = process.env.DB_HOST;
    console.log('Connecting via Unix socket:', dbConfig.socketPath);
} else {
    // Running locally - use TCP connection
    dbConfig.host = process.env.DB_HOST || 'localhost';
    dbConfig.port = process.env.DB_PORT || 3306;
    console.log('Connecting via TCP to:', dbConfig.host);
}

let db;
let dbConnected = false;

function connectToDatabase() {
    db = mysql.createConnection(dbConfig);

    db.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL:', err.message);
            dbConnected = false;
            // Retry connection after 5 seconds
            setTimeout(connectToDatabase, 5000);
            return;
        }
        console.log('Connected to MySQL database');
        dbConnected = true;
    });

    db.on('error', (err) => {
        console.error('Database error:', err.message);
        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
            dbConnected = false;
            connectToDatabase();
        }
    });
}

// Initial database connection
connectToDatabase();

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        database: dbConnected ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// Middleware to check database connection
const checkDbConnection = (req, res, next) => {
    if (!dbConnected) {
        return res.status(503).json({ 
            error: 'Database is not connected. Please try again later.',
            retrying: true 
        });
    }
    next();
};

// ==================== CRUD ROUTES ====================

// GET /contacts - Fetch all contacts
app.get('/contacts', checkDbConnection, (req, res) => {
    const sql = 'SELECT * FROM contacts ORDER BY created_at DESC';
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching contacts:', err.message);
            return res.status(500).json({ error: 'Failed to fetch contacts' });
        }
        res.json(results);
    });
});

// GET /contacts/:id - Fetch a single contact
app.get('/contacts/:id', checkDbConnection, (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT * FROM contacts WHERE id = ?';
    
    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Error fetching contact:', err.message);
            return res.status(500).json({ error: 'Failed to fetch contact' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        res.json(results[0]);
    });
});

// POST /contacts - Add a new contact
app.post('/contacts', checkDbConnection, (req, res) => {
    const { name, email, phone } = req.body;
    
    // Basic validation
    if (!name || !email || !phone) {
        return res.status(400).json({ error: 'Name, email, and phone are required' });
    }
    
    const sql = 'INSERT INTO contacts (name, email, phone) VALUES (?, ?, ?)';
    
    db.query(sql, [name, email, phone], (err, result) => {
        if (err) {
            console.error('Error adding contact:', err.message);
            return res.status(500).json({ error: 'Failed to add contact' });
        }
        res.status(201).json({ 
            id: result.insertId, 
            name, 
            email, 
            phone,
            message: 'Contact added successfully' 
        });
    });
});

// PUT /contacts/:id - Update a contact
app.put('/contacts/:id', checkDbConnection, (req, res) => {
    const { id } = req.params;
    const { name, email, phone } = req.body;
    
    // Basic validation
    if (!name || !email || !phone) {
        return res.status(400).json({ error: 'Name, email, and phone are required' });
    }
    
    const sql = 'UPDATE contacts SET name = ?, email = ?, phone = ? WHERE id = ?';
    
    db.query(sql, [name, email, phone, id], (err, result) => {
        if (err) {
            console.error('Error updating contact:', err.message);
            return res.status(500).json({ error: 'Failed to update contact' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        res.json({ 
            id: parseInt(id), 
            name, 
            email, 
            phone,
            message: 'Contact updated successfully' 
        });
    });
});

// DELETE /contacts/:id - Delete a contact
app.delete('/contacts/:id', checkDbConnection, (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM contacts WHERE id = ?';
    
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Error deleting contact:', err.message);
            return res.status(500).json({ error: 'Failed to delete contact' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        res.json({ message: 'Contact deleted successfully' });
    });
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});