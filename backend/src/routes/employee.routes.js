const express = require('express');
const controller = require('../controllers/employee.controller');

const router = express.Router();

// Receive all employees
router.get('/', controller.getAllEmployees);

// Receive single employee by DB ID or employee_code (to display back on the form)
router.get('/:id', controller.getEmployeeById);

// Send new employee data from form
router.post('/', controller.createEmployee);

// Send updated employee data from form
router.put('/:id', controller.updateEmployee);

// Delete employee
router.delete('/:id', controller.deleteEmployee);

module.exports = router;
