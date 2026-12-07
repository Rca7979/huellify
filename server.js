const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'huellify_secreto_tfg_2026';

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a la base de datos MySQL en XAMPP
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Por defecto en XAMPP está vacía
    database: 'huellify'
});

db.connect(err => {
    if (err) {
        console.error('Error conectando a MySQL:', err.message);
        return;
    }
    console.log('Conectado correctamente a la base de datos MySQL (huellify)');
});

// Middleware para verificar el token JWT y el rol
function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Acceso denegado. Token requerido.' });

    jwt.verify(token, JWT_SECRET, (err, usuario) => {
        if (err) return res.status(403).json({ error: 'Token inválido o expirado.' });
        req.usuario = usuario;
        next();
    });
}

// 1. REGISTRO DE USUARIOS
app.post('/api/registro', async (req, res) => {
    const { nombre, email, password, rol } = req.body;
    if (!nombre || !email || !password) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }
    try {
        const hash = await bcrypt.hash(password, 10);
        const rolAsignado = ['adoptante', 'protectora', 'admin'].includes(rol) ? rol : 'adoptante';
        const sql = 'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)';
        db.query(sql, [nombre, email, hash, rolAsignado], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: 'Ese correo ya está registrado.' });
                }
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ mensaje: 'Usuario registrado correctamente', id: result.insertId });
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al encriptar la contraseña' });
    }
});

// 2. INICIO DE SESIÓN (LOGIN)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT * FROM usuarios WHERE email = ?';
    db.query(sql, [email], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ error: 'Usuario no encontrado.' });

        const usuario = results[0];
        const passwordValida = await bcrypt.compare(password, usuario.password);
        if (!passwordValida) return res.status(401).json({ error: 'Contraseña incorrecta.' });

        const token = jwt.sign(
            { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol },
            JWT_SECRET,
            { expiresIn: '4h' }
        );
        res.json({
            mensaje: 'Login correcto',
            token,
            usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
        });
    });
});

// 3. OBTENER CATÁLOGO DE ANIMALES (Público)
app.get('/api/animales', (req, res) => {
    const sql = `
        SELECT a.*, u.nombre AS protectora_nombre 
        FROM animales a 
        JOIN usuarios u ON a.protectora_id = u.id 
        ORDER BY a.creado_en DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 4. CREAR FICHA DE ANIMAL (Solo Protectora o Admin)
app.post('/api/animales', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'protectora' && req.usuario.rol !== 'admin') {
        return res.status(403).json({ error: 'Solo las protectoras o administradores pueden publicar animales.' });
    }
    const { nombre, especie, edad, tamano, descripcion } = req.body;
    const sql = 'INSERT INTO animales (nombre, especie, edad, tamano, descripcion, protectora_id) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [nombre, especie, edad, tamano, descripcion, req.usuario.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ mensaje: 'Animal publicado correctamente', id: result.insertId });
    });
});

// 5. EDITAR FICHA DE ANIMAL (Solo Protectora o Admin)
app.put('/api/animales/:id', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'protectora' && req.usuario.rol !== 'admin') {
        return res.status(403).json({ error: 'No tienes permiso para editar fichas.' });
    }
    const { nombre, especie, edad, tamano, descripcion, estado } = req.body;
    const sql = 'UPDATE animales SET nombre=?, especie=?, edad=?, tamano=?, descripcion=?, estado=? WHERE id=?';
    db.query(sql, [nombre, especie, edad, tamano, descripcion, estado, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: 'Ficha actualizada correctamente' });
    });
});

// 6. ELIMINAR FICHA DE ANIMAL (Solo Protectora o Admin)
app.delete('/api/animales/:id', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'protectora' && req.usuario.rol !== 'admin') {
        return res.status(403).json({ error: 'No tienes permiso para eliminar fichas.' });
    }
    const sql = 'DELETE FROM animales WHERE id = ?';
    db.query(sql, [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: 'Ficha eliminada correctamente' });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor Huellify funcionando en http://localhost:${PORT}`);
});