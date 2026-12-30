import React from 'react';

const DEPARTMENTS = [
  'All',
  'Engineering',
  'AI & Data Science',
  'Product',
  'Design',
  'Human Resources',
  'Finance',
  'Operations',
  'Marketing',
];

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export default function EmployeeList({
  employees,
  loading,
  selectedId,
  search,
  department,
  onSearchChange,
  onDepartmentChange,
  onRefresh,
  onLoadToForm,
  onDelete,
}) {
  return (
    <section className="card">
      <div className="card-header row-between">
        <div>
          <h2>Saved Employees (GET /api/employees)</h2>
          <p className="muted">
            Click <strong>Load in Form</strong> to receive that record via REST API and populate the form.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={onRefresh} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by code, name, email, or role..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <select
          value={department}
          onChange={(e) => onDepartmentChange(e.target.value)}
        >
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept === 'All' ? 'All Departments' : dept}
            </option>
          ))}
        </select>
      </div>

      {loading && employees.length === 0 ? (
        <div className="empty-state">Loading employee records from REST API...</div>
      ) : employees.length === 0 ? (
        <div className="empty-state">
          No employee records found. Fill out the form on the left and click <strong>Save Employee</strong>.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code &amp; ID</th>
                <th>Employee</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const isSelected = String(emp.id) === String(selectedId);
                return (
                  <tr key={emp.id} className={isSelected ? 'row-selected' : ''}>
                    <td>
                      <div className="strong">{emp.employee_code}</div>
                      <div className="sub">ID: {emp.id}</div>
                    </td>
                    <td>
                      <div className="strong">{emp.full_name}</div>
                      <div className="sub">{emp.email}</div>
                      <div className="sub">{emp.phone}</div>
                    </td>
                    <td>
                      <div className="strong">{emp.department}</div>
                      <div className="sub">{emp.designation}</div>
                    </td>
                    <td>
                      <div className="strong">{formatCurrency(emp.salary)}</div>
                      <div className="sub">Joined {emp.joining_date}</div>
                    </td>
                    <td>
                      <span
                        className={`status-badge status-${emp.status
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => onLoadToForm(emp.id)}
                        >
                          Load in Form
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => onDelete(emp.id, emp.full_name)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
