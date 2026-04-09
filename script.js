const canvas = document.getElementById('three-canvas');
const logoContainer = document.getElementById('logo-container');
const tagline = document.getElementById('tagline');
const enterBtn = document.getElementById('enter-btn');
const dashboard = document.getElementById('dashboard');
const sceneEl = document.getElementById('scene');
const ticker = document.getElementById('ticker');

let width = window.innerWidth;
let height = window.innerHeight;
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 2200);
camera.position.set(0, 0, 42);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(width, height);
renderer.setClearColor(0x050509, 1);
renderer.shadowMap.enabled = true;

const ambientLight = new THREE.AmbientLight(0x99b4ff, 0.64);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0xc8f1ff, 1.8, 180);
pointLight.position.set(18, 24, 60);
scene.add(pointLight);
const rimLight = new THREE.PointLight(0xa9d8ff, 0.9, 220);
rimLight.position.set(-24, 8, 50);
scene.add(rimLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.7);
dirLight.position.set(-16, -10, 40);
scene.add(dirLight);

const particleGroup = new THREE.Group();
scene.add(particleGroup);

const backdrop = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 140),
  new THREE.MeshStandardMaterial({
    color: 0x08101f,
    emissive: 0x0a2345,
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.82,
    roughness: 0.4,
    metalness: 0.55,
  })
);
backdrop.position.set(0, 0, -34);
scene.add(backdrop);

const glowRing = new THREE.Mesh(
  new THREE.TorusGeometry(30, 0.8, 28, 180),
  new THREE.MeshBasicMaterial({ color: 0x79baf3, transparent: true, opacity: 0.12 })
);
glowRing.rotation.x = Math.PI * 0.48;
glowRing.position.z = -28;
scene.add(glowRing);

let particleMesh;
let particleTargets = [];
let particleData = [];
let convergenceStarted = false;
const baseColor = new THREE.Color(0xcfe7ff);

function createTargetPoints(text) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = 1200;
  canvas.height = 320;
  context.fillStyle = 'black';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = 'white';
  context.font = 'bold 240px Inter, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const positions = [];
  const step = 8;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const index = (y * canvas.width + x) * 4;
      const value = imageData[index];
      if (value > 128 && Math.random() > 0.6) {
        const nx = (x - canvas.width / 2) * 0.084;
        const ny = (canvas.height / 2 - y) * 0.08;
        const nz = (Math.random() - 0.5) * 8;
        positions.push(new THREE.Vector3(nx, ny, nz));
      }
    }
  }
  return positions;
}

function createParticles(targets) {
  const count = targets.length;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  particleTargets = targets;

  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 220;
    const y = (Math.random() - 0.5) * 120;
    const z = (Math.random() - 0.5) * 160;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    colors[i * 3] = 0.85;
    colors[i * 3 + 1] = 0.94;
    colors[i * 3 + 2] = 1;
    sizes[i] = 3.2 + Math.random() * 2.4;

    particleData[i] = {
      velocity: new THREE.Vector3((Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.45),
      acceleration: new THREE.Vector3(),
      wobble: Math.random() * Math.PI * 2,
      target: targets[i].clone(),
    };
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    size: 2.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    map: createCircleTexture(),
    sizeAttenuation: true,
    alphaTest: 0.08,
  });

  particleMesh = new THREE.Points(geometry, material);
  particleGroup.add(particleMesh);
}

function createCircleTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.4, 'rgba(191,229,255,0.7)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.Texture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function updateParticles(delta) {
  if (!particleMesh) return;
  const positions = particleMesh.geometry.attributes.position.array;
  const time = performance.now() * 0.00045;

  for (let i = 0; i < particleData.length; i++) {
    const index = i * 3;
    const data = particleData[i];
    if (!convergenceStarted) {
      data.wobble += delta * 0.9;
      data.velocity.x += Math.sin(time + data.wobble) * 0.005;
      data.velocity.y += Math.cos(time * 1.2 + data.wobble) * 0.006;
      data.velocity.z += Math.sin(time * 1.4 + data.wobble) * 0.004;
    } else {
      const target = data.target;
      const px = positions[index];
      const py = positions[index + 1];
      const pz = positions[index + 2];
      const attraction = new THREE.Vector3(target.x - px, target.y - py, target.z - pz).multiplyScalar(0.024);
      data.velocity.add(attraction);
      data.velocity.multiplyScalar(0.92);
    }

    positions[index] += data.velocity.x;
    positions[index + 1] += data.velocity.y;
    positions[index + 2] += data.velocity.z;
  }

  particleMesh.geometry.attributes.position.needsUpdate = true;
}

