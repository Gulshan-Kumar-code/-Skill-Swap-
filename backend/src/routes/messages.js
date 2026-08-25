import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/conversations', requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT m.*,
           CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END AS partner_id,
           u.name AS partner_name,
           u.location AS partner_location
    FROM messages m
    JOIN users u ON u.id = CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END
    WHERE m.sender_id = ? OR m.receiver_id = ?
    ORDER BY m.created_at DESC
  `).all(req.user.id, req.user.id, req.user.id, req.user.id);

  const seen = new Set();
  const conversations = [];
  for (const row of rows) {
    if (!seen.has(row.partner_id)) {
      seen.add(row.partner_id);
      conversations.push(row);
    }
  }

  res.json(conversations);
});

router.get('/:userId', requireAuth, (req, res) => {
  const partner = Number(req.params.userId);
  const rows = db.prepare(`
    SELECT m.*, sender.name AS sender_name, receiver.name AS receiver_name
    FROM messages m
    JOIN users sender ON sender.id = m.sender_id
    JOIN users receiver ON receiver.id = m.receiver_id
    WHERE (m.sender_id = ? AND m.receiver_id = ?)
       OR (m.sender_id = ? AND m.receiver_id = ?)
    ORDER BY m.created_at ASC
  `).all(req.user.id, partner, partner, req.user.id);

  res.json(rows);
});

router.post('/', requireAuth, (req, res) => {
  const { receiverId, body } = req.body;
  if (!receiverId || !body?.trim()) return res.status(400).json({ message: 'Receiver and message body are required.' });

  const receiver = db.prepare('SELECT id FROM users WHERE id = ?').get(receiverId);
  if (!receiver) return res.status(404).json({ message: 'Receiver not found.' });
  if (Number(receiverId) === req.user.id) return res.status(400).json({ message: 'You cannot message yourself.' });

  const result = db.prepare('INSERT INTO messages (sender_id, receiver_id, body) VALUES (?, ?, ?)')
    .run(req.user.id, Number(receiverId), body.trim());

  const message = db.prepare(`
    SELECT m.*, sender.name AS sender_name, receiver.name AS receiver_name
    FROM messages m
    JOIN users sender ON sender.id = m.sender_id
    JOIN users receiver ON receiver.id = m.receiver_id
    WHERE m.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(message);
});

export default router;
