const { initPostgres, closePostgres } = require('./postgres');
const { initMongoDB, closeMongoDB } = require('./mongodb');

function parseCliDbArg() {
  const arg = process.argv.find((item) => item.startsWith('--db='));
  if (!arg) return null;
  return arg.split('=')[1];
}

function getDbMode() {
  const raw = parseCliDbArg() || process.env.DB_MODE || 'postgres';
  const mode = raw.toLowerCase().trim();

  if (mode === 'pg' || mode === 'postgresql' || mode === 'sql') return 'postgres';
  if (mode === 'mongo') return 'mongodb';

  if (mode !== 'postgres' && mode !== 'mongodb') {
    throw new Error(`Unsupported DB_MODE "${raw}". Use "postgres" or "mongodb".`);
  }
  return mode;
}

async function connectDatabase() {
  const mode = getDbMode();
  if (mode === 'mongodb') {
    return initMongoDB();
  }
  return initPostgres();
}

async function closeDatabase() {
  const mode = getDbMode();
  if (mode === 'mongodb') {
    return closeMongoDB();
  }
  return closePostgres();
}

module.exports = { connectDatabase, closeDatabase, getDbMode };
