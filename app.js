const stages = ["Nowy", "Screening", "Rozmowa", "Oferta", "Zamknięty"];
const storageKey = "freelance-ats-candidates";

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `candidate-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const seedCandidates = [
  {
    id: createId(),
    name: "Marta Nowak",
    role: "Product Designer B2B",
    client: "Fintech Studio",
    stage: "Screening",
    priority: "Wysoki",
    nextStep: "Umówić portfolio review",
    notes: "Silne case studies SaaS, dostępna od lipca."
  },
  {
    id: createId(),
    name: "Piotr Zieliński",
    role: "Senior Backend Engineer",
    client: "HealthTech Labs",
    stage: "Rozmowa",
    priority: "Średni",
    nextStep: "Wysłać feedback po rozmowie technicznej",
    notes: "Preferuje kontrakt B2B i zdalny tryb pracy."
  },
  {
    id: createId(),
    name: "Karolina Wiśniewska",
    role: "Head of Sales",
    client: "Scaleup Cloud",
    stage: "Oferta",
    priority: "Wysoki",
    nextStep: "Negocjacja warunków z klientem",
    notes: "Doświadczenie w budowaniu zespołów od zera."
  }
];

let candidates = loadCandidates();

const form = document.querySelector("#ats-form");
const list = document.querySelector("#candidate-list");
const template = document.querySelector("#candidate-template");
const search = document.querySelector("#search");
const stageFilter = document.querySelector("#stage-filter");
const exportButton = document.querySelector("#export-csv");

function loadCandidates() {
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    return seedCandidates;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return seedCandidates;
  }
}

function persistCandidates() {
  localStorage.setItem(storageKey, JSON.stringify(candidates));
}

function getFilteredCandidates() {
  const query = search.value.trim().toLowerCase();
  const selectedStage = stageFilter.value;

  return candidates.filter((candidate) => {
    const matchesStage = selectedStage === "Wszystkie" || candidate.stage === selectedStage;
    const searchable = `${candidate.name} ${candidate.role} ${candidate.client}`.toLowerCase();
    return matchesStage && searchable.includes(query);
  });
}

function renderCandidates() {
  const filteredCandidates = getFilteredCandidates();
  list.innerHTML = "";

  if (filteredCandidates.length === 0) {
    list.innerHTML = '<div class="empty-state">Brak kandydatów dla wybranych filtrów.</div>';
    updateMetrics();
    return;
  }

  filteredCandidates.forEach((candidate) => {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".candidate-card");
    card.dataset.id = candidate.id;
    node.querySelector("h3").textContent = candidate.name;
    node.querySelector(".candidate-role").textContent = candidate.role;
    node.querySelector(".client").textContent = candidate.client;
    node.querySelector(".stage").textContent = candidate.stage;
    node.querySelector(".next-step").textContent = candidate.nextStep || "Do ustalenia";
    node.querySelector(".notes").textContent = candidate.notes || "Brak notatki.";

    const priority = node.querySelector(".priority");
    priority.textContent = candidate.priority;
    priority.classList.toggle("high", candidate.priority === "Wysoki");
    priority.classList.toggle("low", candidate.priority === "Niski");

    list.appendChild(node);
  });

  updateMetrics();
}

function updateMetrics() {
  const activeCandidates = candidates.filter((candidate) => candidate.stage !== "Zamknięty");
  const clients = new Set(candidates.map((candidate) => candidate.client));
  document.querySelector("#hero-count").textContent = activeCandidates.length;
  document.querySelector("#metric-candidates").textContent = candidates.length;
  document.querySelector("#metric-clients").textContent = clients.size;
  document.querySelector("#metric-interviews").textContent = candidates.filter((candidate) => candidate.stage === "Rozmowa").length;
  document.querySelector("#metric-offers").textContent = candidates.filter((candidate) => candidate.stage === "Oferta").length;
}

function advanceCandidate(candidateId) {
  candidates = candidates.map((candidate) => {
    if (candidate.id !== candidateId) {
      return candidate;
    }

    const currentStageIndex = stages.indexOf(candidate.stage);
    const nextStage = stages[Math.min(currentStageIndex + 1, stages.length - 1)];
    return { ...candidate, stage: nextStage };
  });
  persistCandidates();
  renderCandidates();
}

function deleteCandidate(candidateId) {
  candidates = candidates.filter((candidate) => candidate.id !== candidateId);
  persistCandidates();
  renderCandidates();
}

function exportCsv() {
  const header = ["Imię i nazwisko", "Rola", "Klient", "Status", "Priorytet", "Następny krok", "Notatka"];
  const rows = candidates.map((candidate) => [
    candidate.name,
    candidate.role,
    candidate.client,
    candidate.stage,
    candidate.priority,
    candidate.nextStep,
    candidate.notes
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((value = "") => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "freelance-ats-kandydaci.csv";
  link.click();
  URL.revokeObjectURL(url);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const candidate = Object.fromEntries(formData.entries());
  candidates = [{ id: createId(), ...candidate }, ...candidates];
  persistCandidates();
  form.reset();
  renderCandidates();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  const card = event.target.closest(".candidate-card");
  if (!button || !card) {
    return;
  }

  if (button.classList.contains("advance")) {
    advanceCandidate(card.dataset.id);
  }

  if (button.classList.contains("delete")) {
    deleteCandidate(card.dataset.id);
  }
});

search.addEventListener("input", renderCandidates);
stageFilter.addEventListener("change", renderCandidates);
exportButton.addEventListener("click", exportCsv);

renderCandidates();
