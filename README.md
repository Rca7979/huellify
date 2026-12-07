# 🐾 Huellify — Plataforma Web de Adopción Responsable

Proyecto de Fin de Ciclo (TFG) del **Ciclo Formativo de Grado Superior en Desarrollo de Aplicaciones Web (DAW)**.

**Autor:** Ricardo Carrera Aragón  
**Entregable:** Incremento 1 (Sprint 1) — Producto Mínimo Viable (MVP)

---

## 📋 Funcionalidades Implementadas (Sprint 1)

- **Registro de Usuarios con Roles:** Alta diferenciada para `Adoptante`, `Protectora` y `Administrador`.
- **Autenticación Segura:** Cifrado de contraseñas con `bcryptjs` y gestión de sesiones mediante tokens `JWT`.
- **Catálogo Público de Animales:** Visualización de animales disponibles y su refugio responsable.
- **Gestión CRUD (Protectora / Admin):** Creación, edición y eliminación de fichas de animales protegidas por rol.

---

## 🛠️ Stack Tecnológico

- **Base de Datos:** MySQL / MariaDB (XAMPP)
- **Backend:** Node.js, Express, `mysql2`, `bcryptjs`, `jsonwebtoken`, `cors`
- **Frontend:** HTML5, Bootstrap 5.3, JavaScript (Fetch API)

---

## 🚀 Cómo ejecutar el proyecto en local

1. **Base de datos:** Arrancar Apache y MySQL en **XAMPP**, abrir **phpMyAdmin** e importar o ejecutar el archivo `database.sql` incluido en este repositorio.
2. **Instalar dependencias:** Abrir una terminal en la carpeta del proyecto y ejecutar:
   ```bash
   npm install
   ```
3. **Arrancar el servidor:**
   ```bash
   node server.js
   ```
4. **Abrir la aplicación:** Entrar desde el navegador en `http://localhost:3000`.
