async function fetchAnimals() {
  const res = await fetch('/api/mascotas');
  const animals = await res.json();
  renderAnimals(animals);
  renderMapPlaceholder(animals);
}

function renderAnimals(list) {
  const cont = document.getElementById('animals-list');
  const tpl = document.getElementById('animal-card-template');
  cont.innerHTML = '';

  list.forEach(a => {
    const el = tpl.content.cloneNode(true);

    const img = el.querySelector('.photo');
    img.src = a.foto_url || 'https://via.placeholder.com/300x200?text=Sin+foto';
    el.querySelector('.name').textContent = a.nombre || 'Sin nombre';
    el.querySelector('.species').textContent = `${a.especie || 'N/D'} • ${a.edad || ''}`;
    el.querySelector('.refuge').textContent = `Refugio: ${a.refugio_nombre || ''}`;
    const view = el.querySelector('.view-btn');
    view.addEventListener('click', () => openModal(a));
    const adopt = el.querySelector('.adopt-btn');
    adopt.addEventListener('click', () => openAdoptionForm(a));
    cont.appendChild(el);
  });
}

function renderMapPlaceholder(list) {
  const p = document.getElementById('map-placeholder');
  if (!list.length) { p.textContent = 'No hay ubicaciones.'; return; }
  p.textContent = list.map(x => `${x.name || 'Animal'} (${x.lat ? x.lat.toFixed(3) : 'N/A'}, ${x.lng ? x.lng.toFixed(3) : 'N/A'})`).join(' | ');
}

function openModal(a) {
  const body = document.getElementById('modal-body');
  body.innerHTML = `
    <h3>${a.nombre} - ${a.especie}</h3>
    <img src="${a.foto_url}" style="max-width:100%;height:auto;border-radius:6px"/>
    <p><strong>Edad:</strong> ${a.edad}</p>
    <p><strong>Salud:</strong> ${a.salud}</p>
    <p><strong>Refugio:</strong> ${a.refugio_nombre || 'N/D'}
       ${a.refugio_direccion ? '('+a.refugio_direccion+')' : ''}</p>
  `;
  document.getElementById('modal').classList.remove('hidden');
}

document.getElementById('modal-close').addEventListener('click', () => {
  document.getElementById('modal').classList.add('hidden');
});

function openAdoptionForm(animal) {
  const body = document.getElementById('modal-body');
  body.innerHTML = `
    <h3>Solicitar adopción: ${animal.name}</h3>
    <form id="adopt-form">
      <input type="hidden" name="animal_id" value="${animal.id}" />
      <input id="u-name" name="name" placeholder="Tu nombre" required />
      <input id="u-email" name="email" placeholder="Tu correo" required />
      <textarea name="message" placeholder="Mensaje (por qué quieres adoptar)"></textarea>
      <button type="submit">Enviar solicitud</button>
    </form>
  `;
  document.getElementById('modal').classList.remove('hidden');
  document.getElementById('adopt-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.querySelector('input[name="name"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const message = form.querySelector('textarea[name="message"]').value.trim();
    const uRes = await fetch('/api/users', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ name, email })
    });
    const user = await uRes.json();
    const adoptionRes = await fetch('/api/adoptions', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ user_id: user.id, animal_id: animal.id, message })
    });
    const adoption = await adoptionRes.json();
    alert('Solicitud enviada (id: ' + adoption.id + '). El refugio la revisará, pronto estaremos en contacto contigo.');
    document.getElementById('modal').classList.add('hidden');
  });
}

document.getElementById('register-form').addEventListener('submit', async e => {
  e.preventDefault();
  const name = document.getElementById('r-name').value.trim();
  const email = document.getElementById('r-email').value.trim();
  const res = await fetch('/api/users', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({name, email})});
  const json = await res.json();
  document.getElementById('register-result').textContent = json.id ? 'Usuario registrado id: '+json.id : JSON.stringify(json);
});

fetchAnimals();
