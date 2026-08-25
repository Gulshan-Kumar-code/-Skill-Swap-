import bcrypt from 'bcryptjs';
import { db, initDb } from './db.js';

initDb();

db.exec('DELETE FROM reviews; DELETE FROM messages; DELETE FROM swap_offers; DELETE FROM tasks; DELETE FROM users;');

const passwordHash = bcrypt.hashSync('password123', 10);

const users = [
  {
    name: 'Sara Ahmed',
    email: 'sara@example.com',
    location: 'Bahria University, Karachi',
    bio: 'Computer science student who loves helping beginners learn programming.',
    availability: 'Weekdays after 4 PM',
    offered: ['Python tutoring', 'React debugging', 'Data analysis'],
    needed: ['Poster design', 'Public speaking practice']
  },
  {
    name: 'Ali Khan',
    email: 'ali@example.com',
    location: 'Gulshan, Karachi',
    bio: 'Graphic designer and cyclist. Happy to swap design work for coding help.',
    availability: 'Saturday and Sunday',
    offered: ['Graphic design', 'Logo design', 'Canva poster'],
    needed: ['JavaScript help', 'Database design']
  },
  {
    name: 'Mehwish Noor',
    email: 'mehwish@example.com',
    location: 'DHA, Karachi',
    bio: 'Good at presentations, English speaking, and academic writing.',
    availability: 'Evenings',
    offered: ['Presentation practice', 'English speaking', 'Report formatting'],
    needed: ['Python basics', 'Laptop troubleshooting']
  },
  {
    name: 'Hamza Iqbal',
    email: 'hamza@example.com',
    location: 'North Nazimabad, Karachi',
    bio: 'Electronics hobbyist who can fix small devices and help with hardware demos.',
    availability: 'Friday afternoon',
    offered: ['Bike repair', 'Laptop troubleshooting', 'Arduino help'],
    needed: ['Figma design', 'React frontend help']
  }
];

const insertUser = db.prepare(`
  INSERT INTO users (name, email, password_hash, location, bio, availability, skills_offered, skills_needed)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const user of users) {
  insertUser.run(
    user.name,
    user.email,
    passwordHash,
    user.location,
    user.bio,
    user.availability,
    JSON.stringify(user.offered),
    JSON.stringify(user.needed)
  );
}

const sara = db.prepare('SELECT id FROM users WHERE email = ?').get('sara@example.com').id;
const ali = db.prepare('SELECT id FROM users WHERE email = ?').get('ali@example.com').id;
const mehwish = db.prepare('SELECT id FROM users WHERE email = ?').get('mehwish@example.com').id;
const hamza = db.prepare('SELECT id FROM users WHERE email = ?').get('hamza@example.com').id;

const insertTask = db.prepare(`
  INSERT INTO tasks (user_id, title, description, skill_needed, location, availability, expected_hours, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

insertTask.run(ali, 'Need help debugging my React portfolio', 'My portfolio page becomes blank after clicking a route. Need someone to inspect my React Router code.', 'React debugging', 'Gulshan, Karachi or online', 'Sunday morning', 2, 'open');
insertTask.run(sara, 'Need a clean poster for skill swap event', 'I need a simple A3 poster design for a university community event.', 'Graphic design', 'Bahria University', 'Weekdays after 4 PM', 1.5, 'open');
insertTask.run(mehwish, 'Laptop is slow before presentation', 'Need basic troubleshooting and cleanup before my class presentation.', 'Laptop troubleshooting', 'DHA, Karachi', 'Evening', 1, 'open');
insertTask.run(hamza, 'Need help making a Figma mockup', 'I want a quick Figma layout for an electronics project dashboard.', 'Figma design', 'Online', 'Friday afternoon', 2, 'open');

const taskId = db.prepare('SELECT id FROM tasks WHERE user_id = ? LIMIT 1').get(ali).id;
db.prepare(`
  INSERT INTO swap_offers (task_id, requester_id, helper_id, offer_type, offered_skill, credit_hours, message, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`).run(taskId, ali, sara, 'direct', 'Python tutoring', 0, 'I can debug your React app in exchange for a Canva poster later.', 'pending');

db.prepare('INSERT INTO messages (sender_id, receiver_id, body) VALUES (?, ?, ?)')
  .run(sara, ali, 'Hi Ali, I saw your React debugging task. I can help on Sunday.');
db.prepare('INSERT INTO messages (sender_id, receiver_id, body) VALUES (?, ?, ?)')
  .run(ali, sara, 'Great! I can make a poster for your event in return.');

db.prepare(`
  INSERT INTO reviews (reviewer_id, reviewee_id, rating, comment)
  VALUES (?, ?, ?, ?)
`).run(mehwish, hamza, 5, 'Very helpful with laptop troubleshooting and explained everything clearly.');

console.log('Database seeded successfully. Demo password for all users: password123');
