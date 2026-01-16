const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("database.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS agendamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT,
      par TEXT,
      data TEXT,
      hora TEXT,
      local TEXT,
      mostruario TEXT,
      fixo INTEGER
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS participantes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT UNIQUE
    )
  `);
});

// ---- listar participantes ----
app.get("/api/participantes", (req, res) => {
  db.all("SELECT nome FROM participantes ORDER BY nome", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// ---- adicionar participante ----
app.post("/api/participantes", (req, res) => {
  const { nome } = req.body;
  db.run(
    "INSERT OR IGNORE INTO participantes (nome) VALUES (?)",
    [nome],
    () => res.json({ sucesso: true })
  );
});

// ---- listar agendamentos ----
app.get("/api/agendamentos", (req, res) => {
  db.all("SELECT * FROM agendamentos ORDER BY data, hora", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// ---- criar agendamento ----
app.post("/api/agendar", (req, res) => {
  const { nome, par, data, hora, local, mostruario, fixo } = req.body;

  db.get(
    `SELECT * FROM agendamentos 
     WHERE data=? AND hora=? AND mostruario=?`,
    [data, hora, mostruario],
    (err, row) => {
      if (row) {
        return res.json({ erro: "Mostruário já ocupado neste horário." });
      }

      db.run(
        `INSERT INTO agendamentos 
        (nome, par, data, hora, local, mostruario, fixo)
        VALUES (?,?,?,?,?,?,?)`,
        [nome, par, data, hora, local, mostruario, fixo ? 1 : 0],
        () => res.json({ sucesso: true })
      );
    }
  );
});

// ---- cancelar agendamento ----
app.delete("/api/agendamentos/:id", (req, res) => {
  db.run("DELETE FROM agendamentos WHERE id=?", [req.params.id], function () {
    res.json({ sucesso: true });
  });
});

app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
