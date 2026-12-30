const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const { getPool } = require('../config/postgres');
const EmployeeModel = require('../models/employee.model');

function formatDateOnly(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.slice(0, 10);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value);
}

function normalizePostgresRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    employee_code: row.employee_code,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    department: row.department,
    designation: row.designation,
    salary: Number(row.salary),
    joining_date: formatDateOnly(row.joining_date),
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function normalizeMongoDoc(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(obj._id),
    employee_code: obj.employee_code,
    full_name: obj.full_name,
    email: obj.email,
    phone: obj.phone,
    department: obj.department,
    designation: obj.designation,
    salary: Number(obj.salary),
    joining_date: formatDateOnly(obj.joining_date),
    status: obj.status,
    created_at: obj.created_at,
    updated_at: obj.updated_at,
  };
}

async function findAll({ search = '', department = '' } = {}) {
  const mode = getDbMode();

  if (mode === 'mongodb') {
    const query = {};
    if (department && department !== 'All') {
      query.department = department;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { employee_code: regex },
        { full_name: regex },
        { email: regex },
        { designation: regex },
        { department: regex },
      ];
    }
    const docs = await EmployeeModel.find(query).sort({ created_at: -1 });
    return docs.map(normalizeMongoDoc);
  }

  // PostgreSQL
  const pool = getPool();
  const conditions = [];
  const values = [];

  if (department && department !== 'All') {
    values.push(department);
    conditions.push(`department = $${values.length}`);
  }

  if (search.trim()) {
    values.push(`%${search.trim()}%`);
    const idx = values.length;
    conditions.push(
      `(employee_code ILIKE $${idx} OR full_name ILIKE $${idx} OR email ILIKE $${idx} OR designation ILIKE $${idx} OR department ILIKE $${idx})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM employees ${whereClause} ORDER BY id DESC`;
  const result = await pool.query(sql, values);
  return result.rows.map(normalizePostgresRow);
}

async function findById(id) {
  const mode = getDbMode();
  const trimmed = String(id || '').trim();

  if (mode === 'mongodb') {
    if (mongoose.Types.ObjectId.isValid(trimmed)) {
      const doc = await EmployeeModel.findById(trimmed);
      if (doc) return normalizeMongoDoc(doc);
    }
    const byCode = await EmployeeModel.findOne({ employee_code: trimmed });
    return normalizeMongoDoc(byCode);
  }

  // PostgreSQL
  const pool = getPool();
  const numericId = Number(trimmed);
  if (Number.isInteger(numericId) && numericId > 0) {
    const result = await pool.query('SELECT * FROM employees WHERE id = $1', [numericId]);
    if (result.rows[0]) return normalizePostgresRow(result.rows[0]);
  }

  const byCode = await pool.query(
    'SELECT * FROM employees WHERE UPPER(employee_code) = UPPER($1)',
    [trimmed]
  );
  return normalizePostgresRow(byCode.rows[0]);
}

async function create(payload) {
  const mode = getDbMode();

  if (mode === 'mongodb') {
    const doc = await EmployeeModel.create(payload);
    return normalizeMongoDoc(doc);
  }

  // PostgreSQL
  const pool = getPool();
  const sql = `
    INSERT INTO employees (
      employee_code, full_name, email, phone,
      department, designation, salary, joining_date, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *;
  `;
  const values = [
    payload.employee_code,
    payload.full_name,
    payload.email,
    payload.phone,
    payload.department,
    payload.designation,
    payload.salary,
    payload.joining_date,
    payload.status,
  ];
  const result = await pool.query(sql, values);
  return normalizePostgresRow(result.rows[0]);
}

async function update(id, payload) {
  const mode = getDbMode();

  if (mode === 'mongodb') {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await EmployeeModel.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true, runValidators: true }
    );
    return normalizeMongoDoc(doc);
  }

  // PostgreSQL
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  const pool = getPool();
  const sql = `
    UPDATE employees
    SET
      employee_code = $1,
      full_name = $2,
      email = $3,
      phone = $4,
      department = $5,
      designation = $6,
      salary = $7,
      joining_date = $8,
      status = $9,
      updated_at = NOW()
    WHERE id = $10
    RETURNING *;
  `;
  const values = [
    payload.employee_code,
    payload.full_name,
    payload.email,
    payload.phone,
    payload.department,
    payload.designation,
    payload.salary,
    payload.joining_date,
    payload.status,
    numericId,
  ];
  const result = await pool.query(sql, values);
  return normalizePostgresRow(result.rows[0]);
}

async function remove(id) {
  const mode = getDbMode();

  if (mode === 'mongodb') {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await EmployeeModel.findByIdAndDelete(id);
    return normalizeMongoDoc(doc);
  }

  // PostgreSQL
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  const pool = getPool();
  const result = await pool.query('DELETE FROM employees WHERE id = $1 RETURNING *', [numericId]);
  return normalizePostgresRow(result.rows[0]);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
