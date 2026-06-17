const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const db = require('../config/db');

const User = db.User;
const Store = db.Store;
const Rating = db.Rating;

exports.getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    res.json({
      totalUsers,
      totalStores,
      totalRatings
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.addUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      address,
      role: role || 'user'
    });

    res.status(201).json({
      message: 'User created successfully.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Add user error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.addStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const store = await Store.create({ name, email, address, ownerId: ownerId || null });

    res.status(201).json({
      message: 'Store created successfully.',
      store
    });
  } catch (error) {
    console.error('Add store error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (role) where.role = role;

    const order = [];
    if (sortBy) {
      order.push([sortBy, sortOrder === 'desc' ? 'DESC' : 'ASC']);
    }

    const users = await User.findAll({
      where,
      order,
      attributes: { exclude: ['password'] }
    });

    const userRatings = await Rating.findAll({
      attributes: [
        'userId',
        [db.Sequelize.fn('AVG', db.Sequelize.col('rating')), 'avgRating']
      ],
      group: ['userId']
    });

    const ratingMap = {};
    userRatings.forEach(r => {
      ratingMap[r.userId] = parseFloat(r.dataValues.avgRating).toFixed(1);
    });

    const result = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      address: u.address,
      role: u.role,
      createdAt: u.createdAt,
      rating: u.role === 'store_owner' ? (ratingMap[u.id] || 'N/A') : undefined
    }));

    res.json({ users: result });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let rating = undefined;
    if (user.role === 'store_owner') {
      const avg = await Rating.findOne({
        attributes: [
          [db.Sequelize.fn('AVG', db.Sequelize.col('rating')), 'avgRating']
        ],
        where: { userId: user.id }
      });
      rating = avg ? parseFloat(avg.dataValues.avgRating).toFixed(1) : 'N/A';
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        rating
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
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
      owner: s.owner ? { id: s.owner.id, name: s.owner.name, email: s.owner.email } : null,
      rating: ratingMap[s.id] ? ratingMap[s.id].avg : 'N/A',
      totalRatings: ratingMap[s.id] ? ratingMap[s.id].count : 0,
      createdAt: s.createdAt
    }));

    res.json({ stores: result });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
