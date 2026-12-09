const el = id => document.getElementById(id);
const by = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const sections = by('main > section');
const navigation = by('nav a');
const announce = message => { el('estado').textContent = message; };
const applied = new Set();
const saved = new Map();
const studentJobs = [
  { id: 'web', title: 'Practicante de desarrollo web', company: 'Taller Digital', mode: 'Híbrido', type: 'Práctica', close: '20 dic.', pay: 'S/ 1 200', skills: 'HTML y JavaScript básico. Convenio de prácticas.' },
  { id: 'ux', title: 'Asistente de diseño UX', company: 'Estudio Norte', mode: 'Remoto', type: 'Primer empleo', close: '23 dic.', pay: 'S/ 1 800', skills: 'Portafolio básico y fundamentos de investigación.' }
];
const professionalJobs = [
  { id: 'datos', title: 'Analista de datos sénior', company: 'Nodo Analítico', pay: 6500, mode: 'Híbrido', place: 'Lima', benefit: 'Seguro de salud', growth: 'Presupuesto de formación', skills: ['SQL', 'Python'] },
  { id: 'bi', title: 'Líder de BI', company: 'Horizonte BI', pay: 7500, mode: 'Remoto', place: 'Perú', benefit: 'Horario flexible', growth: 'Mentoría de liderazgo', skills: ['SQL', 'Power BI'] }
];
const paths = {
  'Análisis de datos': [
    ['Fundamentos de SQL', 'Python para análisis de datos', 'Visualización de información'],
    ['Limpieza con hojas de cálculo', 'Consultas SQL aplicadas', 'Proyecto de visualización']
  ],
  'Diseño UX': [
    ['Entrevistas con usuarios', 'Wireframes', 'Prueba de usabilidad'],
    ['Evaluación heurística', 'Prototipos accesibles', 'Caso de portafolio']
  ]
};
let posting;
let starter;
let alternate = 0;
let storedPath = '';
const completed = new Map();
const selectedPro = new Set(professionalJobs.map(job => job.id));

