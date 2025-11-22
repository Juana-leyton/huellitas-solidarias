// init_db.js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./db.sqlite');

db.serialize(() => {
  // Usuarios
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT UNIQUE NOT NULL,
    rol TEXT NOT NULL DEFAULT 'adoptante',
    created_at TEXT DEFAULT (datetime('now'))
  );`);

  // Refugios
  db.run(`CREATE TABLE IF NOT EXISTS refugios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    direccion TEXT,
    lat REAL,
    lng REAL,
    contacto TEXT
  );`);

  // Animales
  db.run(`CREATE TABLE IF NOT EXISTS mascotas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT,
    especie TEXT,
    edad TEXT,
    salud TEXT,
    foto_url TEXT,
    estado TEXT DEFAULT 'disponible',
    refuge_id INTEGER,
    lat REAL,
    lng REAL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(refuge_id) REFERENCES refugios(id)
  );`);

  // Adopciones
  db.run(`CREATE TABLE IF NOT EXISTS adoptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    animal_id INTEGER,
    message TEXT,
    estado TEXT DEFAULT 'pendiente',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES usuarios(id),
    FOREIGN KEY(animal_id) REFERENCES mascotas(id)
  );`);

  // Datos de ejemplo: refugios
  db.run(`INSERT OR IGNORE INTO refugios (id, nombre, direccion, lat, lng, contacto)
    VALUES
    (1, 'Refugio La Patita', 'Calle 10 #5-20', 4.653, -74.099, '311-555-0101'),
    (2, 'Casa Huellitas', 'Carrera 18 #45-30', 4.662, -74.090, '310-555-0202'),
	(3, 'Peluditos', 'Carrera 125 #41-01', 4.662, -74.090, '311-585-0112'),
	(4, 'Patitas Cortas', 'Calle 12 #52-12', 4.662, -74.090, '305-897-4812');`);

  // Usuarios de ejemplo
  db.run(`INSERT OR IGNORE INTO usuarios (id, nombre, correo, rol)
    VALUES
    (1, 'Juana Leyton', 'juana.leyton@gmail.com', 'adoptante'),
    (2, 'Refugio Giovanny', 'refugioGiovanny@outlook.com', 'refugio');`);

  // Animales de ejemplo
  db.run(`INSERT OR IGNORE INTO mascotas (id, nombre, especie, edad, salud, foto_url, estado, refuge_id, lat, lng)
    VALUES
    (1, 'Luna', 'Perro', '2 años', 'Vacunado', 'http://localhost:3000/images/mascotas/Luna.jpg', 'disponible', 1, 4.6531, -74.0989),
    (2, 'Apolo', 'Gato', '1 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Apolo.jpeg', 'disponible', 2, 4.6622, -74.0901),
	(3, 'Peluchin', 'Perro', '3 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Peluchin.jpg', 'disponible', 3, 4.6622, -74.0901),
	(4, 'Burro', 'Perro', '1 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Burro.jpg', 'disponible', 1, 4.6622, -74.0901),
	(5, 'Roberta', 'Gato', '4 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Roberta.jpg', 'disponible', 4, 4.6622, -74.0901),
	(6, 'Sasha', 'Gato', '2 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Sasha.jpg', 'disponible', 3, 4.6622, -74.0901),
	(7, 'Pelusa', 'Gato', '1 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Pelusa.jpg', 'disponible', 2, 4.6622, -74.0901),
	(8, 'Titan', 'Perro', '5 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Titan.jpeg', 'disponible', 4, 4.6622, -74.0901),
	(9, 'Theo', 'Gato', '1 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Theo.jpg', 'disponible', 1, 4.6622, -74.0901),
	(10, 'Chandoso', 'Perro', '7 año', 'Vacunado', 'http://localhost:3000/images/mascotas/Chandoso.jpg', 'disponible', 2, 4.6622, -74.0901);`);

  console.log('Base de datos inicializada y lista.');
});

db.close();
