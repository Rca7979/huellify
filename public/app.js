let token = localStorage.getItem('token') || null;
let usuarioActual = JSON.parse(localStorage.getItem('usuario')) || null;

document.addEventListener('DOMContentLoaded', () => {
    actualizarInterfaz();
    cargarAnimales();
});

function mostrarAlerta(mensaje, tipo = 'success') {
    const alerta = document.getElementById('alerta');
    alerta.textContent = mensaje;
    alerta.className = `alert alert-${tipo}`;
    setTimeout(() => alerta.classList.add('d-none'), 4000);
}

function actualizarInterfaz() {
    const infoUsuario = document.getElementById('infoUsuario');
    const btnLogout = document.getElementById('btnLogout');
    const seccionAuth = document.getElementById('seccionAuth');
    const panelProtectora = document.getElementById('panelProtectora');

    if (usuarioActual && token) {
        infoUsuario.textContent = `Hola, ${usuarioActual.nombre} (${usuarioActual.rol.toUpperCase()})`;
        btnLogout.classList.remove('d-none');
        seccionAuth.classList.add('d-none');
        if (usuarioActual.rol === 'protectora' || usuarioActual.rol === 'admin') {
            panelProtectora.classList.remove('d-none');
        } else {
            panelProtectora.classList.add('d-none');
        }
    } else {
        infoUsuario.textContent = 'Invitado (Sin sesión)';
        btnLogout.classList.add('d-none');
        seccionAuth.classList.remove('d-none');
        panelProtectora.classList.add('d-none');
    }
}

// Registro
document.getElementById('formRegistro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = {
        nombre: document.getElementById('regNombre').value,
        email: document.getElementById('regEmail').value,
        password: document.getElementById('regPassword').value,
        rol: document.getElementById('regRol').value
    };
    const res = await fetch('/api/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    });
    const data = await res.json();
    if (res.ok) {
        mostrarAlerta('¡Registro completado! Ahora inicia sesión.');
        e.target.reset();
    } else {
        mostrarAlerta(data.error, 'danger');
    }
});

// Login
document.getElementById('formLogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };
    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    });
    const data = await res.json();
    if (res.ok) {
        token = data.token;
        usuarioActual = data.usuario;
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuarioActual));
        actualizarInterfaz();
        cargarAnimales();
        mostrarAlerta(`Bienvenido/a, ${usuarioActual.nombre}`);
        e.target.reset();
    } else {
        mostrarAlerta(data.error, 'danger');
    }
});

function cerrarSesion() {
    token = null;
    usuarioActual = null;
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    actualizarInterfaz();
    cargarAnimales();
    mostrarAlerta('Sesión cerrada.', 'info');
}

// Cargar catálogo
async function cargarAnimales() {
    const res = await fetch('/api/animales');
    const animales = await res.json();
    const contenedor = document.getElementById('listaAnimales');
    contenedor.innerHTML = '';

    if (animales.length === 0) {
        contenedor.innerHTML = '<p class="text-muted">Aún no hay animales publicados en el catálogo.</p>';
        return;
    }

    const puedeEditar = usuarioActual && (usuarioActual.rol === 'protectora' || usuarioActual.rol === 'admin');

    animales.forEach(a => {
        const badgeColor = a.estado === 'disponible' ? 'bg-success' : 'bg-secondary';
        const botonesAdmin = puedeEditar ? `
            <div class="mt-3 pt-2 border-top d-flex gap-2">
                <button class="btn btn-warning btn-sm" onclick='cargarParaEditar(${JSON.stringify(a)})'>Editar</button>
                <button class="btn btn-danger btn-sm" onclick="eliminarAnimal(${a.id})">Eliminar</button>
            </div>
        ` : '';

        contenedor.innerHTML += `
            <div class="col-md-4">
                <div class="card h-100 shadow-sm">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <h5 class="card-title mb-0">${a.nombre}</h5>
                            <span class="badge ${badgeColor}">${a.estado.toUpperCase()}</span>
                        </div>
                        <p class="text-muted small mb-2">${a.especie} • ${a.edad} • Tamaño: ${a.tamano}</p>
                        <p class="card-text">${a.descripcion || 'Sin descripción.'}</p>
                        <p class="small text-secondary mb-0">Refugio: <strong>${a.protectora_nombre}</strong></p>
                        ${botonesAdmin}
                    </div>
                </div>
            </div>
        `;
    });
}

// Crear o Editar animal
document.getElementById('formAnimal').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('animalId').value;
    const datos = {
        nombre: document.getElementById('aniNombre').value,
        especie: document.getElementById('aniEspecie').value,
        edad: document.getElementById('aniEdad').value,
        tamano: document.getElementById('aniTamano').value,
        estado: document.getElementById('aniEstado').value,
        descripcion: document.getElementById('aniDescripcion').value
    };

    const url = id ? `/api/animales/${id}` : '/api/animales';
    const metodo = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(datos)
    });

    if (res.ok) {
        mostrarAlerta(id ? 'Ficha actualizada.' : 'Animal publicado en el catálogo.');
        limpiarFormAnimal();
        cargarAnimales();
    } else {
        const data = await res.json();
        mostrarAlerta(data.error, 'danger');
    }
});

function cargarParaEditar(animal) {
    document.getElementById('animalId').value = animal.id;
    document.getElementById('aniNombre').value = animal.nombre;
    document.getElementById('aniEspecie').value = animal.especie;
    document.getElementById('aniEdad').value = animal.edad;
    document.getElementById('aniTamano').value = animal.tamano;
    document.getElementById('aniEstado').value = animal.estado;
    document.getElementById('aniDescripcion').value = animal.descripcion || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function limpiarFormAnimal() {
    document.getElementById('formAnimal').reset();
    document.getElementById('animalId').value = '';
}

async function eliminarAnimal(id) {
    if (!confirm('¿Seguro que deseas eliminar esta ficha?')) return;
    const res = await fetch(`/api/animales/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
        mostrarAlerta('Ficha eliminada.', 'warning');
        cargarAnimales();
    }
}