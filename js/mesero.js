// js/mesero.js
// Maneja las vistas de pedidos para el mesero (mesero.html)
// Permisos: ver "entregar"/"entregado", pasar a "entregado"

const API_URL = "http://localhost:3005";

document.addEventListener("DOMContentLoaded", () => {
  const usuario = protegerRuta("mesero");
  if (!usuario) return;

  mostrarNombreUsuario(usuario);
  mostrarColumnas();
  cargarPedidosMesero();
});

// Igual que en chef.js: el html oculta estas columnas por defecto, las mostramos siempre.
function mostrarColumnas() {
  document.getElementById("PorEntregar").style.display = "block";
  document.getElementById("Entregado").style.display = "block";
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

async function cargarPedidosMesero() {
  const tbodyPorEntregar = document.querySelector("#PorEntregar tbody");
  const tbodyEntregado = document.querySelector("#Entregado tbody");
  tbodyPorEntregar.innerHTML = "";
  tbodyEntregado.innerHTML = "";

  try {
    const res = await fetch(`${API_URL}/mesero`);
    const data = await res.json();

    const { porEntregar, entregado } = extraerListasMesero(data);

    porEntregar.forEach((pedido) => {
      tbodyPorEntregar.appendChild(filaPorEntregar(pedido));
    });

    entregado.forEach((pedido) => {
      tbodyEntregado.appendChild(filaEntregado(pedido));
    });
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor. Revisa que el backend esté corriendo en el puerto 3005.");
  }
}

// El backend envuelve todo así: { success, message, data: { porEntregar: [...], entregado: [...] } }
function extraerListasMesero(data) {
  const payload = data && data.data ? data.data : data;

  if (Array.isArray(payload)) {
    return {
      porEntregar: payload.filter((p) => p.estado === "entregar"),
      entregado: payload.filter((p) => p.estado === "entregado"),
    };
  }

  const porEntregar = payload.porEntregar || payload.dataPorEntregar || payload.entregar || [];
  const entregado = payload.entregado || payload.dataEntregado || [];

  if (!Array.isArray(porEntregar) || !Array.isArray(entregado)) {
    console.log("Respuesta de /mesero (revisa los nombres de las claves):", data);
  }

  return {
    porEntregar: Array.isArray(porEntregar) ? porEntregar : [],
    entregado: Array.isArray(entregado) ? entregado : [],
  };
}

function filaPorEntregar(pedido) {
  const fila = document.createElement("tr");
  fila.innerHTML = `
    <td>${pedido.platillo}</td>
    <td>${pedido.mesa}</td>
    <td><button class="btn btn-sm btn-success">Entregar</button></td>
  `;
  fila.querySelector("button").addEventListener("click", () => marcarEntregado(pedido.id));
  return fila;
}

function filaEntregado(pedido) {
  const fila = document.createElement("tr");
  fila.innerHTML = `
    <td>${pedido.platillo}</td>
    <td>${pedido.mesa}</td>
    <td>Entregado</td>
  `;
  return fila;
}

async function marcarEntregado(id) {
  try {
    const res = await fetch(`${API_URL}/entregado`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "No se pudo actualizar el pedido");
      return;
    }

    cargarPedidosMesero();
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor.");
  }
}
