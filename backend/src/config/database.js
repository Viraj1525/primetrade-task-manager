const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: (msg) => logger.debug(msg),
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      underscored: true,
      timestamps: true,
    },
  }
);

const ensureSeedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return;
  }

  const User = require('../models/User');
  const adminName = process.env.ADMIN_NAME || 'Platform Admin';
  const existingAdmin = await User.findOne({ where: { email: adminEmail } });

  if (existingAdmin) {
    await existingAdmin.update({
      name: adminName,
      password: adminPassword,
      role: 'admin',
      isActive: true,
    });
    logger.info(`Admin user synced for ${adminEmail}.`);
    return;
  }

  await User.create({
    name: adminName,
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
    isActive: true,
  });
  logger.info(`Admin user created for ${adminEmail}.`);
};

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    logger.info('Database synced.');
    await ensureSeedAdmin();
  } catch (error) {
    logger.error('Unable to connect to database:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
