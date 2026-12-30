import React, { useCallback, useEffect, useState } from 'react';
import EmployeeForm from './components/EmployeeForm';
import EmployeeList from './components/EmployeeList';
import ApiResponsePanel from './components/ApiResponsePanel';
import {
  checkHealth,
  createEmployee,
  deleteEmployee,
  fetchEmployeeById,
  fetchEmployees,
  updateEmployee,
} from './services/employeeApi';

const EMPTY_FORM = {
  employee_code: '',
  full_name: '',
  email: '',
  phone: '',
  department: 'Engineering',
  designation: '',
  salary: '',
  joining_date: new Date().toISOString().slice(0, 10),
  status: 'Active',
};

export default function App() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');

  const [loadingList, setLoadingList] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fetchingById, setFetchingById] = useState(false);

  const [serverHealth, setServerHealth] = useState(null);
  const [notice, setNotice] = useState(null);
  const [lastApiLog, setLastApiLog] = useState(null);

  const showNotice = (type, text) => {
    setNotice({ type, text });
  };

  const loadEmployees = useCallback(
    async (customSearch = search, customDept = department) => {
      setLoadingList(true);
      try {
        const { data, meta } = await fetchEmployees({
          search: customSearch,
          department: customDept,
        });
        setEmployees(data.data || []);
        setLastApiLog(meta);
      } catch (err) {
        if (err.meta) setLastApiLog(err.meta);
        showNotice('error', err.message || 'Could not reach the REST API server.');
      } finally {
        setLoadingList(false);
      }
    },
    [search, department]
  );

  useEffect(() => {
    checkHealth()
      .then(({ data }) => setServerHealth(data))
      .catch(() => setServerHealth({ status: 'offline' }));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEmployees(search, department);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, department, loadEmployees]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const populateForm = (employee) => {
    setFormData({
      employee_code: employee.employee_code || '',
      full_name: employee.full_name || '',
      email: employee.email || '',
      phone: employee.phone || '',
      department: employee.department || 'Engineering',
      designation: employee.designation || '',
      salary: employee.salary !== undefined ? String(employee.salary) : '',
      joining_date: employee.joining_date || '',
      status: employee.status || 'Active',
    });
    setEditingId(employee.id);
  };

  const handleReset = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
  };

  // SEND data to REST API (POST or PUT) and display returned data back on the form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);

    try {
      const payload = {
        ...formData,
        salary: Number(formData.salary),
      };

      const result = editingId
        ? await updateEmployee(editingId, payload)
        : await createEmployee(payload);

      const savedEmployee = result.data.data;
      setLastApiLog(result.meta);

      // Populate form with returned database record
      populateForm(savedEmployee);

      showNotice(
        'success',
        editingId
          ? `Employee "${savedEmployee.full_name}" updated via PUT and returned to form.`
          : `Employee "${savedEmployee.full_name}" saved (ID: ${savedEmployee.id}) via POST and returned to form.`
      );

      const listResult = await fetchEmployees({ search, department });
      setEmployees(listResult.data.data || []);
    } catch (err) {
      if (err.meta) setLastApiLog(err.meta);
      showNotice('error', err.message || 'Failed to save employee data.');
    } finally {
      setSubmitting(false);
    }
  };

  // RECEIVE single employee via REST API (GET /api/employees/:id) and show it on the form
  const handleFetchToForm = async (idOrCode) => {
    setFetchingById(true);
    setNotice(null);
    try {
      const { data, meta } = await fetchEmployeeById(idOrCode);
      setLastApiLog(meta);
      populateForm(data.data);
      showNotice(
        'success',
        `Loaded "${data.data.full_name}" (${data.data.employee_code}) from REST API onto the form.`
      );
    } catch (err) {
      if (err.meta) setLastApiLog(err.meta);
      showNotice('error', err.message || 'Employee not found.');
    } finally {
      setFetchingById(false);
    }
  };

  const handleDelete = async (id, fullName) => {
    const confirmed = window.confirm(`Delete employee "${fullName}" (ID: ${id})?`);
    if (!confirmed) return;

    setNotice(null);
    try {
      const { meta } = await deleteEmployee(id);
      setLastApiLog(meta);

      if (String(editingId) === String(id)) {
        handleReset();
      }
      showNotice('success', `Employee "${fullName}" deleted.`);

      const listResult = await fetchEmployees({ search, department });
      setEmployees(listResult.data.data || []);
    } catch (err) {
      if (err.meta) setLastApiLog(err.meta);
      showNotice('error', err.message || 'Failed to delete employee.');
    }
  };

  const dbLabel =
    serverHealth?.database === 'mongodb'
      ? 'MongoDB'
      : serverHealth?.database === 'postgres'
      ? 'PostgreSQL'
      : 'DB';

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>Employee REST API Portal</h1>
          <p className="muted">
            React.js Frontend &bull; Node.js + Express REST API &bull; PostgreSQL &amp; MongoDB Ready
          </p>
        </div>

        <div className="health-pill">
          <span
            className={`dot ${serverHealth?.status === 'ok' ? 'dot-online' : 'dot-offline'}`}
          />
          {serverHealth?.status === 'ok'
            ? `API Online • ${dbLabel}`
            : 'API Offline — Start backend on :5000'}
        </div>
      </header>

      {notice && (
        <div className={`alert alert-${notice.type}`} role="alert">
          <span>{notice.text}</span>
          <button className="alert-close" onClick={() => setNotice(null)}>
            &times;
          </button>
        </div>
      )}

      <main className="layout-grid">
        <EmployeeForm
          formData={formData}
          editingId={editingId}
          submitting={submitting}
          fetchingById={fetchingById}
          onChange={handleFieldChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
          onFetchById={handleFetchToForm}
        />

        <div className="right-column">
          <EmployeeList
            employees={employees}
            loading={loadingList}
            selectedId={editingId}
            search={search}
            department={department}
            onSearchChange={setSearch}
            onDepartmentChange={setDepartment}
            onRefresh={() => loadEmployees(search, department)}
            onLoadToForm={handleFetchToForm}
            onDelete={handleDelete}
          />

          <ApiResponsePanel lastApiLog={lastApiLog} />
        </div>
      </main>
    </div>
  );
}
