const MODEL_URL = "";

const canvas = document.getElementById("view");
const status = document.getElementById("status");
const engine = new BABYLON.Engine(canvas, true);
let scene = createScene();
let latest = 0;

function createScene() {
  const s = new BABYLON.Scene(engine);
  s.createDefaultCameraOrLight(true, true, true);
  return s;
}

async function loadModel(source, name) {
  const request = ++latest;
  status.textContent = "Loading " + name + "...";
  const next = new BABYLON.Scene(engine);
  try {
    await BABYLON.SceneLoader.AppendAsync("", source, next, null, ".glb");
    if (request !== latest) return next.dispose(); // a newer file was chosen

    // Frame the model and add a light
    next.createDefaultCameraOrLight(true, true, true);
    next.activeCamera.alpha += Math.PI; // view glTF models from the front
    next.createDefaultEnvironment({ createSkybox: false, createGround: false });

    scene.dispose();
    scene = next;
    status.textContent = name;
    showAnimationButtons();
  } catch (error) {
    next.dispose();
    if (request === latest) status.textContent = "Could not load " + name + ": " + error.message;
    console.error(error);
  }
}

// One button per animation in the model
function showAnimationButtons() {
  const box = document.getElementById("animations");
  const groups = scene.animationGroups;
  box.replaceChildren();

  const play = (group, button) => {
    groups.forEach((g) => g.stop());
    group.start(true);
    for (const b of box.children) b.setAttribute("aria-pressed", b === button);
  };

  groups.forEach((group, i) => {
    const button = document.createElement("button");
    button.textContent = group.name;
    button.onclick = () => play(group, button);
    box.appendChild(button);
    if (i === 0) play(group, button);
  });
}

document.getElementById("file").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) loadModel(file, file.name);
});

engine.runRenderLoop(() => { if (scene.activeCamera) scene.render(); });
window.addEventListener("resize", () => engine.resize());

if (MODEL_URL) loadModel(MODEL_URL, MODEL_URL);