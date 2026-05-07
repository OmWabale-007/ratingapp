const pool = require('../config/db');

exports.getDashboard = async (req, res) => {
  try {
    const [stores] = await pool.query(
      `SELECT s.id, s.name, AVG(r.rating) as avg_rating
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = ?
       GROUP BY s.id`,
      [req.user.id]
    );

    const storeIds = stores.map(s => s.id);
    let raters = [];

    if (storeIds.length > 0) {
      const placeholders = storeIds.map(() => '?').join(',');
      const [raterRows] = await pool.query(
        `SELECT r.store_id, r.rating, u.id as user_id, u.name as user_name, u.email as user_email
         FROM ratings r
         JOIN users u ON r.user_id = u.id
         WHERE r.store_id IN (${placeholders})`,
        storeIds
      );
      raters = raterRows;
    }

    stores.forEach(s => {
      s.avg_rating = s.avg_rating ? parseFloat(s.avg_rating).toFixed(1) : null;
      s.raters = raters.filter(r => r.store_id === s.id);
    });

    res.json({ stores });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
