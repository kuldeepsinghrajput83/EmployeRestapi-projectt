const employeeRepo = require('../repositories/employee.repository');
const { getDbMode } = require('../config/db');

const ALLOWED_STATUSES = ['Active', 'On Leave', 'Inactive'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePayload(body) {
  const errors = [];

  const payload = {
    employee_code: String(body.employee_code || '').trim(),
    full_name: String(body.full_name || '').trim(),
    email: String(body.email || '').trim().toLowerCase(),
    phone: String(body.phone || '').trim(),
    department: String(body.department || '').trim(),
    designation: String(body.designation || '').trim(),
    salary: Number(body.salary),
    joining_date: String(body.joining_date || '').trim(),
    status: String(body.status || 'Active').trim(),
  };

  if (!payload.employee_code) errors.push('Employee code is required.');
  if (!payload.full_name) errors.push('Full name is required.');
  if (!payload.email || !EMAIL_REGEX.test(payload.email)) {
    errors.push('A valid email address is required.');
  }
  if (!payload.phone) errors.push('Phone number is required.');
  if (!payload.department) errors.push('Department is required.');
  if (!payload.designation) errors.push('Designation is required.');
  if (Number.isNaN(payload.salary) || payload.salary < 0) {
    errors.push('Salary must be a valid non-negative number.');
  }
  if (!payload.joining_date) errors.push('Joining date is required.');
  if (!ALLOWED_STATUSES.includes(payload.status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
  }

  return { errors, payload };
}

function handleDatabaseError(err, res) {
  if (err.code === '23505' || err.code === 11000) {
    return res.status(409).json({
      success: false,
      database: getDbMode(),
      message: 'An employee with this Employee Code or Email already exists.',
    });
  }

  console.error('[API Error]', err);
  return res.status(500).json({
    success: false,
    database: getDbMode(),
    message: 'Internal server error while processing employee data.',
  });
}

async function getAllEmployees(req, res) {
  try {
    const { search = '', department = '' } = req.query;
    const employees = await employeeRepo.findAll({ search, department });
    return res.status(200).json({
      success: true,
      database: getDbMode(),
      count: employees.length,
      data: employees,
    });
  } catch (err) {
    return handleDatabaseError(err, res);
  }
}

async function getEmployeeById(req, res) {
  try {
    const employee = await employeeRepo.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        database: getDbMode(),
        message: `Employee not found for ID/Code "${req.params.id}".`,
      });
    }
    return res.status(200).json({
      success: true,
      database: getDbMode(),
      message: 'Employee data retrieved successfully.',
      data: employee,
    });
  } catch (err) {
    return handleDatabaseError(err, res);
  }
}

async function createEmployee(req, res) {
  try {
    const { errors, payload } = validatePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        database: getDbMode(),
        message: errors.join(' '),
        errors,
      });
    }

    const created = await employeeRepo.create(payload);
    return res.status(201).json({
      success: true,
      database: getDbMode(),
      message: 'Employee saved and returned successfully.',
      data: created,
    });
  } catch (err) {
    return handleDatabaseError(err, res);
  }
}

async function updateEmployee(req, res) {
  try {
    const { errors, payload } = validatePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        database: getDbMode(),
        message: errors.join(' '),
        errors,
      });
    }

    const updated = await employeeRepo.update(req.params.id, payload);
    if (!updated) {
      return res.status(404).json({
        success: false,
        database: getDbMode(),
        message: `Employee not found for ID "${req.params.id}".`,
      });
    }

    return res.status(200).json({
      success: true,
      database: getDbMode(),
      message: 'Employee updated and returned successfully.',
      data: updated,
    });
  } catch (err) {
    return handleDatabaseError(err, res);
  }
}

async function deleteEmployee(req, res) {
  try {
    const deleted = await employeeRepo.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        database: getDbMode(),
        message: `Employee not found for ID "${req.params.id}".`,
      });
    }

    return res.status(200).json({
      success: true,
      database: getDbMode(),
      message: 'Employee deleted successfully.',
      data: deleted,
    });
  } catch (err) {
    return handleDatabaseError(err, res);
  }
}

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
