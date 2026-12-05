"use strict";

const { documents, scenarios, genres, families } = window.GRAPHFORMLIB;
const byId = (id) => document.getElementById(id);
const [scenario, genre, count, picker] = ["scenario", "genre", "count", "picker"].map(byId);
let selected = "IKS-WEB-01-N2-R2";

function option(value, label) {
  const node = document.createElement("option");
  node.value = value;
  node.textContent = label;
  return node;
}
for (const [id, name] of Object.entries(scenarios).sort((a, b) => a[1].localeCompare(b[1]))) {
  scenario.append(option(id, name));
}
for (const [id, name] of Object.entries(genres)) {
  genre.append(option(id, name));
}

function show(row) {
  byId("reading").hidden = !row;
  byId("reading").style.display = row ? "" : "none";
  if (!row) return;
  selected = row.document_id;
  byId("document").textContent = row.text;
  const heading = [scenarios[row.scenario_id], genres[row.genre_id], row.document_id];
  byId("metadata").textContent = heading.join(" · ");
  byId("node").textContent = row.annotations.node_meaning;
  byId("edge").textContent = row.annotations.edge_meaning;
  byId("objectives").replaceChildren(...row.annotations.objectives.map((objective) => {
    const item = document.createElement("li");
    const direction = objective.direction === "promote" ? "Promote" : "Reduce";
    const decision = objective.decision_type === "graph_intervention" ? "Intervention" : "Selection";
    item.textContent = [families[objective.objective_family], direction, decision].join(" · ");
    return item;
  }));
}

function filter() {
  const matches = documents.filter((row) => (
    (!scenario.value || row.scenario_id === scenario.value) &&
    (!genre.value || row.genre_id === genre.value) &&
    (!count.value || row.annotations.objectives.length === Number(count.value))
  ));
  picker.replaceChildren(...matches.map((row) => option(
    row.document_id,
    `${scenarios[row.scenario_id]} · ${genres[row.genre_id]} · ${row.document_id}`,
  )));
  picker.disabled = matches.length === 0;
  const row = matches.find((item) => item.document_id === selected) ?? matches[0];
  if (row) picker.value = row.document_id;
  byId("status").textContent = matches.length
    ? `${matches.length} of ${documents.length} documents`
    : "No documents match these filters.";
  show(row);
}

for (const select of [scenario, genre, count]) select.addEventListener("change", filter);
picker.addEventListener("change", () => show(documents.find((row) => row.document_id === picker.value)));
byId("toggle").addEventListener("click", () => {
  const answer = byId("answer");
  answer.hidden = !answer.hidden;
  byId("toggle").textContent = answer.hidden ? "Show annotation" : "Hide annotation";
  byId("toggle").setAttribute("aria-expanded", String(!answer.hidden));
});
filter();
