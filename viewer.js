const MODEL_URL = "Kawasaki Dog.glb";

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
    if (request !== latest) return next.dispose();

    // Frame the model and add a light
    next.createDefaultCameraOrLight(true, true, true);
    next.activeCamera.alpha += Math.PI; // view glTF models from the front
    next.createDefaultEnvironment({ createSkybox: false, createGround: false });

    scene.dispose();
    scene = next;
    status.textContent = name;
  } catch (error) {
    next.dispose();
    if (request === latest) status.textContent = "Could not load " + name + ": " + error.message;
    console.error(error);
  }
}

document.getElementById("file").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) loadModel(file, file.name);
});

engine.runRenderLoop(() => { if (scene.activeCamera) scene.render(); });
window.addEventListener("resize", () => engine.resize());

if (MODEL_URL) loadModel(MODEL_URL, MODEL_URL);
