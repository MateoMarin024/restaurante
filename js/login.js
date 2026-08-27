const API_URL = "http://localhost:3005";

document.addEventListener("DOMContentLoaded", () => {
  const btnIniciar = document.querySelector(".btn-iniciar");
  const inputUser = document.getElementById("user");
  const inputPassword = document.getElementById("password");

  btnIniciar.addEventListener("click", async () => {
    const user = inputUser.value.trim();
    const password = inputPassword.value.trim();

    if (!user || !password) {
      alert("Debes completar usuario y contraseña");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Usuario o contraseña incorrectos");
        return;
      }

      const usuario = data.user || data.usuario || data;

      if (!usuario || !usuario.rol) {
        alert("No se pudo determinar el rol del usuario. Revisa la respuesta del backend en consola.");
        console.log("Respuesta del login:", data);
        return;
      }

      localStorage.setItem("usuario", JSON.stringify(usuario));

      switch (usuario.rol) {
        case "cajero":
          window.location.href = "cajero.html";
          break;
        case "chef":
          window.location.href = "chef.html";
          break;
        case "mesero":
          window.location.href = "mesero.html";
          break;
        default:
          alert("Rol no reconocido: " + usuario.rol);
      }
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor. Revisa que el backend esté corriendo en el puerto 3005.");
    }
  });
});
