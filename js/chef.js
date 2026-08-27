// js/chef.js
// Maneja las vistas de pedidos para el chef (chef.html)
// Permisos: ver "preparar"/"preparando", pasar a "preparando" y a "entregar"

const API_URL = "http://localhost:3005";

document.addEventListener("DOMContentLoaded", () => {
  const usuario = protegerRuta("chef");
  if (!usuario) return;

  mostrarNombreUsuario(usuario);
  mostrarColumnas();
  cargarPedidosChef();
});

// El html oculta estas columnas por defecto (sistema de pestañas de w3.css)
// y la línea que abría la primera pestaña estaba comentada. Las mostramos
// las dos al tiempo, que es más útil para el chef que ir cambiando de pestaña.
function mostrarColumnas() {
  document.getElementById("PorPreparar").style.display = "block";
  document.getElementById("Preparando").style.display = "block";
}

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

async function cargarPedidosChef() {
  const tbodyPreparar = document.querySelector("#PorPreparar tbody");
  const tbodyPreparando = document.querySelector("#Preparando tbody");
  tbodyPreparar.innerHTML = "";
  tbodyPreparando.innerHTML = "";

  try {
    const res = await fetch(`${API_URL}/chef`);
    const data = await res.json();

    const { porPreparar, preparando } = extraerListasChef(data);

    porPreparar.forEach((pedido) => {
      tbodyPreparar.appendChild(filaChef(pedido, "Preparando", cambiarAPreparando));
    });

    preparando.forEach((pedido) => {
      tbodyPreparando.appendChild(filaChef(pedido, "Entregar", cambiarAEntregar));
    });
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor. Revisa que el backend esté corriendo en el puerto 3005.");
  }
}

// El backend envuelve todo así: { success, message, data: { porPreparar: [...], preparando: [...] } }
function extraerListasChef(data) {
  const payload = data && data.data ? data.data : data;

  if (Array.isArray(payload)) {
    return {
      porPreparar: payload.filter((p) => p.estado === "preparar"),
      preparando: payload.filter((p) => p.estado === "preparando"),
    };
  }

  const porPreparar = payload.porPreparar || payload.dataPorPreparar || payload.preparar || [];
  const preparando = payload.preparando || payload.dataPreparando || [];

  if (!Array.isArray(porPreparar) || !Array.isArray(preparando)) {
    console.log("Respuesta de /chef (revisa los nombres de las claves):", data);
  }

  return {
    porPreparar: Array.isArray(porPreparar) ? porPreparar : [],
    preparando: Array.isArray(preparando) ? preparando : [],
  };
}

function filaChef(pedido, textoBoton, accion) {
  const fila = document.createElement("tr");
  fila.innerHTML = `
    <td>${pedido.platillo}</td>
    <td>${pedido.mesa}</td>
    <td><button class="btn btn-sm btn-primary">${textoBoton}</button></td>
  `;
  fila.querySelector("button").addEventListener("click", () => accion(pedido.id));
  return fila;
}

async function cambiarAPreparando(id) {
  await actualizarEstado(`${API_URL}/preparando`, id);
}

async function cambiarAEntregar(id) {
  await actualizarEstado(`${API_URL}/listo`, id);
}

async function actualizarEstado(url, id) {
  try {
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "No se pudo actualizar el pedido");
      return;
    }

    cargarPedidosChef();
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor.");
  }
}
