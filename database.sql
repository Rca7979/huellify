CREATE DATABASE IF NOT EXISTS huellify CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE huellify;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('adoptante', 'protectora', 'admin') NOT NULL DEFAULT 'adoptante',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS animales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    edad VARCHAR(50) NOT NULL,
    tamano ENUM('pequeno', 'mediano', 'grande') NOT NULL,
    descripcion TEXT,
    estado ENUM('disponible', 'adoptado') DEFAULT 'disponible',
    protectora_id INT NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (protectora_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
