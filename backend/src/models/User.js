const db = require('../db');

function toPublic(row) {
    if (!row) return null;
    return { id: row.id, email: row.email, username: row.username };
}

function createUser({ email, username, passwordHash }) {
    const info = db.prepare('INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)')
        .run(email.toLowerCase().trim(), username, passwordHash);
    return findUserById(info.lastInsertRowid);
}

function findUserByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
}

function findUserById(id) {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

module.exports = { createUser, findUserByEmail, findUserById, toPublic };
