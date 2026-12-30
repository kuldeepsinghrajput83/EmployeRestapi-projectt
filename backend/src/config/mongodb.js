const mongoose = require('mongoose');
const EmployeeModel = require('../models/employee.model');

async function initMongoDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/employee_db';
  await mongoose.connect(uri);
  // Ensure collection and unique indexes are initialized immediately
  await EmployeeModel.init();
  console.log(`[DB] Connected to MongoDB (${mongoose.connection.name}) and verified Employee collection.`);
  return mongoose.connection;
}

async function closeMongoDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { initMongoDB, closeMongoDB };
