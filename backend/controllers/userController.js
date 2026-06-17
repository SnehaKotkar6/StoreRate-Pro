const { Op } = require('sequelize');
const db = require('../config/db');

const Store = db.Store;
const Rating = db.Rating;
const User = db.User;

exports.getStores = async (req, res) => {
  try {
    const { name, address, sortBy, sortOrder } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const order = [];
    if (sortBy) {
      order.push([sortBy, sortOrder === 'desc' ? 'DESC' : 'ASC']);
    }

    const stores = await Store.findAll({
      where,
      order,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    const storeIds = stores.map(s => s.id);
    const avgRatings = await Rating.findAll({
      attributes: [
        'storeId',
        [db.Sequelize.fn('AVG', db.Sequelize.col('rating')), 'avgRating'],
        [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalRatings']
      ],
      where: { storeId: { [Op.in]: storeIds } },
      group: ['storeId']
    });

    const userRatings = await Rating.findAll({
      where: { userId: req.user.id, storeId: { [Op.in]: storeIds } }
    });

    const userRatingMap = {};
    userRatings.forEach(r => {
      userRatingMap[r.storeId] = r.rating;
    });

    const ratingMap = {};
    avgRatings.forEach(r => {
      ratingMap[r.storeId] = {
        avg: parseFloat(r.dataValues.avgRating).toFixed(1),
        count: r.dataValues.totalRatings
      };
    });

    const result = stores.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      owner: s.owner ? { id: s.owner.id, name: s.owner.name } : null,
      overallRating: ratingMap[s.id] ? ratingMap[s.id].avg : 'N/A',
      totalRatings: ratingMap[s.id] ? ratingMap[s.id].count : 0,
      userRating: userRatingMap[s.id] || null,
      createdAt: s.createdAt
    }));

    res.json({ stores: result });
  } catch (error) {
    console.error('User get stores error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.submitRating = async (req, res) => {
  try {
    const { storeId, rating } = req.body;

    if (!storeId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const existing = await Rating.findOne({
      where: { userId: req.user.id, storeId }
    });
    if (existing) {
      return res.status(400).json({ message: 'You have already rated this store. Use update instead.' });
    }

    const newRating = await Rating.create({
      rating,
      userId: req.user.id,
      storeId
    });

    res.status(201).json({ message: 'Rating submitted successfully.', rating: newRating });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.updateRating = async (req, res) => {
  try {
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const existing = await Rating.findOne({
      where: { userId: req.user.id, storeId: req.params.storeId }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Rating not found.' });
    }

    existing.rating = rating;
    await existing.save();

    res.json({ message: 'Rating updated successfully.', rating: existing });
  } catch (error) {
    console.error('Update rating error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
