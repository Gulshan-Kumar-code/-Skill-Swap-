import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, publicUser } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'dev_secret', {
    expiresIn: '7d'
  });
}

function toArray(value) {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

router.post('/register', (req, res) => {
  const { name, email, password, location = '', bio = '', availability = '', skillsOffered = [], skillsNeeded = [] } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (exists) return res.status(409).json({ message: 'Email already registered.' });

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db.prepare(`
    INSERT INTO users (name, email, password_hash, location, bio, availability, skills_offered, skills_needed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    name.trim(),
    email.toLowerCase().trim(),
    passwordHash,
    location.trim(),
    bio.trim(),
    availability.trim(),
    JSON.stringify(toArray(skillsOffered)),
    JSON.stringify(toArray(skillsNeeded))
  );

  const user = publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid));
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').toLowerCase().trim());

  if (!row || !bcrypt.compareSync(password || '', row.password_hash)) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const user = publicUser(row);
  res.json({ token: signToken(user), user });
});

router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

export default router;
