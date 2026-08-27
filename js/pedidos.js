// js/pedidos.js
// Maneja el listado completo de pedidos para el cajero (pedidos.html)
// Permisos del cajero: ver, editar y eliminar pedidos

const API_URL = "http://localhost:3005";

document.addEventListener("DOMContentLoaded", () => {
  const usuario = protegerRuta("cajero");
  if (!usuario) return;

  mostrarNombreUsuario(usuario);
  cargarPedidos();
});

function protegerRuta(rolPermitido) {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  if (!usuario || usuario.rol !== rolPermitido) {
    alert("Debes iniciar sesión como " + rolPermitido);
    window.location.href = "login.html";
    return null;
  }
  return usuario;
}

function mostrarNombreUsuario(usuario) {
  const spanNombre = document.querySelector("#myNavbar .fw-bold");
  if (spanNombre) spanNombre.textContent = usuario.name || usuario.user;
}

async function cargarPedidos() {
  const tbody = document.querySelector("#PorPreparar tbody");
  tbody.innerHTML = "";

  try {
    const res = await fetch(`${API_URL}/pedidos`);
    const data = await res.json();

    // Por si el backend envuelve la lista en un objeto en vez de mandar el array directo
    const pedidos = Array.isArray(data) ? data : data.pedidos || data.data || [];

    if (!Array.isArray(pedidos) || pedidos.length === 0) {
      console.log("Respuesta de /pedidos:", data);
    }

    pedidos.forEach((pedido) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${pedido.platillo}</td>
        <td>${pedido.mesa}</td>
        <td>${pedido.estado || ""}</td>
        <td>
          <button class="btn btn-sm btn-warning btn-editar">Editar</button>
          <button class="btn btn-sm btn-danger btn-eliminar">Eliminar</button>
        </td>
      `;

      fila.querySelector(".btn-editar").addEventListener("click", () => editarPedido(pedido));
      fila.querySelector(".btn-eliminar").addEventListener("click", () => eliminarPedido(pedido.id));

      tbody.appendChild(fila);
    });
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor. Revisa que el backend esté corriendo en el puerto 3005.");
  }
}

async function editarPedido(pedido) {
  const nuevoPlatillo = prompt("Platillo:", pedido.platillo);
  if (nuevoPlatillo === null) return;

  const nuevaCantidad = prompt("Cantidad:", pedido.cantidad);
  if (nuevaCantidad === null) return;

  const nuevaMesa = prompt("Mesa:", pedido.mesa);
  if (nuevaMesa === null) return;

  const nuevasObservaciones = prompt("Observaciones:", pedido.observaciones || "");
  if (nuevasObservaciones === null) return;

  const nuevoEstado = prompt(
    "Estado (preparar, preparando, entregar, entregado):",
    pedido.estado || "preparar"
  );
  if (nuevoEstado === null) return;

  try {
    const res = await fetch(`${API_URL}/pedido`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: pedido.id,
        platillo: nuevoPlatillo,
        precio: pedido.precio,
        mesa: Number(nuevaMesa),
        cantidad: Number(nuevaCantidad),
        observaciones: nuevasObservaciones,
        cliente: pedido.cliente,
        fecha: pedido.fecha,
        estado: nuevoEstado,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "No se pudo actualizar el pedido");
      return;
    }

    cargarPedidos();
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor.");
  }
}

async function eliminarPedido(id) {
  if (!confirm("¿Seguro que quieres eliminar este pedido?")) return;

  try {
    const res = await fetch(`${API_URL}/pedido`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "No se pudo eliminar el pedido");
      return;
    }

    cargarPedidos();
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor.");
  }
}
