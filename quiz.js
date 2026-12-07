const setPicker = document.querySelector("#quiz-set");
const setDialog = document.querySelector("#set-dialog");
const setOptions = document.querySelector("#set-options");
const activeSetLabel = document.querySelector("#active-set");
const game = document.querySelector("#game");
const statusPanel = document.querySelector("#status-panel");
const loadStatus = document.querySelector("#load-status");
const retry = document.querySelector("#retry");
const map = document.querySelector("#map");
const mapImage = map.querySelector("img");
const mapTargets = document.querySelector("#map-targets");
const question = document.querySelector("#question");
const progress = document.querySelector("#progress");
const instruction = document.querySelector("#instruction");
const feedback = document.querySelector("#feedback");
const score = document.querySelector("#score");
const next = document.querySelector("#next");
const version = document.querySelector("#version");
const switchDialog = document.querySelector("#switch-dialog");
let round = 0;
let correct = 0;
let answered = false;
let places = [];
let pins = [];
let currentRequest = 0;
let activeSet;
let pendingSet;
let requestedSet;

async function readJson(file) {
  const response = await fetch(`sets/${file}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return response.json();
}

function showStatus(message, canRetry = false) {
  game.hidden = true;
  loadStatus.textContent = message;
  statusPanel.hidden = false;
  retry.hidden = !canRetry;
}

async function loadCatalog() {
  showStatus("Henter quizsæt…");
  try {
    const { sets: catalog, version: release } = await readJson("index.json");
    if (!Array.isArray(catalog) || !catalog.length || catalog.some(({ group, label, file }) =>
      typeof group !== "string" || typeof label !== "string" || !/^[a-z0-9-]+\.json$/.test(file)
    )) {
      throw new Error("Ugyldig sætliste");
    }
    if (typeof release === "string" && release.trim()) {
      version.textContent = `Version ${release}`;
    }
    setOptions.replaceChildren();
    const groups = new Map();
    for (const entry of catalog) {
      if (!groups.has(entry.group)) {
        const group = document.createElement("section");
        const heading = document.createElement("h3");
        group.className = "set-group";
        heading.textContent = entry.group;
        group.append(heading);
        setOptions.append(group);
        groups.set(entry.group, group);
      }
      const option = document.createElement("button");
      option.type = "button";
      option.className = "set-option";
      option.dataset.file = entry.file;
      option.textContent = entry.label;
      option.addEventListener("click", () => requestSet(entry));
      groups.get(entry.group).append(option);
    }
    setPicker.disabled = false;
    await loadSet(catalog[0]);
  } catch (error) {
    console.error(error);
    showStatus("Listen over quizsæt kunne ikke hentes.", true);
  }
}

async function loadSet(selection) {
  requestedSet = selection;
  activeSetLabel.textContent = selection.label;
  const request = ++currentRequest;
  showStatus("Henter quizsættet…");
  try {
    const set = await readJson(selection.file);
    if (request !== currentRequest) return;
    const textFields = [set.title, set.instruction, set.mapFile, set.mapName];
    if (textFields.some(value => typeof value !== "string" || !value.trim()) ||
        !Array.isArray(set.viewBox) || set.viewBox.length !== 4 ||
        !set.viewBox.every(Number.isFinite) || set.viewBox[2] <= 0 || set.viewBox[3] <= 0 ||
        !Array.isArray(set.places) || !set.places.length || set.places.some(place =>
          typeof place?.name !== "string" || !place.name.trim() ||
          !Number.isFinite(place.latitude) || !Number.isFinite(place.longitude) ||
          (set.targetType === "area" && typeof place.outline !== "string")
        )) {
      throw new Error("Ugyldigt quizsæt");
    }
    selectSet(set);
    activeSet = selection;
    for (const option of setOptions.querySelectorAll(".set-option")) {
      if (option.dataset.file === selection.file) option.setAttribute("aria-current", "true");
      else option.removeAttribute("aria-current");
    }
    statusPanel.hidden = true;
    game.hidden = false;
  } catch (error) {
    if (request !== currentRequest) return;
    console.error(error);
    showStatus("Quizsættet kunne ikke hentes. Vælg et andet sæt, eller prøv igen.", true);
  }
}

function createPin(place, index, [left, top, width, height]) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pin";
  button.setAttribute("aria-label", `${place.outline ? "Ø" : "Prik"} ${index + 1} af ${places.length}, fra nord til syd`);

  // All maps share the projection used by their SVG geometry.
  const x = (place.longitude - 7.65) * 92;
  const y = (58.05 - place.latitude) * 162;
  const xPercent = (x - left) / width * 100;
  button.style.setProperty("--x", `${xPercent}%`);
  button.style.setProperty("--y", `${(y - top) / height * 100}%`);

  const label = document.createElement("span");
  label.className = "pin-label";
  label.classList.toggle("near-left", xPercent < 10);
  label.classList.toggle("near-right", xPercent > 90);
  label.textContent = place.name;
  label.hidden = true;
  button.append(label);
  button.addEventListener("click", event => {
    answer(event.detail === 0 ? place : nearestPlace(event));
  });
  map.append(button);
  let shape;
  if (place.outline) {
    shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
    shape.setAttribute("d", place.outline);
    shape.addEventListener("click", () => answer(place));
    mapTargets.append(shape);
  }
  return { place, button, label, shape };
}

function nearestPlace(event) {
  let closest = pins[0].place;
  let shortest = Infinity;
  for (const { place, button } of pins) {
    const bounds = button.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    const distance = dx * dx + dy * dy;
    if (distance < shortest) {
      shortest = distance;
      closest = place;
    }
  }
  return closest;
}

function selectSet(set) {
  places = set.places;
  round = 0;
  correct = 0;
  document.title = `${set.title} · GeoQuiz`;
  mapImage.src = set.mapFile;
  mapImage.width = set.viewBox[2];
  mapImage.height = set.viewBox[3];
  map.dataset.markerColor = set.markerColor;
  const areas = set.targetType === "area";
  map.dataset.areas = areas;
  mapTargets.setAttribute("viewBox", set.viewBox.join(" "));
  mapTargets.replaceChildren();
  mapTargets.toggleAttribute("hidden", !areas);
  map.style.setProperty("--map-ratio", set.viewBox[2] / set.viewBox[3]);
  map.setAttribute("aria-label", `${set.mapName} med ${places.length} ${areas ? "klikbare øer" : "prikker"}`);
  instruction.textContent = set.instruction;
  for (const { button } of pins) button.remove();
  pins = [...places].sort((a, b) => b.latitude - a.latitude).map(
    (place, index) => createPin(place, index, set.viewBox)
  );
  showRound();
}

function showRound() {
  answered = false;
  progress.textContent = `Spørgsmål ${round + 1} af ${places.length}`;
  question.textContent = `Find ${places[round].name}`;
  instruction.hidden = false;
  feedback.textContent = "";
  next.hidden = true;
  for (const { button, label, shape } of pins) {
    button.className = "pin";
    button.removeAttribute("aria-disabled");
    shape?.removeAttribute("class");
    shape?.removeAttribute("aria-disabled");
    label.hidden = true;
  }
  updateScore();
}

function updateScore() {
  score.textContent = `${correct} rigtige`;
}

function answer(choice) {
  if (answered) return;
  answered = true;
  const target = places[round];
  if (choice === target) correct += 1;

  for (const { place, button, label, shape } of pins) {
    button.setAttribute("aria-disabled", "true");
    shape?.setAttribute("aria-disabled", "true");
    const result = place === target ? "is-correct" : place === choice ? "is-wrong" : "is-muted";
    button.classList.add(result);
    shape?.classList.add(result);
    if (place === target) {
      label.hidden = false;
    }
  }

  feedback.textContent = choice === target
    ? `Rigtigt! Det er ${target.name}.`
    : `Du valgte ${choice.name}. ${target.outline ? "Den grønne ø" : "Den grønne prik"} viser ${target.name}.`;
  updateScore();
  next.textContent = round === places.length - 1 ? "Se resultat" : "Næste";
  next.hidden = false;
}

next.addEventListener("click", () => {
  if (round === places.length) {
    round = 0;
    correct = 0;
    showRound();
  } else {
    round += 1;
    if (round < places.length) {
      showRound();
    } else {
      progress.textContent = "Resultat";
      question.textContent = `${correct} ud af ${places.length} rigtige`;
      instruction.hidden = true;
      feedback.textContent = "";
      next.textContent = "Spil igen";
    }
  }
  question.focus();
});

setPicker.addEventListener("click", () => setDialog.showModal());

function requestSet(selection) {
  setDialog.close();
  if (!game.hidden && selection === activeSet) return;
  const answeredQuestions = round + Number(answered);
  if (game.hidden || answeredQuestions <= 1 || round === places.length) {
    loadSet(selection);
    return;
  }

  pendingSet = selection;
  switchDialog.returnValue = "";
  switchDialog.showModal();
}

switchDialog.addEventListener("close", () => {
  if (switchDialog.returnValue === "switch") {
    loadSet(pendingSet);
  }
  setPicker.focus();
  pendingSet = undefined;
});

retry.addEventListener("click", () => {
  if (setPicker.disabled) loadCatalog();
  else loadSet(requestedSet);
});

if (location.protocol === "file:") {
  showStatus("Åbn GeoQuiz via en lokal webserver eller statisk hosting for at hente JSON-quizsættene.");
} else {
  loadCatalog();
}
