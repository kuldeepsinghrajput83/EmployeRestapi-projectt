import React, { useState } from 'react';

const DEPARTMENTS = [
  'Engineering',
  'AI & Data Science',
  'Product',
  'Design',
  'Human Resources',
  'Finance',
  'Operations',
  'Marketing',
];

const STATUSES = ['Active', 'On Leave', 'Inactive'];

export default function EmployeeForm({
  formData,
  editingId,
  submitting,
  fetchingById,
  onChange,
  onSubmit,
  onReset,
  onFetchById,
}) {
  const [lookupId, setLookupId] = useState('');

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    onFetchById(lookupId.trim());
  };

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <span className={`mode-pill ${editingId ? 'mode-edit' : 'mode-create'}`}>
            {editingId ? `Editing Record #${editingId} (PUT)` : 'New Employee (POST)'}
          </span>
          <h2>Employee Information Form</h2>
          <p className="muted">
            Submit data to the REST API or fetch an existing employee back into this form.
          </p>
        </div>
      </div>

      {/* Receive by DB ID or Employee Code directly onto the Form */}
      <form className="lookup-bar" onSubmit={handleLookupSubmit}>
        <input
          type="text"
          placeholder="Enter DB ID or Employee Code (e.g. 1 or EMP-101)..."
          value={lookupId}
          onChange={(e) => setLookupId(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-secondary"
          disabled={fetchingById || !lookupId.trim()}
        >
          {fetchingById ? 'Fetching...' : 'Fetch to Form (GET)'}
        </button>
      </form>

      <form className="employee-form" onSubmit={onSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Employee Code *</span>
            <input
              type="text"
              name="employee_code"
              placeholder="EMP-101"
              value={formData.employee_code}
              onChange={onChange}
              required
            />
          </label>

          <label className="field">
            <span>Full Name *</span>
            <input
              type="text"
              name="full_name"
              placeholder="Aarav Sharma"
              value={formData.full_name}
              onChange={onChange}
              required
            />
          </label>

          <label className="field">
            <span>Email Address *</span>
            <input
              type="email"
              name="email"
              placeholder="aarav.sharma@company.com"
              value={formData.email}
              onChange={onChange}
              required
            />
          </label>

          <label className="field">
            <span>Phone Number *</span>
            <input
              type="tel"
              name="phone"
              placeholder="+91 9876543210"
              value={formData.phone}
              onChange={onChange}
              required
            />
          </label>

          <label className="field">
            <span>Department *</span>
            <select
              name="department"
              value={formData.department}
              onChange={onChange}
              required
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Designation / Role *</span>
            <input
              type="text"
              name="designation"
              placeholder="Software Engineer"
              value={formData.designation}
              onChange={onChange}
              required
            />
          </label>

          <label className="field">
            <span>Monthly Salary (₹) *</span>
            <input
              type="number"
              name="salary"
              min="0"
              step="0.01"
              placeholder="75000"
              value={formData.salary}
              onChange={onChange}
              required
            />
          </label>

          <label className="field">
            <span>Joining Date *</span>
            <input
              type="date"
              name="joining_date"
              value={formData.joining_date}
              onChange={onChange}
              required
            />
          </label>

          <label className="field field-full">
            <span>Employment Status *</span>
            <select name="status" value={formData.status} onChange={onChange}>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Sending to API...'
              : editingId
              ? 'Update Employee (PUT)'
              : 'Save Employee (POST)'}
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setLookupId('');
              onReset();
            }}
            disabled={submitting}
          >
            {editingId ? 'Cancel Edit / New Form' : 'Reset Form'}
          </button>
        </div>
      </form>
    </section>
  );
}
