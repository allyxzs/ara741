// app-vulneravel.js — exemplo FICTÍCIO para a demo do ARA 741.
// Não use nada disto em produção; é um museu de erros clássicos.
const express = require("express");
const crypto = require("crypto");
const { exec } = require("child_process");

const apiKey = "sk-ficticia-1234567890abcdef";
const app = express();

app.get("/usuario", (req, res) => {
  const sql = "SELECT * FROM usuarios WHERE id = " + req.query.id;
  db.query(sql, (e, linhas) => res.json(linhas));
});

app.get("/busca", (req, res) => {
  res.send("<h1>Resultados para " + req.query.q + "</h1>");
  document.getElementById("saida").innerHTML = req.query.q;
});

app.get("/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (e, saida) => res.send(saida));
});

app.post("/calcular", (req, res) => {
  res.json({ resultado: eval(req.body.expressao) });
});

function tokenDeSessao() { return Math.random().toString(36).slice(2); }

function hashSenha(senha) {
  return crypto.createHash("md5").update(senha).digest("hex");
}

const agente = new https.Agent({ rejectUnauthorized: false });
app.use(cors({ origin: "*" }));
