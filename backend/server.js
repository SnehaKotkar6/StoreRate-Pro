require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const ownerRoutes = require('./routes/owner');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Store Rating Platform API', version: '1.0.0' });
});

const PORT = process.env.PORT || 5000;

db.sequelize.sync({ alter: true })
  .then(async () => {
    const bcrypt = require('bcryptjs');
    const { User } = db;
    const adminExists = await User.findOne({ where: { email: 'admin@ratingplatform.com' } });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await User.create({
        name: 'System Administrator Default',
        email: 'admin@ratingplatform.com',
        password: hashedPassword,
        address: '123 Admin Street, New York, NY 10001',
        role: 'admin'
      });
      console.log('Default admin created: admin@ratingplatform.com / Admin@123');
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Database sync failed:', err);
    process.exit(1);
  });

module.exports = app;
