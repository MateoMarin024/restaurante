const API_URL = "http://localhost:3005";

document.addEventListener("DOMContentLoaded", () => {
  const usuario = protegerRuta("cajero");
  if (!usuario) return;

  mostrarNombreUsuario(usuario);

  // Hay un botón "PEDIR" por cada categoría: Pizza, Pasta, Starter
  const botonesPedido = document.querySelectorAll(".btn-pedido");
  botonesPedido.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const form = btn.closest("form");
      await crearPedido(form);
    });
  });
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

async function crearPedido(form) {
  const platillo = form.querySelector(".platillo").value;
  const cliente = form.querySelector(".cliente").value.trim();
  const cantidad = form.querySelector(".cantidad").value;
  const fecha = form.querySelector(".fecha").value;
  const observaciones = form.querySelector(".observaciones").value.trim();

  const inputMesa = form.querySelector(".mesa");
  const mesa = inputMesa ? Number(inputMesa.value) : 0;

  const contenedorMenu = form.closest(".menu");
  const spanPrecio = contenedorMenu ? contenedorMenu.querySelector(".precios") : null;
  const precio = spanPrecio
    ? Number(spanPrecio.textContent.replace(/[^0-9]/g, ""))
    : 0;

  if (!cliente || !cantidad || !fecha || !observaciones) {
    alert("Completa todos los campos del pedido");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/pedido`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platillo,
        precio,
        mesa,
        cantidad: Number(cantidad),
        observaciones,
        cliente,
        fecha,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "No se pudo crear el pedido");
      return;
    }

    alert("Pedido creado correctamente");
    form.reset();
  } catch (error) {
    console.error(error);
    alert("Error al conectar con el servidor. Revisa que el backend esté corriendo en el puerto 3005.");
  }
}
