let video, facemesh;
let predictions = [];

let model1, model2, model3;
let selectedModel = 1;

let objects = [];
let floatOffset = 0;
let rotationOffset = 0;

let clickSfx;

function preload() {
  model1 = loadModel('desk.obj', true);
  model2 = loadModel('bedDouble.obj', true);
  model3 = loadModel('sofa.obj', true);

  clickSfx = loadSound('watersound.mp3');
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  video = createCapture({
    video: { facingMode: "user" }
  });
  video.size(windowWidth, windowHeight);
  video.hide();

  facemesh = ml5.facemesh(video);
  facemesh.on("predict", r => predictions = r);

  const topUI = select('#topUI');
  const bottomUI = select('#bottomUI');

  createButton("🪑 Desk").parent(topUI).mousePressed(() => {
    clickSfx.play();
    selectedModel = 1;
  });

  createButton("🛏 Bed").parent(topUI).mousePressed(() => {
    clickSfx.play();
    selectedModel = 2;
  });

  createButton("🛋 Sofa").parent(topUI).mousePressed(() => {
    clickSfx.play();
    selectedModel = 3;
  });

  createButton("🔄 Reset")
    .id("resetBtn")
    .parent(bottomUI)
    .mousePressed(() => {
      clickSfx.play();
      objects = [];
    });
}

function draw() {
  background(0);

  push();
  resetMatrix();
  translate(-width / 2, -height / 2);
  scale(-1, 1);
  image(video, -width, 0, width, height);
  pop();

  if (predictions.length === 0 || objects.length === 0) return;

  const mesh = predictions[0].scaledMesh;
  const leftEye = mesh[33];
  const rightEye = mesh[263];

  const cx = width / 2 - (leftEye[0] + rightEye[0]) / 2;
  const cy = (leftEye[1] + rightEye[1]) / 2 - height / 2;

  const eyeDist = dist(leftEye[0], leftEye[1], rightEye[0], rightEye[1]);
  const s = map(eyeDist, 60, 220, 0.25, 0.75, true);

  floatOffset += 0.05;
  rotationOffset += 0.01;

  for (let o of objects) {
    const floatY = sin(floatOffset) * 6;

    push();
    translate(cx + o.x, cy + o.y + floatY, o.z + eyeDist * 0.15);
    scale(s);

    rotateX(PI);
    rotateY(PI + rotationOffset);

    ambientLight(50);
    directionalLight(255, 255, 255, 0.3, 0.4, -1);
    pointLight(80, 160, 255, 0, 0, 300);
    specularMaterial(80, 160, 255);
    shininess(120);

    if (o.type === 1) model(model1);
    else if (o.type === 2) model(model2);
    else model(model3);

    pop();
  }
}

function mousePressed() {
  if (predictions.length === 0) return;
  if (mouseY < 90 || mouseY > height - 90) return;

  clickSfx.play();

  const mesh = predictions[0].scaledMesh;
  const leftEye = mesh[33];
  const rightEye = mesh[263];

  const cx = width / 2 - (leftEye[0] + rightEye[0]) / 2;
  const cy = (leftEye[1] + rightEye[1]) / 2 - height / 2;

  objects.push({
    type: selectedModel,
    x: mouseX - width / 2 - cx,
    y: mouseY - height / 2 - cy,
    z: 60
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  video.size(windowWidth, windowHeight);
}
