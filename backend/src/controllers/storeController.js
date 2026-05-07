const pool = require('../config/db');

exports.getAllStores = async (req, res) => {
  const { name, address, sortBy = 'name', sortOrder = 'ASC', page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  const allowedSortFields = ['name', 'address', 'rating'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  try {
    let query = `
      SELECT s.id, s.name, s.address, AVG(r.rating) as overall_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];

    if (name) { query += ' AND s.name LIKE ?'; params.push(`%${name}%`); }
    if (address) { query += ' AND s.address LIKE ?'; params.push(`%${address}%`); }

    query += ' GROUP BY s.id';

    const countQuery = `SELECT COUNT(*) as total FROM stores WHERE 1=1`;
    const countParams = [];
    let countConditions = '';
    if (name) { countConditions += ' AND name LIKE ?'; countParams.push(`%${name}%`); }
    if (address) { countConditions += ' AND address LIKE ?'; countParams.push(`%${address}%`); }
    const [countResult] = await pool.query(countQuery + countConditions, countParams);
    const total = countResult[0].total;

    if (sortField === 'rating') {
      query += ` ORDER BY overall_rating ${order}`;
    } else {
      query += ` ORDER BY s.${sortField} ${order}`;
    }
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [stores] = await pool.query(query, params);

    // Get user's own ratings for these stores
    if (req.user && stores.length > 0) {
      const storeIds = stores.map(s => s.id);
      const placeholders = storeIds.map(() => '?').join(',');
      const [userRatings] = await pool.query(
        `SELECT store_id, rating FROM ratings WHERE user_id = ? AND store_id IN (${placeholders})`,
        [req.user.id, ...storeIds]
      );
      const ratingMap = {};
      userRatings.forEach(r => { ratingMap[r.store_id] = r.rating; });
      stores.forEach(s => {
        s.user_rating = ratingMap[s.id] || null;
        s.overall_rating = s.overall_rating ? parseFloat(s.overall_rating).toFixed(1) : null;
      });
    } else {
      stores.forEach(s => {
        s.user_rating = null;
        s.overall_rating = s.overall_rating ? parseFloat(s.overall_rating).toFixed(1) : null;
      });
    }

    res.json({ stores, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.submitRating = async (req, res) => {
  const { storeId } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  try {
    const [existing] = await pool.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'You have already rated this store. Use modify instead.' });
    }
    const [storeCheck] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (storeCheck.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }
    await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
      [userId, storeId, rating]
    );
    res.status(201).json({ message: 'Rating submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.modifyRating = async (req, res) => {
  const { storeId } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  try {
    const [existing] = await pool.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );
    if (existing.length === 0) {
      return res.status(404).json({ message: 'No existing rating found for this store' });
    }
    await pool.query(
      'UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?',
      [rating, userId, storeId]
    );
    res.json({ message: 'Rating updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
