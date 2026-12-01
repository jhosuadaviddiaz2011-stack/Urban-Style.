
const API = "https://urban-style-rok5.onrender.com/api";

// =====================================
// ELEMENTOS DEL HTML
// =====================================

const formularioLogin = document.getElementById("formulario-login");
const formularioProducto = document.getElementById("formulario-producto");

const inicioSesion = document.getElementById("inicio-sesion");
const panelAdmin = document.getElementById("panel-admin");

const mensajeLogin = document.getElementById("mensaje-login");
const mensajeProducto = document.getElementById("mensaje-producto");
const listaProductos = document.getElementById("lista-productos");

const botonCerrarSesion = document.getElementById("cerrar-sesion");

let token = null;
let productoEditando = null;

// =====================================
// INICIAR SESIÓN
// =====================================

formularioLogin.addEventListener("submit", async (event) => {
    event.preventDefault();

    mensajeLogin.textContent = "Iniciando sesión...";

    try {
        const respuesta = await fetch(`${API}/admin/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                usuario: document.getElementById("usuario").value.trim(),
                password: document.getElementById("password").value
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "Error al iniciar sesión.");
        }

        token = resultado.token;

        inicioSesion.hidden = true;
        panelAdmin.hidden = false;

        await cargarProductos();

    } catch (error) {
        mensajeLogin.textContent = error.message;
    }
});

// =====================================
// CARGAR PRODUCTOS
// =====================================

async function cargarProductos() {
    try {
        const respuesta = await fetch(`${API}/productos`);

        if (!respuesta.ok) {
            throw new Error("No se pudieron consultar los productos.");
        }

        const productos = await respuesta.json();

        listaProductos.innerHTML = "";

        if (productos.length === 0) {
            listaProductos.textContent = "No hay productos registrados.";
            return;
        }

        productos.forEach(producto => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "admin-producto";

            // IMAGEN
            const imagen = document.createElement("img");

            if (producto.imagen) {
                const rutaImagen = producto.imagen.startsWith("http")
                    ? producto.imagen
                    : new URL(producto.imagen.replace(/^\/+/, ""), document.baseURI).href;

                imagen.src = rutaImagen;
            }

            imagen.alt = producto.nombre;

            imagen.onerror = function () {
                this.style.display = "none";
            };

            // NOMBRE
            const nombre = document.createElement("h3");
            nombre.textContent = producto.nombre;

            // PRECIO
            const precio = document.createElement("p");
            precio.textContent =
                "$" + Number(producto.precio).toLocaleString("es-CO") + " COP";

            // CATEGORÍA
            const categoria = document.createElement("p");
            categoria.textContent = producto.categoria;

            // BOTÓN EDITAR
            const editar = document.createElement("button");
            editar.textContent = "EDITAR";

            editar.addEventListener("click", () => {
                editarProducto(producto);
            });

            // BOTÓN ELIMINAR
            const eliminar = document.createElement("button");
            eliminar.textContent = "ELIMINAR";

            eliminar.addEventListener("click", () => {
                eliminarProducto(producto.id);
            });

            tarjeta.append(
                imagen,
                nombre,
                precio,
                categoria,
                editar,
                eliminar
            );

            listaProductos.appendChild(tarjeta);
        });

    } catch (error) {
        console.error(error);
        listaProductos.textContent = error.message;
    }
}

// =====================================
// CREAR Y EDITAR PRODUCTOS
// =====================================

formularioProducto.addEventListener("submit", async (event) => {
    event.preventDefault();

    const datos = {
        nombre: document.getElementById("nombre").value.trim(),
        precio: Number(document.getElementById("precio").value),
        categoria: document.getElementById("categoria").value,
        descripcion: document.getElementById("descripcion").value.trim(),
        imagen: document.getElementById("imagen").value.trim()
    };

    try {
        const editando = productoEditando !== null;

        const url = editando
            ? `${API}/productos/${productoEditando}`
            : `${API}/productos`;

        const respuesta = await fetch(url, {
            method: editando ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo guardar el producto.");
        }

        mensajeProducto.textContent = editando
            ? "Producto actualizado correctamente."
            : "Producto creado correctamente.";

        formularioProducto.reset();
        productoEditando = null;

        const boton = formularioProducto.querySelector('button[type="submit"]');

        if (boton) {
            boton.textContent = "GUARDAR PRODUCTO";
        }

        await cargarProductos();

    } catch (error) {
        console.error(error);
        mensajeProducto.textContent = error.message;
    }
});

// =====================================
// EDITAR PRODUCTO
// =====================================

function editarProducto(producto) {
    productoEditando = producto.id;

    document.getElementById("nombre").value = producto.nombre;
    document.getElementById("precio").value = producto.precio;
    document.getElementById("categoria").value = producto.categoria;
    document.getElementById("descripcion").value = producto.descripcion || "";
    document.getElementById("imagen").value = producto.imagen || "";

    const boton = formularioProducto.querySelector('button[type="submit"]');

    if (boton) {
        boton.textContent = "ACTUALIZAR PRODUCTO";
    }

    mensajeProducto.textContent = "Editando: " + producto.nombre;

    formularioProducto.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// =====================================
// ELIMINAR PRODUCTO
// =====================================

async function eliminarProducto(id) {
    if (!confirm("¿Deseas eliminar este producto?")) {
        return;
    }

    try {
        const respuesta = await fetch(`${API}/productos/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo eliminar el producto.");
        }

        mensajeProducto.textContent = "Producto eliminado correctamente.";

        await cargarProductos();

    } catch (error) {
        console.error(error);
        mensajeProducto.textContent = error.message;
    }
}

// =====================================
// CERRAR SESIÓN
// =====================================

botonCerrarSesion.addEventListener("click", () => {

    token = null;
    productoEditando = null;

    panelAdmin.hidden = true;
    inicioSesion.hidden = false;

    formularioLogin.reset();
    formularioProducto.reset();

    listaProductos.innerHTML = "";

    mensajeProducto.textContent = "";
    mensajeLogin.textContent = "Sesión cerrada.";

    const boton = formularioProducto.querySelector('button[type="submit"]');

    if (boton) {
        boton.textContent = "GUARDAR PRODUCTO";
    }
});