function navigate(focus = false) {
  const id = location.hash.slice(1);
  const target = sections.find(section => section.id === id) ?? sections[0];
  sections.forEach(section => { section.hidden = target !== section; });
  navigation.forEach(link => {
    if (link.hash === '#' + target.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (focus) {
    target.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    announce('');
  }
}
window.addEventListener('hashchange', () => {
  if (!location.hash || sections.some(section => '#' + section.id === location.hash)) navigate(true);
});
navigation.forEach(link => link.addEventListener('click', () => {
  if (location.hash === link.hash) navigate(true);
}));

function renderStudent() {
  const values = new FormData(el('filtros'));
  const query = values.get('buscar').trim().toLocaleLowerCase('es');
  const mode = values.get('modalidad');
  const type = values.get('tipo');
  const matches = studentJobs.filter(job =>
    (job.title + ' ' + job.company).toLocaleLowerCase('es').includes(query) &&
    (mode === 'Todas' || mode === job.mode) && (type === 'Todos' || type === job.type)
  );
  el('ofertas').innerHTML = matches.length ? matches.map(job => `
    <article class="card" id="oferta-${job.id}">
      <h3 tabindex="-1">${job.title}</h3>
      <p>${job.company} · ${job.mode} · ${job.pay} · Cierra el ${job.close}</p>
      <details><summary>Ver requisitos y condiciones</summary><p>${job.skills}</p></details>
      <div class="actions">
        <button class="secondary" data-save="${job.id}" aria-pressed="${saved.has(job.id)}">Guardar oferta</button>
        <button data-apply="${job.id}">${applied.has(job.id) ? 'Ver estado' : 'Revisar postulación'}</button>
      </div>
    </article>`).join('') : '<p>Sin resultados. Cambia la búsqueda o limpia los filtros.</p>';
  return matches.length;
}
function studentTracking() {
  const items = studentJobs.filter(job => saved.has(job.id) || applied.has(job.id));
  el('seguimiento-s1').innerHTML = items.length ? items.map(job => `
    <div>
      <h3>${job.title}</h3>
      <p>${applied.has(job.id) ? 'Estado: recibida (simulación).' : 'Estado: guardada.'}</p>
      ${saved.has(job.id) ? `<label class="check"><input type="checkbox" data-remind="${job.id}" ${saved.get(job.id) ? 'checked' : ''}> Recordatorio interno · ${job.close}</label>` : ''}
    </div>`).join('') : '<p>Aún no hay ofertas guardadas ni postulaciones.</p>';
}
el('filtros').addEventListener('submit', event => {
  event.preventDefault();
  announce('Resultados: ' + renderStudent());
});
el('filtros').addEventListener('reset', () => requestAnimationFrame(() => {
  announce('Filtros restablecidos. Resultados: ' + renderStudent());
}));
el('ofertas').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { save, apply } = button.dataset;
  if (save) {
    if (saved.has(save)) saved.delete(save);
    else saved.set(save, false);
    button.setAttribute('aria-pressed', String(saved.has(save)));
    studentTracking();
    announce(saved.has(save) ? 'Oferta guardada.' : 'Oferta retirada de guardados.');
  }
  if (apply) openApplication(studentJobs.find(job => job.id === apply), button);
});
el('seguimiento-s1').addEventListener('change', event => {
  const { remind } = event.target.dataset;
  if (remind) {
    saved.set(remind, event.target.checked);
    announce(event.target.checked ? 'Recordatorio interno marcado para esta sesión.' : 'Recordatorio interno desactivado.');
  }
});
function recommend() {
  el('panel-recomendacion').hidden = !el('recomendar').checked;
  const interest = el('interes').value;
  const job = interest === 'Desarrollo web' ? studentJobs[0] : studentJobs[1];
  el('recomendacion').textContent = job.title + '. Motivo: coincide con tu interés en ' + interest + '.';
  el('abrir-recomendacion').dataset.job = job.id;
  el('abrir-recomendacion').hidden = false;
  el('descartar').disabled = false;
}
el('recomendar').addEventListener('change', () => {
  recommend();
  announce(el('recomendar').checked ? 'Recomendaciones activadas.' : 'Recomendaciones desactivadas. Puedes seguir buscando.');
});
el('interes').addEventListener('change', recommend);
el('abrir-recomendacion').addEventListener('click', event => {
  el('filtros').reset();
  requestAnimationFrame(() => {
    const offer = el('oferta-' + event.target.dataset.job);
    offer.querySelector('details').open = true;
    offer.querySelector('h3').focus();
  });
});
el('descartar').addEventListener('click', () => {
  el('recomendacion').textContent = 'Sugerencia descartada. Cambia tu interés para consultar otra.';
  el('interes').focus();
  el('descartar').disabled = true;
  el('abrir-recomendacion').hidden = true;
  announce('Sugerencia descartada.');
});

function compare(renderChoices = false) {
  const mode = el('modalidad-pro').value;
  const minimum = Number(el('sueldo').value);
  const available = professionalJobs.filter(job =>
    (mode === 'Todas' || job.mode === mode) && job.pay >= minimum
  );
  if (renderChoices) {
    el('seleccion').innerHTML = available.length ? available.map(job =>
      `<label class="check"><input type="checkbox" value="${job.id}" ${selectedPro.has(job.id) ? 'checked' : ''}> ${job.title}</label>`
    ).join('') : '<p>Sin ofertas para los filtros seleccionados.</p>';
  }
  const jobs = available.filter(job => selectedPro.has(job.id));
  const columns = [
    ['Sueldo mensual', job => 'S/ ' + new Intl.NumberFormat('es-PE').format(job.pay)],
    ['Modalidad', job => job.mode], ['Lugar', job => job.place],
    ['Beneficio', job => job.benefit], ['Crecimiento', job => job.growth]
  ];
  el('comparacion').innerHTML = jobs.length ? `
    <table aria-label="Condiciones de las ofertas seleccionadas">
      <thead><tr><th scope="col">Condición</th>${jobs.map(job => `<th scope="col">${job.title}</th>`).join('')}</tr></thead>
      <tbody>${columns.map(([label, value]) => `<tr><th scope="row">${label}</th>${jobs.map(job => `<td>${value(job)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>` : '<p>Selecciona una oferta disponible para consultar sus condiciones.</p>';
}
['modalidad-pro', 'sueldo'].forEach(id => el(id).addEventListener('change', () => compare(true)));
el('seleccion').addEventListener('change', event => {
  const { checked, value } = event.target;
  if (checked) selectedPro.add(value);
  else selectedPro.delete(value);
  compare();
});
const chosenJob = () => professionalJobs.find(job => job.id === el('oferta-pro').value);
const declared = () => new FormData(el('compatibilidad')).getAll('competencia');
function verification(show = true) {
  const job = chosenJob();
  const skills = declared();
  el('requisitos-originales').textContent = job.title + ' · Requisitos de la publicación de ejemplo: ' + job.skills.join(', ') + '.';
  el('verificacion').innerHTML = show ? `
    <ul>${job.skills.map(skill => `<li>${skill} · ${skills.includes(skill) ? 'Declarado en tu perfil' : 'Pendiente de verificar'}</li>`).join('')}</ul>
    <p>Compara con la publicación. La coincidencia no equivale a elegibilidad.</p>` :
    '<p>Verifica de nuevo para actualizar el resultado.</p>';
  el('postular-pro').textContent = applied.has(job.id) ? 'Ver estado' : 'Revisar postulación';
}
el('compatibilidad').addEventListener('change', () => verification(false));
el('compatibilidad').addEventListener('submit', event => {
  event.preventDefault();
  verification();
  announce('Requisitos actualizados según las competencias declaradas.');
});
el('postular-pro').addEventListener('click', event => openApplication(chosenJob(), event.currentTarget));
function professionalTracking() {
  const jobs = professionalJobs.filter(job => applied.has(job.id));
  el('seguimiento-s2').innerHTML = jobs.length ? jobs.map(job =>
    `<p><strong>${job.title}</strong> · Recibida (simulación). Evaluación y entrevista pendientes.</p>`
  ).join('') : '<p>Aún no hay procesos iniciados.</p>';
}

function openApplication(job, trigger) {
  if (applied.has(job.id)) {
    announce(job.title + ': postulación recibida en la simulación.');
    return;
  }
  posting = job;
  starter = trigger;
  const pending = job.skills instanceof Array ? job.skills.filter(skill => !declared().includes(skill)) : [];
  el('resumen-postulacion').textContent = job.title + ' · ' + job.company +
    '. Perfil precargado: Persona de ejemplo. No se envían datos.' +
    (pending.length ? ' Pendiente de verificar: ' + pending.join(', ') + '.' : '');
  el('form-postular').reset();
  el('postulacion').showModal();
}
el('cancelar').addEventListener('click', () => el('postulacion').close());
el('postulacion').addEventListener('close', () => starter?.focus());
el('form-postular').addEventListener('submit', event => {
  event.preventDefault();
  applied.add(posting.id);
  starter.textContent = 'Ver estado';
  el('postulacion').close();
  studentTracking();
  professionalTracking();
  announce('Postulación recibida en la simulación.');
});

function renderRoute() {
  const goal = el('objetivo').value;
  const key = goal + alternate;
  const steps = paths[goal][alternate];
  const done = completed.get(key) ?? new Set();
  el('motivo-ruta').textContent = 'Sugerencia para tu objetivo: ' + goal + '. Puedes cambiarlo o elegir otra ruta.';
  el('ruta').innerHTML = `<p>Duración de ejemplo: 6 semanas. Constancia sujeta a la oferta formativa.</p><ol>${steps.map((step, index) => `
    <li><label class="check"><input type="checkbox" data-step="${index}" ${done.has(index) ? 'checked' : ''}> ${step}</label></li>`).join('')}</ol>
    <p id="progreso">Progreso: ${done.size} de ${steps.length} módulos.</p>`;
  el('ruta-guardada').textContent = storedPath ? 'Ruta guardada: ' + storedPath + '.' : '';
}
el('objetivo').addEventListener('change', () => { alternate = 0; renderRoute(); announce('Objetivo actualizado.'); });
el('alternativa').addEventListener('click', () => { alternate = 1 - alternate; renderRoute(); announce('Ruta alternativa disponible.'); });
el('ruta').addEventListener('change', event => {
  const goal = el('objetivo').value;
  const key = goal + alternate;
  const done = completed.get(key) ?? new Set();
  const index = Number(event.target.dataset.step);
  if (event.target.checked) done.add(index);
  else done.delete(index);
  completed.set(key, done);
  el('progreso').textContent = `Progreso: ${done.size} de ${paths[goal][alternate].length} módulos.`;
  announce(el('progreso').textContent);
});
el('guardar-ruta').addEventListener('click', () => {
  const label = el('objetivo').value + (alternate ? ' (alternativa)' : ' (principal)');
  if (storedPath && storedPath !== label && !window.confirm('¿Reemplazar la ruta guardada por esta?')) {
    announce('Se conservó la ruta guardada.');
    return;
  }
  storedPath = label;
  renderRoute();
  announce('Ruta guardada para esta sesión.');
});
el('habilidades').addEventListener('submit', event => {
  event.preventDefault();
  const skills = new FormData(event.target).getAll('habilidad');
  const examples = { Excel: 'organización y lectura de datos', Comunicación: 'presentación de hallazgos', Investigación: 'formulación de preguntas y análisis' };
  el('evaluacion').textContent = skills.length ?
    skills.map(skill => skill + ': ' + examples[skill]).join('. ') + '.' :
    'Selecciona al menos una habilidad para ver su aplicación.';
  announce(el('evaluacion').textContent);
});
function renderNewJobs() {
  const sector = el('sector').value;
  const skill = el('entrada').value;
  const jobs = [
    { sector: 'Análisis de datos', skill: 'Excel', title: 'Analista júnior de operaciones · Remoto', description: 'Usa Excel y SQL inicial. Consultar el perfil permite detectar qué aprender antes de postular.' },
    { sector: 'Diseño UX', skill: 'Investigación', title: 'Asistente de investigación UX · Híbrido', description: 'Aplica entrevistas, síntesis de hallazgos y comunicación con equipos.' }
  ];
  const matches = jobs.filter(job =>
    (sector === 'Todos' || job.sector === sector) && (skill === 'Todas' || job.skill === skill)
  );
  el('nuevas-ofertas').innerHTML = matches.length ? matches.map(job =>
    `<details><summary>${job.title}</summary><p>${job.description}</p></details>`
  ).join('') : '<p>Sin coincidencias. Amplía el sector o la habilidad de entrada.</p>';
}
el('sector').addEventListener('change', renderNewJobs);
el('entrada').addEventListener('change', renderNewJobs);

navigate();
renderStudent();
studentTracking();
recommend();
compare(true);
verification();
professionalTracking();
renderRoute();
renderNewJobs();
