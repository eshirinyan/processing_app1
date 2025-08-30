let img = null;
const smallPoint = 4;
const largePoint = 20;
let dropZone;
let saveButton;

function setup() {
  // Start with placeholder canvas
  createCanvas(400, 300);
  noStroke();
  background(255);

  // Grab the drop zone div
  dropZone = select('#dropzone');

  // Handle drag-over visuals
  dropZone.dragOver(() => dropZone.addClass('hover'));
  dropZone.dragLeave(() => dropZone.removeClass('hover'));

  // Handle dropped file
  dropZone.drop(handleFile, () => dropZone.removeClass('hover'));

  // Create save button below canvas
  saveButton = createButton('Save Image');
  saveButton.id('saveBtn');
  saveButton.parent(document.body);  // attach to <body>
  saveButton.mousePressed(() => saveCanvas('pointillism', 'png'));
}

function handleFile(file) {
  if (file.type === 'image') {
    loadImage(file.data, (loaded) => {
      img = loaded;
      resizeCanvas(img.width, img.height);
      background(255);
    });
  } else {
    console.log("Not an image file!");
  }
}

function draw() {
  if (!img) return;

  const pointillize = map(mouseX, 0, width, smallPoint, largePoint);
  const x = int(random(img.width));
  const y = int(random(img.height));

  const c = img.get(x, y);
  fill(c[0], c[1], c[2], 128);
  ellipse(x, y, pointillize, pointillize);
}
