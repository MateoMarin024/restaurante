const API_URL = "http://localhost:3005";

document.addEventListener("DOMContentLoaded", () => {
  const btnGuardar = document.querySelector(".btn-guardar");
  const inputUser = document.getElementById("user");
  const inputName = document.getElementById("name");
  const selectRol = document.getElementById("rol");
  const inputPassword = document.getElementById("password");

  btnGuardar.addEventListener("click", async () => {
    const user = inputUser.value.trim();
    const name = inputName.value.trim();
    const rol = selectRol.value;
    const password = inputPassword.value.trim();

    if (!user || !name || !password) {
      alert("Completa todos los campos");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, name, rol, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "No se pudo registrar el usuario");
        return;
      }

      alert("Usuario registrado correctamente. Ahora inicia sesión.");
      window.location.href = "login.html";
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor. Revisa que el backend esté corriendo en el puerto 3005.");
    }
  });
});
