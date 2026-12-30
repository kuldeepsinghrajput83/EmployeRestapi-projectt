require('dotenv').config();
const { connectDatabase, closeDatabase, getDbMode } = require('../config/db');
const employeeRepo = require('../repositories/employee.repository');

const SAMPLE_EMPLOYEES = [
  {
    employee_code: 'EMP-101',
    full_name: 'Aarav Sharma',
    email: 'aarav.sharma@company.com',
    phone: '+91 9876543210',
    department: 'Engineering',
    designation: 'Full Stack Developer',
    salary: 85000,
    joining_date: '2026-01-15',
    status: 'Active',
  },
  {
    employee_code: 'EMP-102',
    full_name: 'Priya Verma',
    email: 'priya.verma@company.com',
    phone: '+91 9826012345',
    department: 'AI & Data Science',
    designation: 'ML Engineer',
    salary: 95000,
    joining_date: '2026-02-10',
    status: 'Active',
  },
  {
    employee_code: 'EMP-103',
    full_name: 'Rohan Patel',
    email: 'rohan.patel@company.com',
    phone: '+91 9755098765',
    department: 'Product',
    designation: 'Product Analyst',
    salary: 72000,
    joining_date: '2026-03-01',
    status: 'On Leave',
  },
];

async function runSeed() {
  try {
    await connectDatabase();
    const mode = getDbMode();
    let inserted = 0;

    for (const emp of SAMPLE_EMPLOYEES) {
      const existing = await employeeRepo.findById(emp.employee_code);
      if (existing) {
        console.log(`[Seed] Skipping ${emp.employee_code} (already exists).`);
        continue;
      }
      await employeeRepo.create(emp);
      inserted += 1;
      console.log(`[Seed] Inserted ${emp.employee_code} - ${emp.full_name}`);
    }

    console.log(`[Seed] Done on ${mode.toUpperCase()}. Added ${inserted} employee(s).`);
  } catch (err) {
    console.error('[Seed Error]', err.message);
    process.exitCode = 1;
  } finally {
    await closeDatabase();
  }
}

runSeed();
