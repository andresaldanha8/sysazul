// Inicialização do banco SQLite para persistência das famílias
import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'families.db');
const db = new Database(dbPath);

// Cria a tabela de famílias se não existir
// (members será salvo como JSON string)
db.exec(`
CREATE TABLE IF NOT EXISTS families (
  id TEXT PRIMARY KEY,
  responsibleName TEXT,
  responsibleCpf TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  neighborhood TEXT,
  city TEXT,
  state TEXT,
  zipCode TEXT,
  familyIncome TEXT,
  householdSize INTEGER,
  observations TEXT,
  members TEXT,
  createdAt TEXT,
  updatedAt TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  cpf TEXT,
  role TEXT,
  initials TEXT,
  phone TEXT,
  photo TEXT
);
`);

export default db;
