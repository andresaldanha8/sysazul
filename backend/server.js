
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import db from "./db.js";
const app = express();
const port = 4000;
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Buscar usuário por ID
app.get("/api/users/:id", (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
  res.json(user);
});

// Atualizar usuário
app.put("/api/users/:id", (req, res) => {
  const { name, email, cpf, role, initials, phone, photo } = req.body;
  const stmt = db.prepare(`UPDATE users SET name=?, email=?, cpf=?, role=?, initials=?, phone=?, photo=? WHERE id=?`);
  const result = stmt.run(name, email, cpf, role, initials, phone, photo, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Usuário não encontrado" });
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  res.json(user);
});

// Atualizar família
app.put("/api/families/:id", (req, res) => {
  const id = req.params.id;
  const {
    responsibleName, responsibleBirthDate, responsiblePhoto, responsibleCpf, phone, email, address, neighborhood, city, state, zipCode, familyIncome, householdSize, observations, members
  } = req.body;
  const updatedAt = new Date().toISOString();
  const stmt = db.prepare(`UPDATE families SET responsibleName=?, responsibleBirthDate=?, responsiblePhoto=?, responsibleCpf=?, phone=?, email=?, address=?, neighborhood=?, city=?, state=?, zipCode=?, familyIncome=?, householdSize=?, observations=?, members=?, updatedAt=? WHERE id=?`);
  const result = stmt.run(
    responsibleName, responsibleBirthDate, responsiblePhoto, responsibleCpf, phone, email, address, neighborhood, city, state, zipCode, familyIncome, householdSize, observations, JSON.stringify(members || []), updatedAt, id
  );
  if (result.changes === 0) return res.status(404).json({ error: "Família não encontrada" });
  const family = db.prepare("SELECT * FROM families WHERE id = ?").get(id);
  if (family) family.members = JSON.parse(family.members || "[]");
  res.json(family);
});

// Cadastrar nova família
app.post("/api/families", (req, res) => {
  try {
    const { responsibleName, responsibleBirthDate, responsiblePhoto, responsibleCpf, phone, email, address, neighborhood, city, state, zipCode, familyIncome, householdSize, observations, members } = req.body;
    const id = uuidv4();
    const createdAt = new Date().toISOString();
    // Só gera novo id se não existir, preservando todos os outros campos
    const membersWithId = (members || []).map(member => ({ ...member, id: member.id || uuidv4() }));
    const stmt = db.prepare(`INSERT INTO families (id, responsibleName, responsibleBirthDate, responsiblePhoto, responsibleCpf, phone, email, address, neighborhood, city, state, zipCode, familyIncome, householdSize, observations, members, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    stmt.run(
      id, responsibleName, responsibleBirthDate, responsiblePhoto, responsibleCpf, phone, email, address, neighborhood, city, state, zipCode, familyIncome, householdSize, observations, JSON.stringify(membersWithId), createdAt
    );
    const family = db.prepare("SELECT * FROM families WHERE id = ?").get(id);
    if (family) family.members = JSON.parse(family.members || "[]");
    res.status(201).json(family);
  } catch (error) {
    console.error("Erro ao cadastrar família:", error);
    res.status(500).json({ error: "Erro interno ao cadastrar família", details: error.message });
  }
});

// Listar famílias
app.get("/api/families", (req, res) => {
  const rows = db.prepare("SELECT * FROM families").all();
  const result = rows.map(family => ({ ...family, members: JSON.parse(family.members || "[]") }));
  res.json(result);
});

// Buscar família por ID
app.get("/api/families/:id", (req, res) => {
  const family = db.prepare("SELECT * FROM families WHERE id = ?").get(req.params.id);
  if (!family) return res.status(404).json({ error: "Família não encontrada" });
  family.members = JSON.parse(family.members || "[]");
  res.json(family);
});

// Remover família
app.delete("/api/families/:id", (req, res) => {
  db.prepare("DELETE FROM families WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

app.listen(port, () => {
  console.log(`Backend rodando em http://localhost:${port}`);
});
