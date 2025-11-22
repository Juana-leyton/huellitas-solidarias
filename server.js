// server.js
const multer = require('multer');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads'); // carpeta donde se guardan las imágenes
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + file.originalname;
    cb(null, unique);
  }
});

const upload = multer({ storage: storage });

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const db = new sqlite3.Database('./db.sqlite');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ------------------------------------------------------------------------
// API
// ------------------------------------------------------------------------

// Obtener todas las mascotas
app.get('/api/mascotas', (req, res) => {
  db.all(
    `SELECT m.*, r.nombre AS refugio_nombre, r.direccion AS refugio_direccion
     FROM mascotas m
     LEFT JOIN refugios r ON m.refuge_id = r.id`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Obtener una sola mascota
app.get('/api/mascotas/:id', (req, res) => {
  db.get(
    `SELECT m.*, r.nombre AS refugio_nombre, r.direccion AS refugio_direccion
     FROM mascotas m
     LEFT JOIN refugios r ON m.refuge_id = r.id
     WHERE m.id = ?`,
    [req.params.id],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: 'Mascota no encontrada' });
      res.json(row);
    }
  );
});

app.post('/api/upload', upload.single('foto'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No se subió ningún archivo" });
  }

  const url = '/uploads/' + req.file.filename;
  res.json({ url });
});

// Crear mascota (panel refugio)
app.post('/api/mascotas', (req, res) => {
  const { nombre, especie, edad, salud, foto_url, refuge_id, lat, lng } = req.body;

  db.run(
    `INSERT INTO mascotas (nombre, especie, edad, salud, foto_url, refuge_id, lat, lng)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [nombre, especie, edad, salud, foto_url, refuge_id, lat, lng],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      db.get(`SELECT * FROM mascotas WHERE id = ?`, [this.lastID], (e, row) => {
        if (e) return res.status(500).json({ error: e.message });
        res.status(201).json(row);
      });
    }
  );
});

// Obtener refugios
app.get('/api/refugios', (req, res) => {
  db.all(`SELECT * FROM refugios`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Crear usuario
app.post('/api/usuarios', (req, res) => {
  const { nombre, correo, rol } = req.body;

  db.run(
    `INSERT INTO usuarios (nombre, correo, rol)
     VALUES (?, ?, ?)`,
    [nombre, correo, rol || 'adoptante'],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      db.get(`SELECT * FROM usuarios WHERE id = ?`, [this.lastID], (e, row) => {
        if (e) return res.status(500).json({ error: e.message });
        res.status(201).json(row);
      });
    }
  );
});

// Crear solicitud de adopción
app.post('/api/adoptions', (req, res) => {
  const { user_id, animal_id, message } = req.body;

  db.run(
    `INSERT INTO adoptions (user_id, animal_id, message)
     VALUES (?, ?, ?)`,
    [user_id, animal_id, message],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      db.get(`SELECT * FROM adoptions WHERE id = ?`, [this.lastID], (e, row) => {
        if (e) return res.status(500).json({ error: e.message });
        res.status(201).json(row);
      });
    }
  );
});

// Listar adopciones
// Listar adopciones
app.get('/api/adoptions', (req, res) => {
  db.all(
    `SELECT 
        a.*, 
        u.nombre AS usuario_nombre, 
        m.nombre AS mascota_nombre,
        m.foto_url AS mascota_foto,
        m.especie AS mascota_especie,
        m.edad AS mascota_edad
     FROM adoptions a
     LEFT JOIN usuarios u ON a.user_id = u.id
     LEFT JOIN mascotas m ON a.animal_id = m.id`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Cambiar estado adopción
app.patch('/api/adoptions/:id', (req, res) => {
  const { estado } = req.body;

  db.run(
    `UPDATE adoptions SET estado = ? WHERE id = ?`,
    [estado, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ actualizado: true });
    }
  );
});

// ------------------------------------------------------------------------

// Salud
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Iniciar servidor
const PORT = 3000;
// Servir frontend
app.use('/', express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
