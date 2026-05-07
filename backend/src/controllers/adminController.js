const bcrypt = require('bcryptjs');
const pool = require('../config/db');

exports.getDashboard = async (req, res) => {
  try {
    const [userCount] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [storeCount] = await pool.query('SELECT COUNT(*) as count FROM stores');
    const [ratingCount] = await pool.query('SELECT COUNT(*) as count FROM ratings');
    res.json({
      totalUsers: userCount[0].count,
      totalStores: storeCount[0].count,
      totalRatings: ratingCount[0].count
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.addUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );
    res.status(201).json({ message: 'User added successfully', userId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC', page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  const allowedSortFields = ['name', 'email', 'address', 'role'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  try {
    let query = 'SELECT id, name, email, address, role FROM users WHERE 1=1';
    const params = [];

    if (name) { query += ' AND name LIKE ?'; params.push(`%${name}%`); }
    if (email) { query += ' AND email LIKE ?'; params.push(`%${email}%`); }
    if (address) { query += ' AND address LIKE ?'; params.push(`%${address}%`); }
    if (role) { query += ' AND role = ?'; params.push(role); }

    const countQuery = query.replace('SELECT id, name, email, address, role', 'SELECT COUNT(*) as total');
    const [countResult] = await pool.query(countQuery, params);
    const total = countResult[0].total;

    query += ` ORDER BY ${sortField} ${order} LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [users] = await pool.query(query, params);
    res.json({ users, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, address, role FROM users WHERE id = ?', [req.params.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    const user = users[0];
    if (user.role === 'store_owner') {
      const [storeRatings] = await pool.query(
        `SELECT s.id as store_id, s.name as store_name, AVG(r.rating) as avg_rating
         FROM stores s
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.owner_id = ?
         GROUP BY s.id`,
        [user.id]
      );
      user.stores = storeRatings;
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getStores = async (req, res) => {
  const { name, email, address, sortBy = 'name', sortOrder = 'ASC', page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  const allowedSortFields = ['name', 'email', 'address', 'rating'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  try {
    let query = `
      SELECT s.id, s.name, s.email, s.address, AVG(r.rating) as rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];

    if (name) { query += ' AND s.name LIKE ?'; params.push(`%${name}%`); }
    if (email) { query += ' AND s.email LIKE ?'; params.push(`%${email}%`); }
    if (address) { query += ' AND s.address LIKE ?'; params.push(`%${address}%`); }

    query += ' GROUP BY s.id';

    const countQuery = `SELECT COUNT(*) as total FROM stores s WHERE 1=1`;
    const countParams = [];
    let countConditions = '';
    if (name) { countConditions += ' AND s.name LIKE ?'; countParams.push(`%${name}%`); }
    if (email) { countConditions += ' AND s.email LIKE ?'; countParams.push(`%${email}%`); }
    if (address) { countConditions += ' AND s.address LIKE ?'; countParams.push(`%${address}%`); }
    const [countResult] = await pool.query(countQuery + countConditions, countParams);
    const total = countResult[0].total;

    if (sortField === 'rating') {
      query += ` ORDER BY rating ${order}`;
    } else {
      query += ` ORDER BY s.${sortField} ${order}`;
    }
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [stores] = await pool.query(query, params);
    res.json({ stores, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.addStore = async (req, res) => {
  const { name, email, address, owner_id } = req.body;
  try {
    const [owner] = await pool.query('SELECT id, role FROM users WHERE id = ?', [owner_id]);
    if (owner.length === 0) {
      return res.status(400).json({ message: 'Owner not found' });
    }
    if (owner[0].role !== 'store_owner') {
      return res.status(400).json({ message: 'Specified user is not a store owner' });
    }
    const [result] = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, owner_id]
    );
    res.status(201).json({ message: 'Store added successfully', storeId: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Store email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
