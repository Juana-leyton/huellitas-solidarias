  const modal = document.getElementById("contact-modal");
  const openBtn = document.querySelector(".btn-primary"); // botón Escríbenos (abre la ventana emergente)
  const closeBtn = document.getElementById("close-modal");

  openBtn.addEventListener("click", (e) => {
    e.preventDefault(); // evita que vaya a otra página
    modal.classList.remove("hidden");
  });

  closeBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  // Cerrar al hacer clic fuera
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
