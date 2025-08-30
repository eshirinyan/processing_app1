let img = null;
let gfx = null;        // optional offscreen resized image
let dropZone, fileInput, saveBtn, clearBtn, dotSlider;
let smallPoint = 2, largePoint = 40; // slider controls size
let ready = false;

// Fit very large images to the viewport to save memory on mobile
function fitImageToViewport(srcImg) {
  const maxW = Math.min(window.innerWidth - 32, 560); // match card max width
  const maxH = Math.min(window.innerHeight - 220, 520); // leave room for UI
  const scale = Math.min(1, Math.min(maxW / srcImg.width, maxH / srcImg.height));
  if (scale === 1) return srcImg;

  const w = Math.round(srcImg.width * scale);
  const h = Math.round(srcImg.height * scale);
  const pg = createGraphics(w, h);
  pg.pixelDensity(1);  // lower memory pressure on mobile
  pg.image(srcImg, 0, 0, w, h);
  return pg;
}

function handleLoaded(loaded) {
  // Downscale if needed
  gfx = fitImageToViewport(loaded);
  img = gfx; // use the (possibly) resized buffer as the sampling image
  resizeCanvas(img.width, img.height);
  background(255);
  ready = true;
  saveBtn.removeAttribute('disabled');
  clearBtn.removeAttribute('disabled');
}

function handleFileFromInput(file) {
  if (!file || file.type !== 'image') return;
  loadImage(file.data, handleLoaded);
}

function handleFileFromDrop(file) {
  if (file && file.type === 'image') {
    loadImage(file.data, handleLoaded);
  }
}

// p5 lifecycle
function setup() {
  // Keep pixel density modest on mobile for performance
  pixelDensity(1);

  const c = createCanvas(400, 225);
  noStroke();
  background(255);

  // DOM references
  dropZone = document.getElementById('dropzone');
  fileInput = document.getElementById('fileInput');
  dotSlider = document.getElementById('dotSize');
  saveBtn = document.getElementById('saveBtn');
  clearBtn = document.getElementById('clearBtn');

  // Hook up file input (tap on mobile, click on desktop)
  fileInput.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => loadImage(ev.target.result, handleLoaded);
    reader.readAsDataURL(f);
  });

  // Desktop drag-n-drop visuals
  dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('hover'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('hover'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('hover');
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => loadImage(ev.target.result, handleLoaded);
    reader.readAsDataURL(f);
  });

  // Save & Clear
  saveBtn.addEventListener('click', () => saveCanvas('pointillism', 'png'));
  clearBtn.addEventListener('click', () => { if (ready) background(255); });

  // Prevent page scroll when touching the canvas
  c.elt.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
}

function draw() {
  if (!img) return;

  // Use slider on mobile/desktop for consistency
  const pointillize = Number(dotSlider.value);

  // Draw a few dots per frame to speed up fill on mobile
  for (let i = 0; i < 6; i++) {
    const x = int(random(img.width));
    const y = int(random(img.height));
    const c = img.get(x, y); // [r,g,b,a]
    fill(c[0], c[1], c[2], 128);
    ellipse(x, y, pointillize, pointillize);
  }
}

// Handle orientation/viewport changes gently
function windowResized() {
  if (!img) return;
  // Refit the original gfx to new viewport if needed
  // If you want full re-fit on rotation, uncomment below:
  // const original = img; // in a fuller app you'd keep the original source
  // gfx = fitImageToViewport(original);
  // img = gfx;
  // resizeCanvas(img.width, img.height);
}
