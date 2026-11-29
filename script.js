// ---------- DATOS Y REGLAS DE LA APLICACIÓN ----------
const DESCUENTO_ESTUDIANTE = 0.20;  
const MONTO_ENVIO_GRATIS = 3000;    


const productos = [];

let carrito = [];

// ---------- ELEMENTOS DEL DOM ----------
const tablaCatalogo   = document.getElementById("tabla-catalogo");
const mensajeCatalogo = document.getElementById("mensaje-catalogo");
const tablaCarrito    = document.getElementById("tabla-carrito");
const cuerpoCarrito   = document.getElementById("cuerpo-carrito");
const carritoVacio    = document.getElementById("carrito-vacio");
const mensajeCarrito  = document.getElementById("mensaje-carrito");
const formulario      = document.getElementById("formulario-pedido");
const seccionResumen  = document.getElementById("resumen");

function formatoRD(valor) {
    return "RD$ " + valor.toLocaleString("es-DO", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function buscarProducto(id) {
    return productos.find(function (p) { return p.id === id; });
}

function buscarEnCarrito(id) {
    return carrito.find(function (item) { return item.id === id; });
}

function mostrarMensaje(elemento, texto, esError) {
    elemento.textContent = texto;
    elemento.className = "mensaje " + (esError ? "mal" : "ok");
}

function validarCantidad(cantidad, disponible) {
    if (!Number.isInteger(cantidad)) {
        return "la cantidad debe ser un número entero.";
    }
    if (cantidad <= 0) {
        return "la cantidad debe ser mayor que cero.";
    }
    if (cantidad > disponible) {
        return "la cantidad supera la disponibilidad (quedan " + disponible + ").";
    }
    return "";
}

function cargarCatalogo() {
    const filas = tablaCatalogo.querySelectorAll("tbody tr");
    filas.forEach(function (fila) {
        productos.push({
            id: Number(fila.dataset.id),
            nombre: fila.cells[0].textContent.trim(),
            precio: Number(fila.dataset.precio),
            disponible: Number(fila.dataset.stock)
        });
    });
}

function actualizarDisponibles() {
    const filas = tablaCatalogo.querySelectorAll("tbody tr");
    filas.forEach(function (fila) {
        const id = Number(fila.dataset.id);
        const producto = buscarProducto(id);
        const enCarrito = buscarEnCarrito(id);
        const cantidadEnCarrito = enCarrito ? enCarrito.cantidad : 0;
        fila.querySelector(".disponible").textContent = producto.disponible - cantidadEnCarrito;
    });
}

tablaCatalogo.addEventListener("click", function (evento) {
    if (!evento.target.classList.contains("agregar")) return;

    const fila = evento.target.closest("tr");
    const id = Number(fila.dataset.id);
    const producto = buscarProducto(id);
    const cantidad = Number(fila.querySelector(".campo-cantidad").value);

    const enCarrito = buscarEnCarrito(id);
    const cantidadActual = enCarrito ? enCarrito.cantidad : 0;
    const quedan = producto.disponible - cantidadActual;

    const error = validarCantidad(cantidad, quedan);
    if (error !== "") {
        mostrarMensaje(mensajeCatalogo, producto.nombre + ": " + error, true);
        return;
    }

    if (enCarrito) {
        enCarrito.cantidad += cantidad;
    } else {
        carrito.push({ id: id, cantidad: cantidad });
    }

    fila.querySelector(".campo-cantidad").value = 1;
    mostrarMensaje(mensajeCatalogo, producto.nombre + " agregado al carrito.", false);
    actualizarCarrito();
});

function calcularTotales() {
    let subtotal = 0;
    carrito.forEach(function (item) {
        subtotal += buscarProducto(item.id).precio * item.cantidad;
    });

    const esEstudiante = document.getElementById("estudiante").checked;

    let descuento = 0;
    if (esEstudiante) {
        descuento = subtotal * DESCUENTO_ESTUDIANTE;
    }

    const total = subtotal - descuento;
    const envioGratis = total > MONTO_ENVIO_GRATIS;

    return { subtotal: subtotal, descuento: descuento, total: total, envioGratis: envioGratis };
}

function actualizarCarrito() {
    cuerpoCarrito.innerHTML = "";

    if (carrito.length === 0) {
        carritoVacio.hidden = false;
        tablaCarrito.hidden = true;
    } else {
        carritoVacio.hidden = true;
        tablaCarrito.hidden = false;

        carrito.forEach(function (item) {
            const p = buscarProducto(item.id);
            const fila = document.createElement("tr");
            fila.innerHTML =
                "<td>" + p.nombre + "</td>" +
                "<td>" + formatoRD(p.precio) + "</td>" +
                '<td><input type="number" class="campo-cantidad cambiar-cantidad" data-id="' + p.id + '" value="' + item.cantidad + '" min="1" aria-label="Cantidad de ' + p.nombre + '"></td>' +
                "<td>" + formatoRD(p.precio * item.cantidad) + "</td>" +
                '<td><button type="button" class="btn-tabla quitar" data-id="' + p.id + '">Quitar</button></td>';
            cuerpoCarrito.appendChild(fila);
        });
    }

    const t = calcularTotales();
    document.getElementById("total-subtotal").textContent = formatoRD(t.subtotal);
    document.getElementById("total-general").textContent  = formatoRD(t.total);

    actualizarDisponibles();
}

cuerpoCarrito.addEventListener("change", function (evento) {
    if (!evento.target.classList.contains("cambiar-cantidad")) return;

    const id = Number(evento.target.dataset.id);
    const producto = buscarProducto(id);
    const nuevaCantidad = Number(evento.target.value);

    const error = validarCantidad(nuevaCantidad, producto.disponible);
    if (error !== "") {
        mostrarMensaje(mensajeCarrito, producto.nombre + ": " + error, true);
        actualizarCarrito(); 
        return;
    }

    buscarEnCarrito(id).cantidad = nuevaCantidad;
    mostrarMensaje(mensajeCarrito, "Cantidad actualizada.", false);
    actualizarCarrito();
});


cuerpoCarrito.addEventListener("click", function (evento) {
    if (!evento.target.classList.contains("quitar")) return;

    const id = Number(evento.target.dataset.id);
    carrito = carrito.filter(function (item) { return item.id !== id; });
    mostrarMensaje(mensajeCarrito, "Producto retirado del carrito.", false);
    actualizarCarrito();
});

document.getElementById("btn-vaciar").addEventListener("click", function () {
    carrito = [];
    seccionResumen.hidden = true;
    mostrarMensaje(mensajeCarrito, "El carrito fue vaciado.", false);
    actualizarCarrito();
});

document.getElementById("estudiante").addEventListener("change", actualizarCarrito);



const regexNombre   = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{3,60}$/;
const regexCorreo   = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regexTelefono = /^[0-9\-\s()]{10,16}$/;


formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); 

    const campoNombre   = document.getElementById("cliente");
    const campoContacto = document.getElementById("contacto");
    const errorNombre   = document.getElementById("error-cliente");
    const errorContacto = document.getElementById("error-contacto");
    const nombre   = campoNombre.value.trim();
    const contacto = campoContacto.value.trim();

    let hayErrores = false;

   
    errorNombre.textContent = "";
    errorContacto.textContent = "";
    campoNombre.classList.remove("input-error");
    campoContacto.classList.remove("input-error");

   
    if (nombre === "") {
        errorNombre.textContent = "El nombre es obligatorio.";
        hayErrores = true;
    } else if (!regexNombre.test(nombre)) {
        errorNombre.textContent = "Usa solo letras (mínimo 3 caracteres).";
        hayErrores = true;
    }

   
    if (contacto === "") {
        errorContacto.textContent = "El dato de contacto es obligatorio.";
        hayErrores = true;
    } else if (!regexCorreo.test(contacto) && !regexTelefono.test(contacto)) {
        errorContacto.textContent = "Escribe un correo válido o un teléfono de 10 dígitos.";
        hayErrores = true;
    }

    if (errorNombre.textContent !== "")   campoNombre.classList.add("input-error");
    if (errorContacto.textContent !== "") campoContacto.classList.add("input-error");

 
    if (carrito.length === 0) {
        mostrarMensaje(mensajeCarrito, "Agrega al menos un producto antes de generar el resumen.", true);
        hayErrores = true;
    }


    if (hayErrores) {
        seccionResumen.hidden = true;
        return;
    }

    mostrarResumen(nombre, contacto);
});


