// ===== Cursor spotlight effect =====
document.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth) * 100;
  const y = (e.clientY / window.innerHeight) * 100;
  document.documentElement.style.setProperty('--cursor-x', `${x}%`);
  document.documentElement.style.setProperty('--cursor-y', `${y}%`);
});

// ===== Footer year =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Nav active-state on scroll =====
const sections = document.querySelectorAll('#home, #work');
const navLinks = document.querySelectorAll('.nav-link');
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((l) => l.classList.toggle('active', l.dataset.section === entry.target.id));
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);
sections.forEach((s) => navObserver.observe(s));

// ===== Render gallery =====
function renderGallery(projects) {
  const gallery = document.getElementById('gallery');
  const empty = document.getElementById('gallery-empty');
  currentProjects = projects;

  if (!projects.length) {
    empty.hidden = false;
    return;
  }

  gallery.innerHTML = projects
    .map((p, i) => {
      const isVideo = p.type === 'video';
      const media = p.thumbnail
        ? `<img class="card-media" src="${p.thumbnail}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.outerHTML='<div class=\\'card-empty-media\\'>Image not found</div>'" />`
        : `<div class="card-empty-media">No preview yet</div>`;

      return `
        <article class="card" data-index="${i}">
          ${media}
          ${isVideo ? '<span class="card-badge">▶ VIDEO</span>' : ''}
          <div class="card-overlay">
            <div class="card-title">${escapeHtml(p.title || 'Untitled')}</div>
            ${p.description ? `<div class="card-desc">${escapeHtml(p.description)}</div>` : ''}
          </div>
        </article>`;
    })
    .join('');

  gallery.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('click', () => openLightbox(Number(card.dataset.index)));
  });
}

// ===== Lightbox =====
const lightbox = document.getElementById('lightbox');
const lbContent = lightbox.querySelector('.lightbox-content');
const lbCaption = lightbox.querySelector('.lightbox-caption');
let currentProjects = [];
let currentProjectIndex = 0;

function showProject(index) {
  if (!currentProjects.length) return;
  currentProjectIndex = (index + currentProjects.length) % currentProjects.length;
  const p = currentProjects[currentProjectIndex];

  if (p.type === 'video' && p.media) {
    lbContent.innerHTML = `<iframe src="${p.media}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  } else if (p.media) {
    lbContent.innerHTML = `<img src="${p.media}" alt="${escapeHtml(p.title)}" onerror="this.outerHTML='<div class=\\'card-empty-media\\' style=\\'width:60vw;height:50vh\\'>Full image not found</div>'" />`;
  } else {
    lbContent.innerHTML = `<div class="card-empty-media" style="width:60vw;height:50vh">No media for this project yet</div>`;
  }
  lbCaption.textContent = [p.title, p.description].filter(Boolean).join(' — ');
}

function openLightbox(index) {
  showProject(index);
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.hidden = true;
  lbContent.innerHTML = ''; // stops video playback
  document.body.style.overflow = '';
}

lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showProject(currentProjectIndex - 1));
lightbox.querySelector('.lightbox-next').addEventListener('click', () => showProject(currentProjectIndex + 1));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  if (e.key === 'ArrowLeft' && !lightbox.hidden) showProject(currentProjectIndex - 1);
  if (e.key === 'ArrowRight' && !lightbox.hidden) showProject(currentProjectIndex + 1);
});

// ===== Helpers =====
function escapeHtml(str = '') {
  return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ===== Load projects =====
fetch('projects.json')
  .then((r) => {
    if (!r.ok) throw new Error('projects.json not found');
    return r.json();
  })
  .then(renderGallery)
  .catch((err) => {
    console.error(err);
    document.getElementById('gallery-empty').hidden = false;
  });
