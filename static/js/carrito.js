/**
 * Carrito de compras KD Tech
 * Guarda productos en localStorage y actualiza el offcanvas.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "kdtech-productos-en-carrito";

  let productosEnCarrito = [];

  function cargarDesdeStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      productosEnCarrito = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(productosEnCarrito)) productosEnCarrito = [];
    } catch (e) {
      productosEnCarrito = [];
    }
  }

  function guardarEnStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productosEnCarrito));
  }

  function formatearPrecio(n) {
    return "$" + Number(n).toLocaleString("es-CO") + " COP";
  }

  function actualizarBadge() {
    const badge = document.getElementById("carrito-cantidad");
    if (!badge) return;
    const total = productosEnCarrito.reduce((acc, p) => acc + p.cantidad, 0);
    badge.textContent = total;
    badge.style.display = total > 0 ? "inline-block" : "none";
  }

  function renderizarCarrito() {
    const vacio = document.getElementById("carrito-vacio");
    const lista = document.getElementById("carrito-productos");
    const acciones = document.getElementById("carrito-acciones");
    const comprado = document.getElementById("carrito-comprado");
    const totalEl = document.getElementById("carrito-total");

    if (!vacio || !lista || !acciones) return;

    if (productosEnCarrito.length === 0) {
      vacio.classList.remove("d-none");
      lista.classList.add("d-none");
      acciones.classList.add("d-none");
      if (comprado) comprado.classList.add("d-none");
      lista.innerHTML = "";
      actualizarBadge();
      return;
    }

    vacio.classList.add("d-none");
    lista.classList.remove("d-none");
    acciones.classList.remove("d-none");
    if (comprado) comprado.classList.add("d-none");

    lista.innerHTML = "";

    productosEnCarrito.forEach((producto) => {
      const subtotal = producto.precio * producto.cantidad;
      const item = document.createElement("div");
      item.className = "carrito-item d-flex align-items-start gap-2 mb-3 pb-3 border-bottom";
      item.innerHTML = `
        <img src="${producto.imagen}" alt="${producto.titulo}"
             class="carrito-item-img rounded" style="width:64px;height:64px;object-fit:cover;">
        <div class="flex-grow-1">
          <h6 class="mb-1 small fw-bold">${producto.titulo}</h6>
          <p class="mb-1 text-muted small">${formatearPrecio(producto.precio)} c/u</p>
          <div class="d-flex align-items-center gap-2">
            <button type="button" class="btn btn-sm btn-outline-secondary btn-cantidad" data-id="${producto.id}" data-op="-1">−</button>
            <span class="fw-bold">${producto.cantidad}</span>
            <button type="button" class="btn btn-sm btn-outline-secondary btn-cantidad" data-id="${producto.id}" data-op="1">+</button>
          </div>
        </div>
        <div class="text-end">
          <p class="mb-1 fw-bold small">${formatearPrecio(subtotal)}</p>
          <button type="button" class="btn btn-sm btn-link text-danger p-0 btn-eliminar" data-id="${producto.id}" title="Eliminar">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      `;
      lista.appendChild(item);
    });

    const total = productosEnCarrito.reduce(
      (acc, p) => acc + p.precio * p.cantidad,
      0
    );
    if (totalEl) totalEl.textContent = formatearPrecio(total);

    lista.querySelectorAll(".btn-cantidad").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        const op = parseInt(e.currentTarget.dataset.op, 10);
        cambiarCantidad(id, op);
      });
    });

    lista.querySelectorAll(".btn-eliminar").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        eliminarProducto(id);
      });
    });

    actualizarBadge();
  }

  function agregarProducto(datos) {
    const existente = productosEnCarrito.find((p) => p.id === datos.id);
    if (existente) {
      existente.cantidad += 1;
    } else {
      productosEnCarrito.push({
        id: datos.id,
        titulo: datos.titulo,
        precio: datos.precio,
        imagen: datos.imagen,
        cantidad: 1,
      });
    }
    guardarEnStorage();
    renderizarCarrito();

    // Feedback visual breve
    const badge = document.getElementById("carrito-cantidad");
    if (badge) {
      badge.classList.add("bg-success");
      setTimeout(() => badge.classList.remove("bg-success"), 600);
    }
  }

  function cambiarCantidad(id, delta) {
    const producto = productosEnCarrito.find((p) => p.id === id);
    if (!producto) return;
    producto.cantidad += delta;
    if (producto.cantidad <= 0) {
      productosEnCarrito = productosEnCarrito.filter((p) => p.id !== id);
    }
    guardarEnStorage();
    renderizarCarrito();
  }

  function eliminarProducto(id) {
    productosEnCarrito = productosEnCarrito.filter((p) => p.id !== id);
    guardarEnStorage();
    renderizarCarrito();
  }

  function vaciarCarrito() {
    productosEnCarrito = [];
    guardarEnStorage();
    renderizarCarrito();
  }

  function comprarCarrito() {
    if (productosEnCarrito.length === 0) return;
    productosEnCarrito = [];
    guardarEnStorage();

    const vacio = document.getElementById("carrito-vacio");
    const lista = document.getElementById("carrito-productos");
    const acciones = document.getElementById("carrito-acciones");
    const comprado = document.getElementById("carrito-comprado");

    if (vacio) vacio.classList.add("d-none");
    if (lista) {
      lista.classList.add("d-none");
      lista.innerHTML = "";
    }
    if (acciones) acciones.classList.add("d-none");
    if (comprado) comprado.classList.remove("d-none");

    actualizarBadge();

    // Ocultar mensaje de compra después de unos segundos
    setTimeout(() => {
      if (comprado) comprado.classList.add("d-none");
      renderizarCarrito();
    }, 3500);
  }

  function parsearPrecio(texto) {
    if (!texto) return 0;
    // Quita "Después:", "COP", puntos de miles y espacios
    const limpio = texto
      .replace(/Después:/gi, "")
      .replace(/COP/gi, "")
      .replace(/\./g, "")
      .replace(/,/g, "")
      .replace(/[^\d]/g, "");
    return parseInt(limpio, 10) || 0;
  }

  function inicializarBotones() {
    // Botones "Añadir al carrito" y "Comprar" dentro de tarjetas
    document.querySelectorAll(".card-oferta button, .card button.btn-primary").forEach((btn, index) => {
      const texto = (btn.textContent || "").toLowerCase();
      if (!texto.includes("añadir") && !texto.includes("comprar") && !texto.includes("agregar")) {
        return;
      }

      const card = btn.closest(".card");
      if (!card) return;

      const tituloEl = card.querySelector(".card-title");
      const precioEl = card.querySelector(".precio-actual");
      const imgEl = card.querySelector("img");

      if (!tituloEl || !precioEl) return;

      const id = "prod-" + (index + 1);
      const titulo = tituloEl.textContent.replace(/\s+/g, " ").trim();
      const precio = parsearPrecio(precioEl.textContent);
      const imagen = imgEl ? imgEl.getAttribute("src") || "" : "";

      btn.setAttribute("data-id", id);
      btn.setAttribute("data-titulo", titulo);
      btn.setAttribute("data-precio", precio);
      btn.setAttribute("data-imagen", imagen);

      btn.addEventListener("click", function (e) {
        e.preventDefault();
        agregarProducto({
          id: this.dataset.id,
          titulo: this.dataset.titulo,
          precio: parseInt(this.dataset.precio, 10),
          imagen: this.dataset.imagen,
        });
      });
    });
  }

  function inicializarAcciones() {
    const btnVaciar = document.getElementById("carrito-acciones-vaciar");
    const btnComprar = document.getElementById("carrito-acciones-comprar");

    if (btnVaciar) {
      btnVaciar.addEventListener("click", vaciarCarrito);
    }
    if (btnComprar) {
      btnComprar.addEventListener("click", comprarCarrito);
    }
  }

  // Inicio
  document.addEventListener("DOMContentLoaded", function () {
    cargarDesdeStorage();
    inicializarBotones();
    inicializarAcciones();
    renderizarCarrito();
  });
})();
