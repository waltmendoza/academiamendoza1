const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

let pool;

function createPool() {
  const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (connectionUrl) {
    return mysql.createPool(connectionUrl);
  }

  return mysql.createPool({
    host: process.env.MYSQLHOST || process.env.MYSQL_HOST || "127.0.0.1",
    user: process.env.MYSQLUSER || process.env.MYSQL_USER || "root",
    password: process.env.MYSQLPASSWORD || process.env.MYSQL_PASSWORD || "",
    database: process.env.MYSQLDATABASE || process.env.MYSQL_DATABASE || "academia",
    port: Number(process.env.MYSQLPORT || process.env.MYSQL_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10,
    charset: "utf8mb4"
  });
}

async function prepararBase() {
  pool = createPool();
  const connection = await pool.getConnection();
  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS academia (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS datos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombres VARCHAR(150) NOT NULL,
        direction VARCHAR(255) NOT NULL,
        correo VARCHAR(150) NOT NULL,
        comentarios TEXT,
        fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log("Tablas academia y datos listas.");
  } finally {
    connection.release();
  }
}

app.get("/health", (req, res) => res.status(200).send("OK"));

app.post("/login", async (req, res) => {
  try {
    const usuario = (req.body.usuario || "").trim();
    const password = req.body.password || "";
    const [rows] = await pool.execute(
      "SELECT id FROM academia WHERE usuario = ? AND password = ? LIMIT 1",
      [usuario, password]
    );

    if (rows.length === 1) return res.redirect("/pagina.html");
    return res.redirect("/login.html?error=1");
  } catch (error) {
    console.error("Error en login:", error.message);
    return res.status(500).send("No se pudo iniciar sesión. Revisa la conexión con la base de datos.");
  }
});

app.post("/envio", async (req, res) => {
  try {
    const nombres = (req.body.nombres || "").trim();
    const direccion = (req.body.direction || "").trim();
    const correo = (req.body.correo || "").trim();
    const comentarios = (req.body.comentarios || "").trim();

    if (!nombres || !direccion || !correo) {
      return res.status(400).send("Completa nombres, dirección y correo.");
    }

    await pool.execute(
      "INSERT INTO datos (nombres, direction, correo, comentarios) VALUES (?, ?, ?, ?)",
      [nombres, direccion, correo, comentarios]
    );
    return res.send("Datos enviados correctamente. <a href='/contactos.html'>Volver</a>");
  } catch (error) {
    console.error("Error guardando contacto:", error.message);
    return res.status(500).send("No se pudieron guardar los datos. Revisa la conexión con la base de datos.");
  }
});

app.use(express.static(path.join(__dirname)));

async function iniciar() {
  try {
    await prepararBase();
  } catch (error) {
    console.error("No se pudo conectar a MySQL al iniciar:", error.message);
    console.error("El servidor web se iniciará, pero los formularios necesitan la base de datos.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Aplicación ejecutándose en el puerto ${PORT}`);
  });
}

iniciar();