function prepareScene() {
  const targets = createTargetPoints('MORROW');
  createParticles(targets);
  logoContainer.style.opacity = 0;
  tagline.style.opacity = 0;
  enterBtn.style.opacity = 0;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to(sceneEl, { '--metal-opacity': 1, duration: 1.5 }, 0.3);
  tl.to(sceneEl, { '--metal-grid': 0.08, duration: 1.7 }, 0.5);
  tl.to(particleGroup.rotation, { y: 0.35, duration: 4, ease: 'slow' }, 0);
  tl.to(particleGroup.position, { z: -28, duration: 3.2, ease: 'power2.out' }, 0);
  tl.to(particleMesh.material, { opacity: 1, duration: 0.8 }, 0.2);
  tl.addLabel('storm', 0.7);
  tl.to(particleGroup.position, { x: 0, duration: 2.2, ease: 'power2.inOut' }, 'storm+=0.8');
  tl.to(particleGroup.rotation, { y: 0.05, x: -0.08, duration: 3, ease: 'power2.inOut' }, 'storm+=0.8');
  tl.to(particleGroup.scale, { x: 0.98, y: 0.98, z: 0.98, duration: 3 }, 'storm');
  tl.call(() => {
    convergenceStarted = true;
  }, null, 'storm+=1.8');
  tl.call(() => {
    gsap.to(logoContainer, { opacity: 1, duration: 1.2 });
    gsap.to(tagline, { opacity: 1, y: 0, duration: 1.1, delay: 0.3 });
    gsap.to(enterBtn, { opacity: 1, y: 0, duration: 1.1, delay: 0.45 });
    logoContainer.classList.remove('hidden');
    tagline.classList.remove('hidden');
    enterBtn.classList.remove('hidden');
  }, null, 'storm+=2.3');

  gsap.to('#logo-card', { y: 0, duration: 1.2, ease: 'power3.out', delay: 2.2 });
  gsap.to('#logo-text', { scale: 1.01, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
}

function declareInteractions() {
  window.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = (event.clientY / window.innerHeight) * 2 - 1;
    targetX = mouseX * 8;
    targetY = mouseY * 6;
    const offsetX = -mouseX * 10;
    const offsetY = -mouseY * 8;
    particleGroup.rotation.y = offsetX * 0.004;
    particleGroup.rotation.x = offsetY * 0.003;
    sceneEl.style.transform = `translate3d(${offsetX * 0.15}px, ${offsetY * 0.15}px, 0)`;
    logoContainer.style.transform = `translate(calc(-50% + ${offsetX * 0.4}px), calc(-50% + ${offsetY * 0.4}px))`;
  });

  enterBtn.addEventListener('mouseenter', () => {
    gsap.to(enterBtn, { scale: 1.05, duration: 0.28 });
  });
  enterBtn.addEventListener('mouseleave', () => {
    gsap.to(enterBtn, { scale: 1, duration: 0.28 });
  });
  enterBtn.addEventListener('click', transitionToDashboard);
}

function transitionToDashboard() {
  enterBtn.disabled = true;
  gsap.timeline({ defaults: { ease: 'power2.inOut' } })
    .to(sceneEl, { y: '-100%', duration: 1.4 }, 0)
    .to(sceneEl, { opacity: 0, duration: 1.2 }, 0)
    .to(dashboard, { opacity: 1, y: 0, duration: 1.4 }, 0.45)
    .to(dashboard, { pointerEvents: 'auto', duration: 0 }, 1.4)
    .call(animateDashboard, null, 0.5);
}

function animateDashboard() {
  const growthValue = document.getElementById('growth-value');
  gsap.to(growthValue, { innerText: 42.1, duration: 2.4, roundProps: 'innerText', ease: 'power2.out' });
  gsap.to('.macro .area-fill', { height: '72%', duration: 2.2, ease: 'power3.out' });
  gsap.from('.signal-list li', { y: 24, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'power3.out' });
  gsap.from('.risk-pill', { y: 24, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'power3.out' });
}

function animateTicker() {
  const text = ticker.textContent;
  ticker.textContent = text + ' • ' + text;
  gsap.to(ticker, { x: '-50%', duration: 26, repeat: -1, ease: 'none' });
}

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener('resize', resize);

document.addEventListener('scroll', (event) => {
  const scrollY = window.scrollY;
  sceneEl.style.transform = `translate3d(0, ${scrollY * 0.14}px, 0)`;
  // Add scroll physics to particles
  if (particleGroup) {
    const scrollFactor = Math.min(scrollY / 1000, 1);
    particleGroup.position.y = -scrollFactor * 20;
    particleGroup.rotation.z = scrollFactor * 0.1;
  }
});

let lastTime = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const delta = (now - lastTime) * 0.001;
  lastTime = now;
  updateParticles(delta);
  renderer.render(scene, camera);
}

prepareScene();
declareInteractions();
animateTicker();
requestAnimationFrame(animate);

// Scroll-triggered animations
gsap.registerPlugin(ScrollTrigger);

gsap.utils.toArray('.scroll-section').forEach((section, i) => {
  gsap.to(section.querySelector('.section-content'), {
    opacity: 1,
    y: 0,
    duration: 1.2,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: section,
      start: 'top 80%',
      end: 'bottom 20%',
      toggleActions: 'play none none reverse'
    }
  });
});

// Advanced parallax for tech items
gsap.utils.toArray('.tech-item').forEach((item, i) => {
  gsap.to(item, {
    y: -30,
    ease: 'none',
    scrollTrigger: {
      trigger: item,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
});

// Future metrics count-up
gsap.to('.metric .number', {
  innerText: (i, target) => {
    const values = ['99.7%', '0.001s', '24/7'];
    return values[i];
  },
  duration: 2,
  ease: 'power2.out',
  scrollTrigger: {
    trigger: '.future-metrics',
    start: 'top 80%',
    toggleActions: 'play none none reverse'
  }
});

// Subtle glow animation on tech items
gsap.utils.toArray('.tech-item').forEach((item) => {
  gsap.to(item, {
    boxShadow: '0 32px 80px rgba(84, 196, 255, 0.15)',
    duration: 2,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    delay: Math.random() * 2
  });
});
