
// The report selector only loads the chosen fictional example.
const reportDescriptions = {
  dashboard: ["Senior class overview","Start with the class, then narrow the list to seniors who need follow-up.","Five of eight seniors have completed SOLs, grouped by counselor."],
  profile: ["Jordan Cole","Bring transcript credits and test results into one advising conversation.","Jordan has 21 course credits and three verified credits. A writing result is missing."],
  checklist: ["Graduation checklist","Turn the review into a shared plan with clear responsibilities.","Five advising actions with owners and due dates for Jordan, including a request for writing scores."],
  retesting: ["Retesting and verified credits","Separate missing records from scores that warrant a retest discussion.","Three scores to review and two missing results for Jordan, Morgan and Casey."],
  readiness: ["3E readiness evidence","Review evidence for enrollment, employment and enlistment alongside academic results.","Two seniors with evidence recorded, four needing review and two with none recorded."],
  health: ["Data Health and Troubleshooter","Resolve unmatched records and conflicting identifiers before using a report.","Eight imported rows include two unmatched records and one ID conflict."]
};
const figure = document.querySelector("#report-figure");
const selectors = document.querySelectorAll(".report-gallery button");
for (const button of selectors) {
  button.addEventListener("click", () => {
    const id = button.dataset.image;
    const [title, description, summary] = reportDescriptions[id];
    for (const item of selectors) item.setAttribute("aria-pressed", String(item === button));
    const url = "assets/gic-" + id + ".png";
    const image = figure.querySelector("img");
    image.src = url;
    image.alt = title + ": " + summary;
    figure.querySelector("strong").textContent = title;
    figure.querySelector("span").textContent = description;
    for (const link of figure.querySelectorAll("a")) link.href = url;
  });
}
// Fictional discussion examples, not automatic graduation decisions.
const notes = {
  "Avery Bell": ["SOLs are complete. The class export has no CPR entry.", "Check for a completion record before asking Avery to repeat training."],
  "Jordan Cole": ["Math shows 368 and writing has no result. These are two different follow-ups.", "Check the writing history first. Then review math credit options and potential retest dates with Jordan."],
  "Sam Davis": ["The reading and writing entries include WD and BLW results. Readiness still needs review.", "Confirm the supporting records and discuss Sam’s plans after graduation."],
  "Morgan Fox": ["Writing shows 359. Other subject results are marked complete.", "Review the writing record with the testing team and agree on support with Morgan."],
  "Cameron Hall": ["The SOL record is complete, but the 3E readiness entry still needs review.", "Ask which postsecondary pathway Cameron is pursuing and what documentation is on file."],
  "Riley Lane": ["Science lists a locally verified credit and reading includes a WD result.", "Check both entries against the transcript before finalizing Riley’s checklist."],
  "Casey Park": ["Science shows 362 and history is missing.", "Look for a prior history score and review science options with Casey and the testing coordinator."],
  "Blair Reed": ["Subject results are complete. The class export shows enrollment and enlistment evidence.", "Confirm the readiness documentation and check the remaining local requirements with Blair."]
};
const rows = [...document.querySelectorAll("#senior-review tbody tr")];
const profile = document.getElementById("profile");
function selectSenior(row) {
  const name = row.querySelector("button").textContent;
  for (const item of rows) item.querySelector("button").setAttribute("aria-pressed", String(row === item));
  profile.querySelector("h3").textContent = name;
  profile.querySelector(".counselor").textContent = "Counselor: " + row.dataset.counselor;
  profile.querySelector(".check").textContent = notes[name][0];
  profile.querySelector(".next").textContent = notes[name][1];
}
for (const row of rows) {
  row.querySelector("button").onclick = () => {
    selectSenior(row);
    if (matchMedia("(max-width: 900px)").matches) profile.scrollIntoView({block:"nearest"});
  };
}
selectSenior(rows.find(row => row.querySelector('[aria-pressed="true"]')));
const filters = document.querySelectorAll("[data-filter]");
for (const filter of filters) {
  filter.onclick = () => {
    for (const item of filters) item.setAttribute("aria-pressed", String(item === filter));
    for (const row of rows) row.hidden = filter.dataset.filter === "review" && row.dataset.status !== "review";
    if (rows.some(row => row.hidden && row.querySelector('[aria-pressed="true"]'))) {
      selectSenior(rows.find(row => !row.hidden));
    }
  };
}
