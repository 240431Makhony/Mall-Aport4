const $ = (selector) => document.querySelector(selector);

// Music is started directly from the envelope click (a user gesture),
// because browsers generally block audible autoplay on page load.
const soundButton = document.getElementById('sound');
const waltzAudio = document.getElementById('waltzAudio');

function updateMusicButton() {
  if (!soundButton || !waltzAudio) return;
  const label = soundButton.querySelector('span');
  // The button describes the ACTION available on the next click.
  const action = waltzAudio.paused ? 'МУЗЫКА ВКЛ.' : 'МУЗЫКА ВЫКЛ.';
  if (label) label.textContent = action;
  soundButton.setAttribute('aria-pressed', String(!waltzAudio.paused));
  soundButton.setAttribute(
    'aria-label',
    waltzAudio.paused ? 'Включить классический вальс' : 'Выключить классический вальс'
  );
}

async function startWaltz() {
  if (!waltzAudio) return false;
  waltzAudio.volume = 0.58;
  try {
    // Invoke play immediately while still inside the envelope click gesture.
    await waltzAudio.play();
    updateMusicButton();
    return true;
  } catch (error) {
    console.warn('Автозапуск вальса не удался; используйте кнопку музыки:', error);
    updateMusicButton();
    return false;
  }
}

if (waltzAudio) {
  waltzAudio.addEventListener('play', updateMusicButton);
  waltzAudio.addEventListener('pause', updateMusicButton);
  waltzAudio.addEventListener('ended', updateMusicButton);
  updateMusicButton();
}

if (soundButton && waltzAudio) {
  soundButton.addEventListener('click', async () => {
    soundButton.disabled = true;
    try {
      if (waltzAudio.paused) {
        await startWaltz();
      } else {
        waltzAudio.pause();
        updateMusicButton();
      }
    } finally {
      soundButton.disabled = false;
    }
  });
}

const envelopeScreen = $('#envelopeScreen');
const openEnvelope = $('#openEnvelope');
let invitationOpened = false;

if (openEnvelope && envelopeScreen) {
  openEnvelope.addEventListener('click', () => {
    if (invitationOpened) return;
    invitationOpened = true;

    // Start music immediately on the same click that opens the envelope.
    // Do not wait for the envelope animation or a later timeout.
    startWaltz();

    document.body.classList.add('opening');
    envelopeScreen.classList.add('is-opening');
    openEnvelope.classList.add('is-opening');
    window.setTimeout(() => {
      document.body.classList.remove('locked', 'opening');
      document.body.classList.add('opened');
    }, 920);
    window.setTimeout(() => envelopeScreen.remove(), 1550);
  });
}

const target = new Date('2026-12-18T17:00:00+05:00').getTime();
function tick() {
  const remaining = Math.max(0, target - Date.now());
  const values = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining % 86400000) / 3600000),
    minutes: Math.floor((remaining % 3600000) / 60000),
    seconds: Math.floor((remaining % 60000) / 1000)
  };
  for (const [id, value] of Object.entries(values)) {
    const node = $('#' + id);
    if (node) node.textContent = String(value).padStart(2, '0');
  }
}
tick();
window.setInterval(tick, 1000);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
}

const inviteButton = $('#openInvite');
if (inviteButton) inviteButton.addEventListener('click', () => {
  const invitation = $('#invitation');
  if (invitation) invitation.scrollIntoView({ behavior: 'smooth' });
  const toast = $('#toast');
  if (toast) {
    toast.classList.add('show');
    window.setTimeout(() => toast.classList.remove('show'), 2200);
  }
});

const canvas = $('#particles');
if (canvas) {
  const context = canvas.getContext('2d');
  let width = 0, height = 0, particles = [];
  function resizeParticles() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.width = window.innerWidth * ratio;
    height = canvas.height = window.innerHeight * ratio;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    particles = Array.from({ length: Math.min(65, Math.floor(window.innerWidth / 14)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: (Math.random() * 1.5 + 0.4) * ratio,
      alpha: Math.random() * 0.6 + 0.15,
      speed: (Math.random() * 0.22 + 0.05) * ratio
    }));
  }
  resizeParticles();
  window.addEventListener('resize', resizeParticles);
  function drawParticles() {
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      context.beginPath();
      context.fillStyle = `rgba(231,183,105,${particle.alpha})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
      particle.y -= particle.speed;
      if (particle.y < 0) {
        particle.y = height;
        particle.x = Math.random() * width;
      }
    }
    window.requestAnimationFrame(drawParticles);
  }
  drawParticles();
}
