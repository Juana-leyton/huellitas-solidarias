let refugiosCache = [];

async function loadRefugios() {
  const sel = document.querySelector('select[name="refuge_id"]');
  const r = await fetch('/api/refugios');
  const data = await r.json();

  refugiosCache = data; // <-- Se guardan los refugios en memoria

  data.forEach(x => {
    const opt = document.createElement('option');
    opt.value = x.id;
    opt.textContent = x.nombre + ' - ' + x.direccion;
    sel.appendChild(opt);
  });
}

document.querySelector('select[name="refuge_id"]').addEventListener('change', (e) => {
  const selectedId = parseInt(e.target.value);
  const refugio = refugiosCache.find(r => r.id === selectedId);

  if (refugio) {
    document.querySelector('input[name="lat"]').value = refugio.lat || '';
    document.querySelector('input[name="lng"]').value = refugio.lng || '';
  }
});

async function loadAdoptions() {
  const r = await fetch('/api/adoptions');
  const data = await r.json();

  const div = document.getElementById('adoptions-list');
  div.innerHTML = "";

  data.forEach(a => {
    const card = document.createElement("div");
    card.className = "adoption-card";

    const foto = a.mascota_foto || "https://via.placeholder.com/200x150?text=Sin+foto";

    card.innerHTML = `
      <img src="${foto}" class="adoption-photo">

      <div class="adoption-info">
        <h3>Nombre Mascota: ${a.mascota_nombre}</h3>
        <p><strong>Adoptante:</strong> ${a.usuario_nombre}</p>
        <p><strong>Estado:</strong> ${a.estado || "pendiente"}</p>
        <p><strong>Comentario:</strong> ${a.message || ""}</p>
      </div>
    `;

    div.appendChild(card);
  });
}

async function update(id, status) {
      await fetch('/api/adoptions/' + id, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({status}) });
      loadAdoptions();
}

document.getElementById('create-animal').addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target;
      const data = Object.fromEntries(new FormData(form).entries());
      const res = await fetch('/api/mascotas', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) });
      const json = await res.json();
      document.getElementById('create-result').textContent = json.id ? 'Animal creado id: ' + json.id : JSON.stringify(json);
      form.reset();
});

loadRefugios();
loadAdoptions();

document.getElementById("foto").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("foto", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData
  });

  const data = await res.json();

  if (data.url) {
    document.querySelector('input[name="foto_url"]').value = data.url;
    alert("Foto cargada correctamente");
  }
});
