import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/user/:userId', (req, res) => {
  const reviews = db.prepare(`
    SELECT r.*, reviewer.name AS reviewer_name, reviewee.name AS reviewee_name
    FROM reviews r
    JOIN users reviewer ON reviewer.id = r.reviewer_id
    JOIN users reviewee ON reviewee.id = r.reviewee_id
    WHERE r.reviewee_id = ?
    ORDER BY r.created_at DESC
  `).all(req.params.userId);

  const averageRating = reviews.length
    ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
    : null;

  res.json({ averageRating, reviews });
});

router.post('/', requireAuth, (req, res) => {
  const { swapId, revieweeId, rating, comment = '' } = req.body;

  if (!revieweeId || !rating) return res.status(400).json({ message: 'Reviewee and rating are required.' });
  if (Number(revieweeId) === req.user.id) return res.status(400).json({ message: 'You cannot review yourself.' });
  if (Number(rating) < 1 || Number(rating) > 5) return res.status(400).json({ message: 'Rating must be between 1 and 5.' });

  if (swapId) {
    const swap = db.prepare('SELECT * FROM swap_offers WHERE id = ?').get(swapId);
    if (!swap) return res.status(404).json({ message: 'Swap not found.' });
    const belongsToSwap = [swap.requester_id, swap.helper_id].includes(req.user.id) && [swap.requester_id, swap.helper_id].includes(Number(revieweeId));
    if (!belongsToSwap) return res.status(403).json({ message: 'You can only review users from your swap.' });
    if (swap.status !== 'completed') return res.status(400).json({ message: 'Swap must be completed before review.' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO reviews (swap_id, reviewer_id, reviewee_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `).run(swapId || null, req.user.id, Number(revieweeId), Number(rating), comment.trim());

    const review = db.prepare(`
      SELECT r.*, reviewer.name AS reviewer_name, reviewee.name AS reviewee_name
      FROM reviews r
      JOIN users reviewer ON reviewer.id = r.reviewer_id
      JOIN users reviewee ON reviewee.id = r.reviewee_id
      WHERE r.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(review);
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) {
      return res.status(409).json({ message: 'You already reviewed this user for this swap.' });
    }
    throw error;
  }
});

export default router;
