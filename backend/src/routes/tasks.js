import express from 'express';
import { db, taskView } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', (req, res) => {
  const { skill = '', location = '', status = 'open' } = req.query;
  const rows = db.prepare(`
    SELECT t.*, u.name AS owner_name, u.location AS owner_location
    FROM tasks t
    JOIN users u ON u.id = t.user_id
    ORDER BY t.created_at DESC
  `).all();

  const normalizedSkill = String(skill).toLowerCase();
  const normalizedLocation = String(location).toLowerCase();
  const normalizedStatus = String(status).toLowerCase();

  const tasks = rows.map(taskView).filter((task) => {
    const matchesSkill = !normalizedSkill || task.skillNeeded.toLowerCase().includes(normalizedSkill) || task.title.toLowerCase().includes(normalizedSkill);
    const matchesLocation = !normalizedLocation || task.location.toLowerCase().includes(normalizedLocation) || task.ownerLocation.toLowerCase().includes(normalizedLocation);
    const matchesStatus = !normalizedStatus || task.status.toLowerCase() === normalizedStatus;
    return matchesSkill && matchesLocation && matchesStatus;
  });

  res.json(tasks);
});

router.post('/', requireAuth, (req, res) => {
  const { title, description, skillNeeded, location = '', availability = '', expectedHours = 1 } = req.body;

  if (!title || !description || !skillNeeded) {
    return res.status(400).json({ message: 'Title, description, and required skill are needed.' });
  }

  const result = db.prepare(`
    INSERT INTO tasks (user_id, title, description, skill_needed, location, availability, expected_hours)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, title.trim(), description.trim(), skillNeeded.trim(), location.trim(), availability.trim(), Number(expectedHours) || 1);

  const task = taskView(db.prepare(`
    SELECT t.*, u.name AS owner_name, u.location AS owner_location
    FROM tasks t JOIN users u ON u.id = t.user_id
    WHERE t.id = ?
  `).get(result.lastInsertRowid));

  res.status(201).json(task);
});

router.get('/:id', (req, res) => {
  const task = taskView(db.prepare(`
    SELECT t.*, u.name AS owner_name, u.location AS owner_location
    FROM tasks t JOIN users u ON u.id = t.user_id
    WHERE t.id = ?
  `).get(req.params.id));

  if (!task) return res.status(404).json({ message: 'Task not found.' });

  const offers = db.prepare(`
    SELECT so.*, helper.name AS helper_name, requester.name AS requester_name
    FROM swap_offers so
    JOIN users helper ON helper.id = so.helper_id
    JOIN users requester ON requester.id = so.requester_id
    WHERE so.task_id = ?
    ORDER BY so.created_at DESC
  `).all(req.params.id);

  res.json({ ...task, offers });
});

router.post('/:id/offers', requireAuth, (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  if (task.user_id === req.user.id) return res.status(400).json({ message: 'You cannot offer on your own task.' });

  const { offerType = 'direct', offeredSkill = '', creditHours = 0, message = '' } = req.body;
  if (!['direct', 'time_credit'].includes(offerType)) {
    return res.status(400).json({ message: 'Offer type must be direct or time_credit.' });
  }

  const result = db.prepare(`
    INSERT INTO swap_offers (task_id, requester_id, helper_id, offer_type, offered_skill, credit_hours, message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(task.id, task.user_id, req.user.id, offerType, offeredSkill.trim(), Number(creditHours) || 0, message.trim());

  const offer = db.prepare(`
    SELECT so.*, helper.name AS helper_name, requester.name AS requester_name
    FROM swap_offers so
    JOIN users helper ON helper.id = so.helper_id
    JOIN users requester ON requester.id = so.requester_id
    WHERE so.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(offer);
});

export default router;
