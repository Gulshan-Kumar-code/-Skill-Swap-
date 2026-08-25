import express from 'express';
import { db, publicUser, taskView } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const user = publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id));
  const myTasks = db.prepare(`
    SELECT t.*, u.name AS owner_name, u.location AS owner_location
    FROM tasks t JOIN users u ON u.id = t.user_id
    WHERE t.user_id = ?
    ORDER BY t.created_at DESC
  `).all(req.user.id).map(taskView);

  const swaps = db.prepare(`
    SELECT so.*, t.title AS task_title, t.skill_needed, t.status AS task_status,
           requester.name AS requester_name, helper.name AS helper_name
    FROM swap_offers so
    JOIN tasks t ON t.id = so.task_id
    JOIN users requester ON requester.id = so.requester_id
    JOIN users helper ON helper.id = so.helper_id
    WHERE so.requester_id = ? OR so.helper_id = ?
    ORDER BY so.created_at DESC
  `).all(req.user.id, req.user.id);

  const reviews = db.prepare(`
    SELECT r.*, reviewer.name AS reviewer_name
    FROM reviews r
    JOIN users reviewer ON reviewer.id = r.reviewer_id
    WHERE r.reviewee_id = ?
    ORDER BY r.created_at DESC
  `).all(req.user.id);

  const conversations = db.prepare(`
    SELECT COUNT(DISTINCT CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END) AS count
    FROM messages
    WHERE sender_id = ? OR receiver_id = ?
  `).get(req.user.id, req.user.id, req.user.id);

  res.json({
    user,
    myTasks,
    swaps,
    reviews,
    stats: {
      tasksPosted: myTasks.length,
      pendingOffers: swaps.filter((swap) => swap.status === 'pending').length,
      acceptedSwaps: swaps.filter((swap) => swap.status === 'accepted').length,
      completedSwaps: swaps.filter((swap) => swap.status === 'completed').length,
      averageRating: reviews.length
        ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
        : null,
      conversations: conversations.count || 0
    }
  });
});

export default router;
