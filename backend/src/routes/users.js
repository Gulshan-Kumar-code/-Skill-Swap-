import express from 'express';
import { db, publicUser } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function toArray(value) {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(',').map((item) => item.trim()).filter(Boolean);
  return [];
}

router.get('/', (req, res) => {
  const { skill = '', location = '', availability = '' } = req.query;
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();

  const normalizedSkill = String(skill).toLowerCase();
  const normalizedLocation = String(location).toLowerCase();
  const normalizedAvailability = String(availability).toLowerCase();

  const users = rows.map(publicUser).filter((user) => {
    const skillText = [...user.skillsOffered, ...user.skillsNeeded].join(' ').toLowerCase();
    const matchesSkill = !normalizedSkill || skillText.includes(normalizedSkill);
    const matchesLocation = !normalizedLocation || user.location.toLowerCase().includes(normalizedLocation);
    const matchesAvailability = !normalizedAvailability || user.availability.toLowerCase().includes(normalizedAvailability);
    return matchesSkill && matchesLocation && matchesAvailability;
  });

  res.json(users);
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  const user = publicUser(row);
  if (!user) return res.status(404).json({ message: 'User not found.' });

  const reviews = db.prepare(`
    SELECT r.*, u.name AS reviewer_name
    FROM reviews r
    JOIN users u ON u.id = r.reviewer_id
    WHERE r.reviewee_id = ?
    ORDER BY r.created_at DESC
  `).all(req.params.id);

  const averageRating = reviews.length
    ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
    : null;

  res.json({ ...user, reviews, averageRating });
});

router.put('/me/profile', requireAuth, (req, res) => {
  const { name, location = '', bio = '', availability = '', skillsOffered = [], skillsNeeded = [] } = req.body;

  if (!name) return res.status(400).json({ message: 'Name is required.' });

  db.prepare(`
    UPDATE users
    SET name = ?, location = ?, bio = ?, availability = ?, skills_offered = ?, skills_needed = ?
    WHERE id = ?
  `).run(
    name.trim(),
    location.trim(),
    bio.trim(),
    availability.trim(),
    JSON.stringify(toArray(skillsOffered)),
    JSON.stringify(toArray(skillsNeeded)),
    req.user.id
  );

  const updated = publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id));
  res.json(updated);
});

export default router;
