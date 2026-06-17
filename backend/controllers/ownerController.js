const { Op } = require('sequelize');
const db = require('../config/db');

const Store = db.Store;
const Rating = db.Rating;
const User = db.User;

exports.getDashboard = async (req, res) => {
  try {
    const stores = await Store.findAll({
      where: { ownerId: req.user.id },
      attributes: ['id', 'name', 'email', 'address']
    });

    if (stores.length === 0) {
      return res.json({
        stores: [],
        averageRating: 'N/A',
        totalRatings: 0,
        message: 'No stores found for this owner.'
      });
    }

    const storeIds = stores.map(s => s.id);

    const avgRating = await Rating.findOne({
      attributes: [
        [db.Sequelize.fn('AVG', db.Sequelize.col('rating')), 'avgRating'],
        [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalRatings']
      ],
      where: { storeId: { [Op.in]: storeIds } }
    });

    const ratingsByStore = await Rating.findAll({
      attributes: [
        'storeId',
        [db.Sequelize.fn('AVG', db.Sequelize.col('rating')), 'avgRating'],
        [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalRatings']
      ],
      where: { storeId: { [Op.in]: storeIds } },
      group: ['storeId']
    });

    const storeRatingMap = {};
    ratingsByStore.forEach(r => {
      storeRatingMap[r.storeId] = {
        avg: parseFloat(r.dataValues.avgRating).toFixed(1),
        count: r.dataValues.totalRatings
      };
    });

    const storeData = stores.map(s => ({
      ...s.toJSON(),
      averageRating: storeRatingMap[s.id] ? storeRatingMap[s.id].avg : 'N/A',
      totalRatings: storeRatingMap[s.id] ? storeRatingMap[s.id].count : 0
    }));

    res.json({
      stores: storeData,
      averageRating: avgRating ? parseFloat(avgRating.dataValues.avgRating).toFixed(1) : 'N/A',
      totalRatings: avgRating ? avgRating.dataValues.totalRatings : 0
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.getStoreRaters = async (req, res) => {
  try {
    const storeId = req.params.storeId;

    const store = await Store.findOne({
      where: { id: storeId, ownerId: req.user.id }
    });

    if (!store) {
      return res.status(404).json({ message: 'Store not found or not owned by you.' });
    }

    const ratings = await Rating.findAll({
      where: { storeId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'address']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    const result = ratings.map(r => ({
      id: r.id,
      rating: r.rating,
      createdAt: r.createdAt,
      user: r.user
    }));

    res.json({ store: { id: store.id, name: store.name }, raters: result });
  } catch (error) {
    console.error('Get store raters error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
