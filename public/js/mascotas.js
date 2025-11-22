document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("pets-container");

  fetch("/api/mascotas")
    .then(res => res.json())
    .then(data => {
      container.innerHTML = "";

      data.forEach(m => {
        const card = document.createElement("div");
        card.className = "pet-card";

        card.innerHTML = `
          <img src="${m.foto_url}" alt="${m.nombre}">
          <div class="pet-info">
            <h3>${m.nombre}</h3>
            <p><strong>Especie:</strong> ${m.especie}</p>
            <p><strong>Edad:</strong> ${m.edad}</p>
            <p><strong>Refugio:</strong> ${m.refugio_nombre || "N/A"}</p>
          </div>

          <button class="adopt-btn">Adoptar</button>
        `;

        // Evento del botón Adoptar
        const adoptBtn = card.querySelector(".adopt-btn");
        adoptBtn.addEventListener("click", () => openAdoptionModal(m));

        container.appendChild(card);
      });
    })
    .catch(err => {
      console.error("Error cargando mascotas:", err);
      container.innerHTML = "<p>Error al cargar las mascotas.</p>";
    });
});


// Función: abrir el formulario de adopción
function openAdoptionModal(m) {
  document.getElementById("adopt-modal").classList.remove("hidden");

  document.getElementById("adopt-pet-img").src = m.foto_url;
  document.getElementById("adopt-pet-name").textContent = m.nombre;

  document.getElementById("adopt-pet-info").textContent =
    `${m.especie} • ${m.edad}`;

  document.getElementById("adopt-pet-refuge").textContent =
    `Refugio: ${m.refugio_nombre}`;

  document.getElementById("animal-id").value = m.id;
}

// Cerrar el formulario de adopción
document.getElementById("close-adopt-modal").addEventListener("click", () => {
  document.getElementById("adopt-modal").classList.add("hidden");
});


// Enviar solicitud de adopción
document.getElementById("adopt-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const nombre = document.getElementById("adopt-name").value.trim();
  const correo = document.getElementById("adopt-email").value.trim();
  const message = document.getElementById("adopt-message").value.trim();
  const animal_id = document.getElementById("animal-id").value;

  // Crear usuario
  const userRes = await fetch("/api/usuarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, correo, rol: "adoptante" })
  });
  const user = await userRes.json();

  // Crear solicitud de adopción
  const adoptRes = await fetch("/api/adoptions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: user.id,
      animal_id,
      message
    })
  });

  const adoptData = await adoptRes.json();

  alert("Solicitud enviada. ID: " + adoptData.id);

  // Cerrar formulario de adopción
  document.getElementById("adopt-modal").classList.add("hidden");
});
