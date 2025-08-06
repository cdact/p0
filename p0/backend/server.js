const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Parth@001', // Use your actual password!
    database: 'student_exam1'
});

db.connect((err) => {
    if (err) {
        console.log('Error connecting to the database:', err);
    } else {
        console.log('Connected to the database');
    }
});

// --- Subjects API ---
app.get('/api/subjects', (req, res) => {
    db.query('SELECT * FROM subject', (err, results) => {
        if (err) {
            console.error('Error fetching subjects:', err);
            res.status(500).json({ error: 'Internal server error' });
        } else {
            res.json(results);
        }
    });
});

// --- Students APIs ---
app.get('/api/students', (req, res) => {
    const sql = `SELECT student.*, subject.name AS subject 
                 FROM student LEFT JOIN subject 
                 ON student.subject_id = subject.id`;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching students:', err);
            res.status(500).json({ error: 'Internal server error' });
        } else {
            res.json(results);
        }
    });
});

app.post('/api/students', (req, res) => {
    const { name, roll_no, subject_id } = req.body;
    if (!name || !roll_no || !subject_id) {
        return res.status(400).json({ error: 'All fields required.' });
    }
    const sql = 'INSERT INTO student (name, roll_no, subject_id) VALUES (?, ?, ?)';
    db.query(sql, [name, roll_no, subject_id], (err, result) => {
        if (err) {
            console.error('Error adding student:', err);
            res.status(500).json({ error: 'Internal server error' });
        } else {
            res.status(201).json({ message: 'Student added successfully', id: result.insertId });
        }
    });
});

app.put('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const { name, roll_no, subject_id } = req.body;
    const sql = 'UPDATE student SET name = ?, roll_no = ?, subject_id = ? WHERE id = ?';
    db.query(sql, [name, roll_no, subject_id, id], (err, result) => {
        if (err) {
            console.error('Error updating student:', err);
            res.status(500).json({ error: 'Internal server error' });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ error: 'Student not found' });
        } else {
            res.json({ message: 'Student updated successfully' });
        }
    });
});

app.delete('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM student WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Error deleting student:', err);
            res.status(500).json({ error: 'Internal server error' });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ error: 'Student not found' });
        } else {
            res.json({ message: 'Student deleted successfully' });
        }
    });
});

app.listen(5000, () => {
    console.log('Server is running on port 5000');
});
