import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT so.*, t.title AS task_title, t.skill_needed, t.status AS task_status,
           requester.name AS requester_name, helper.name AS helper_name
    FROM swap_offers so
    JOIN tasks t ON t.id = so.task_id
    JOIN users requester ON requester.id = so.requester_id
    JOIN users helper ON helper.id = so.helper_id
    WHERE so.requester_id = ? OR so.helper_id = ?
    ORDER BY so.created_at DESC
  `).all(req.user.id, req.user.id);

  res.json(rows);
});

router.patch('/:id/status', requireAuth, (req, res) => {
  const { status } = req.body;
  const allowed = ['accepted', 'rejected', 'completed', 'cancelled'];
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status.' });

  const offer = db.prepare('SELECT * FROM swap_offers WHERE id = ?').get(req.params.id);
  if (!offer) return res.status(404).json({ message: 'Swap offer not found.' });

  const isRequester = offer.requester_id === req.user.id;
  const isHelper = offer.helper_id === req.user.id;
  if (!isRequester && !isHelper) return res.status(403).json({ message: 'Not allowed.' });

  if (['accepted', 'rejected'].includes(status) && !isRequester) {
    return res.status(403).json({ message: 'Only the task requester can accept or reject an offer.' });
  }

  db.prepare('UPDATE swap_offers SET status = ? WHERE id = ?').run(status, offer.id);

  if (status === 'accepted') {
    db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run('matched', offer.task_id);
    db.prepare(`
      UPDATE swap_offers SET status = 'rejected'
      WHERE task_id = ? AND id != ? AND status = 'pending'
    `).run(offer.task_id, offer.id);
  }

  if (status === 'completed') {
    db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run('completed', offer.task_id);
  }

  const updated = db.prepare(`
    SELECT so.*, t.title AS task_title, t.skill_needed, t.status AS task_status,
           requester.name AS requester_name, helper.name AS helper_name
    FROM swap_offers so
    JOIN tasks t ON t.id = so.task_id
    JOIN users requester ON requester.id = so.requester_id
    JOIN users helper ON helper.id = so.helper_id
    WHERE so.id = ?
  `).get(offer.id);

  res.json(updated);
});

export default router;
