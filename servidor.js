const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a la base de datos MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Cambia si tu usuario tiene contraseña
    database: 'arcade_db'
});

// Verifica la conexión
db.connect((err) => {
    if (err) throw err;
    console.log('Conectado a MySQL');
});

// API para guardar puntaje
app.post('/api/puntaje', (req, res) => {
    const { jugador, juego, puntaje } = req.body;
    db.query(
        'INSERT INTO puntajes (jugador, juego, puntaje) VALUES (?, ?, ?)',
        [jugador, juego, puntaje],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.send({ success: true });
        }
    );
});

// API para obtener los puntajes (ranking)
app.get('/api/puntajes', (req, res) => {
    db.query('SELECT * FROM puntajes ORDER BY puntaje DESC LIMIT 50', (err, results) => {
        if (err) return res.status(500).send(err);
        res.send(results);
    });
});

// Inicia el servidor en el puerto 4000
app.listen(4000, () => {
    console.log('Servidor backend en http://localhost:4000');
});