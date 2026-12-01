
const API = "https://urban-style-rok5.onrender.com/api";

// Elementos HTML
const parametros = new URLSearchParams(window.location.search);
const idProducto = parametros.get("id");

const nombreProducto = document.getElementById("nombre-producto");
const descripcionProducto = document.getElementById("descripcion-producto");
const precioProducto = document.getElementById("precio-producto");
const imagenProducto = document.getElementById("imagen-producto");
const botonCarrito = document.getElementById("agregar-carrito");
const mensajeCarrito = document.getElementById("mensaje-carrito");

const tallas = document.querySelectorAll(".talla");

let productoActual = null;

// =====================================
// 1. CARGAR PRODUCTO DESDE LA API
// =====================================

async function cargarProducto() {
    nombreProducto.textContent = "CARGANDO PRODUCTO...";
    botonCarrito.disabled = true;

    try {
        const respuesta = await fetch(`${API}/productos`);

        if (!respuesta.ok) {
            throw new Error("No se pudieron consultar los productos");
        }

        const productos = await respuesta.json();

        productoActual = productos.find(
            producto => String(producto.id) === String(idProducto)
        );

        if (!productoActual) {
            mostrarError("No pudimos encontrar este producto. Regresa al catálogo.");
            return;
        }

        mostrarProducto();

    } catch (error) {
        console.error("Error al cargar el producto:", error);

        mostrarError(
            "No se pudo cargar el producto. Intenta nuevamente."
        );
    }
}

// =====================================
// 2. MOSTRAR PRODUCTO
// =====================================

function mostrarProducto() {
    nombreProducto.textContent = productoActual.nombre;

    descripcionProducto.textContent =
        productoActual.descripcion || "Descubre esta prenda de URBAN STYLE.";

    precioProducto.textContent =
        "$" + Number(productoActual.precio).toLocaleString("es-CO") + " COP";

    imagenProducto.src = productoActual.imagen || "imagenes/sin-imagen.jpg";
    imagenProducto.alt = productoActual.nombre;

    imagenProducto.onerror = function () {
        this.alt = "Imagen no disponible";
    };

    botonCarrito.disabled = false;
}

// =====================================
// 3. MOSTRAR ERRORES
// =====================================

function mostrarError(mensaje) {
    nombreProducto.textContent = "PRODUCTO NO ENCONTRADO";
    descripcionProducto.textContent = mensaje;
    precioProducto.textContent = "";
    botonCarrito.disabled = true;
}

// =====================================
// 4. SELECCIONAR TALLA
// =====================================

tallas.forEach(talla => {
    talla.addEventListener("click", () => {
        tallas.forEach(otra => {
            otra.classList.remove("seleccionada");
        });

        talla.classList.add("seleccionada");
        mensajeCarrito.textContent = "";
    });
});

// =====================================
// 5. AGREGAR AL CARRITO
// =====================================

botonCarrito.addEventListener("click", () => {
    const tallaSeleccionada = document.querySelector(
        ".talla.seleccionada"
    );

    if (!productoActual) {
        mensajeCarrito.textContent = "No se encontró el producto.";
        return;
    }

    if (!tallaSeleccionada) {
        mensajeCarrito.textContent = "Por favor, selecciona una talla.";
        return;
    }

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    const nuevoProducto = {
        id: productoActual.id,
        nombre: productoActual.nombre,
        precio: Number(productoActual.precio),
        imagen: productoActual.imagen,
        talla: tallaSeleccionada.textContent,
        cantidad: 1
    };

    const existente = carrito.find(item =>
        String(item.id) === String(nuevoProducto.id) &&
        item.talla === nuevoProducto.talla
    );

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push(nuevoProducto);
    }

    localStorage.setItem("carrito", JSON.stringify(carrito));

    mensajeCarrito.textContent = "¡Producto agregado al carrito!";
});

// =====================================
// 6. INICIAR
// =====================================

cargarProducto();
