const { Pool, Client } = require('pg');

let pool = null;

function getSslConfig() {
  return String(process.env.DATABASE_SSL || 'false').toLowerCase() === 'true'
    ? { rejectUnauthorized: false }
    : false;
}

function getConnectionDetails() {
  const ssl = getSslConfig();

  if (process.env.DATABASE_URL) {
    const parsed = new URL(process.env.DATABASE_URL);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 5432),
      user: decodeURIComponent(parsed.username || 'postgres'),
      password: decodeURIComponent(parsed.password || ''),
      database: parsed.pathname.replace(/^\//, '') || 'employee_db',
      ssl,
      useUrl: true,
    };
  }

  return {
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    database: process.env.PGDATABASE || 'employee_db',
    ssl,
    useUrl: false,
  };
}

async function ensureDatabaseExists() {
  const details = getConnectionDetails();

  // Only attempt auto-creation when pointing to a local/standard Postgres server
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(details.database)) {
    throw new Error(`Invalid PostgreSQL database name: "${details.database}"`);
  }

  const adminClient = new Client({
    host: details.host,
    port: details.port,
    user: details.user,
    password: details.password,
    database: 'postgres',
    ssl: details.ssl,
  });

  try {
    await adminClient.connect();
    const existsResult = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [details.database]
    );

    if (existsResult.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE "${details.database}"`);
      console.log(`[PostgreSQL] Created database "${details.database}".`);
    }
  } catch (err) {
    // If maintenance DB is restricted (e.g., managed cloud Postgres), log warning and continue
    if (err.code === '28P01') {
      throw new Error(
        'PostgreSQL password authentication failed (28P01). Check PGUSER and PGPASSWORD in backend/.env.'
      );
    }
    console.warn(`[PostgreSQL] Skipped auto database check: ${err.message}`);
  } finally {
    await adminClient.end().catch(() => {});
  }
}

function getPool() {
  if (!pool) {
    const details = getConnectionDetails();
    const config = details.useUrl
      ? { connectionString: process.env.DATABASE_URL, ssl: details.ssl }
      : {
          host: details.host,
          port: details.port,
          user: details.user,
          password: details.password,
          database: details.database,
          ssl: details.ssl,
        };

    pool = new Pool(config);
  }
  return pool;
}

async function initPostgres() {
  await ensureDatabaseExists();

  const db = getPool();
  await db.query('SELECT 1');

  await db.query(`
    CREATE TABLE IF NOT EXISTS employees (
      id SERIAL PRIMARY KEY,
      employee_code VARCHAR(30) UNIQUE NOT NULL,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(160) UNIQUE NOT NULL,
      phone VARCHAR(30) NOT NULL,
      department VARCHAR(80) NOT NULL,
      designation VARCHAR(100) NOT NULL,
      salary NUMERIC(12, 2) NOT NULL CHECK (salary >= 0),
      joining_date DATE NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'On Leave', 'Inactive')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query('CREATE INDEX IF NOT EXISTS idx_employees_department ON employees (department);');
  await db.query('CREATE INDEX IF NOT EXISTS idx_employees_email ON employees (email);');
  await db.query('CREATE INDEX IF NOT EXISTS idx_employees_code ON employees (employee_code);');

  const details = getConnectionDetails();
  console.log(`[DB] Connected to PostgreSQL database "${details.database}" and verified employees table.`);
  return db;
}

async function closePostgres() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = { getPool, initPostgres, closePostgres };