function mostrarResumen(nombre, contacto) {
    const t = calcularTotales();
    const detalle = document.getElementById("detalle-factura");
    detalle.innerHTML = "";

    carrito.forEach(function (item) {
        const p = buscarProducto(item.id);
        const fila = document.createElement("tr");
        fila.innerHTML =
            "<td>" + p.nombre + "</td>" +
            "<td>" + formatoRD(p.precio) + "</td>" +
            "<td>" + item.cantidad + "</td>" +
            "<td>" + formatoRD(p.precio * item.cantidad) + "</td>";
        detalle.appendChild(fila);
    });

 
    document.getElementById("nombre-cliente").textContent   = nombre;
    document.getElementById("contacto-cliente").textContent = contacto;
    document.getElementById("fecha").textContent = new Date().toLocaleDateString("es-DO");
    document.getElementById("res-subtotal").textContent = formatoRD(t.subtotal);
    document.getElementById("total").textContent = formatoRD(t.total);

 
    const lineaDescuento = document.getElementById("res-linea-descuento");
    if (t.descuento > 0) {
        document.getElementById("res-descuento").textContent = "- " + formatoRD(t.descuento);
        lineaDescuento.hidden = false;
    } else {
        lineaDescuento.hidden = true;
    }

   
    const envio = document.getElementById("res-envio");
    if (t.envioGratis) {
        envio.textContent = "Envío a domicilio en La Romana: GRATIS (compra mayor de RD$ 3,000).";
    } else {
        envio.textContent = "Envío a domicilio: gratis en compras mayores de RD$ 3,000 dentro de La Romana.";
    }

    seccionResumen.hidden = false;
    seccionResumen.scrollIntoView({ behavior: "smooth" });
    mostrarMensaje(mensajeCarrito, "Datos validados. Resumen generado (simulación).", false);
}


document.getElementById("btn-imprimir").addEventListener("click", function () {
    window.print();
});

cargarCatalogo();
actualizarCarrito();
