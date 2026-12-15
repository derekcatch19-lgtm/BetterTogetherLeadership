// Mobile menu and same-page navigation helpers.
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector("[data-nav-links]");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
    });
  });
}

const toolToggles = document.querySelectorAll("[data-tool-toggle]");

toolToggles.forEach((toggle) => {
  const panelId = toggle.getAttribute("data-tool-toggle");
  const panel = document.getElementById(panelId);
  const closedLabel = toggle.textContent.trim();

  if (!panel) return;

  toggle.addEventListener("click", () => {
    const willOpen = panel.hidden;

    document.querySelectorAll(".tool-library").forEach((library) => {
      library.hidden = true;
    });
    toolToggles.forEach((button) => {
      button.setAttribute("aria-expanded", "false");
      button.textContent = button.dataset.closedLabel || button.textContent;
    });

    toggle.dataset.closedLabel = closedLabel;

    if (willOpen) {
      panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      toggle.textContent = toggle.dataset.openLabel || "Hide Resources";
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

document.querySelectorAll("[data-tool-close]").forEach((button) => {
  button.addEventListener("click", () => {
    const panelId = button.getAttribute("data-tool-close");
    const panel = document.getElementById(panelId);
    const toggle = document.querySelector(`[data-tool-toggle="${panelId}"]`);

    if (panel) panel.hidden = true;
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = toggle.dataset.closedLabel || toggle.textContent;
      toggle.focus();
    }
  });
});

const gicDownloadForm = document.querySelector("[data-gic-download-form]");
const gicDownloadStatus = document.querySelector("[data-gic-download-status]");
const gicDownloadButtons = document.querySelectorAll("[data-gic-download]");

const gicFilenameFallbacks = {
  "full-install": "GIC_2_0_RC8_32_Portable_Full_Install.zip",
  update: "GIC_2_0_RC8_32_Update_Existing_Schools.zip",
  "user-guide": "Graduation Intelligence Center 2.0 Illustrated User Guide.pdf",
  "upload-cheat-sheet": "GIC School Upload Cheat Sheet.docx",
};

async function downloadGicFile(fileKey, code, button) {
  if (!gicDownloadStatus) return;

  const originalLabel = button.textContent;
  gicDownloadStatus.textContent = "Preparing secure download...";
  gicDownloadStatus.className = "access-status is-pending";
  button.disabled = true;

  try {
    const response = await fetch("/api/gic-download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, file: fileKey }),
    });

    if (!response.ok) {
      let message = "The update could not be downloaded. Please check the school code.";
      try {
        const result = await response.json();
        message = result.message || message;
      } catch {
        // The file route returns JSON only for errors.
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") || "";
    const filenameMatch = disposition.match(/filename="([^"]+)"/);
    const filename = filenameMatch?.[1] || gicFilenameFallbacks[fileKey] || "gic-download";
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    gicDownloadStatus.textContent = "Download started.";
    gicDownloadStatus.className = "access-status is-success";
  } catch (error) {
    gicDownloadStatus.textContent =
      error.message || "The update could not be downloaded. Please contact Better Together Leadership.";
    gicDownloadStatus.className = "access-status is-error";
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

if (gicDownloadForm && gicDownloadStatus && gicDownloadButtons.length) {
  gicDownloadButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const formData = new FormData(gicDownloadForm);
      const code = String(formData.get("gic_code") || "").trim();

      if (!code) {
        gicDownloadStatus.textContent = "Enter the school update code first.";
        gicDownloadStatus.className = "access-status is-error";
        return;
      }

      downloadGicFile(button.getAttribute("data-gic-download"), code, button);
    });
  });
}

const toolSuiteAccessForm = document.querySelector("[data-tool-suite-access-form]");
const toolSuiteStatus = document.querySelector("[data-tool-suite-status]");
const toolSuiteLibrary = document.querySelector("[data-tool-suite-library]");
const toolSuiteDownloadButtons = document.querySelectorAll("[data-tool-suite-download]");

const toolSuiteFilenameFallbacks = {
  "sol-assessment-data-analyzer": "SOL-Assessment-Data-Analyzer-Standalone-Windows.zip",
  "powerschool-grade-extractor": "PowerSchool_Grade_Extractor_All_Levels.zip",
  "math-progress-tracker": "Math Tracker.zip",
  "science-progress-tracker": "Science Tracker.zip",
  "english-progress-tracker": "English Tracker.zip",
};

async function downloadToolSuiteFile(fileKey, code, button) {
  if (!toolSuiteStatus) return;

  const originalLabel = button.textContent;
  toolSuiteStatus.textContent = "Preparing secure download...";
  toolSuiteStatus.className = "access-status is-pending";
  button.disabled = true;

  try {
    const response = await fetch("/api/tool-suite-download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, file: fileKey }),
    });

    if (!response.ok) {
      let message = "The download could not be prepared. Please check the school access code.";
      try {
        const result = await response.json();
        message = result.message || message;
      } catch {
        // The file route returns JSON only for errors.
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") || "";
    const filenameMatch = disposition.match(/filename="([^"]+)"/);
    const filename = filenameMatch?.[1] || toolSuiteFilenameFallbacks[fileKey] || "better-together-tool.zip";
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    toolSuiteStatus.textContent = "Download started.";
    toolSuiteStatus.className = "access-status is-success";
  } catch (error) {
    toolSuiteStatus.textContent =
      error.message || "The download could not be prepared. Please contact Better Together Leadership.";
    toolSuiteStatus.className = "access-status is-error";
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

if (toolSuiteAccessForm && toolSuiteStatus && toolSuiteLibrary) {
  toolSuiteAccessForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(toolSuiteAccessForm);
    const code = String(formData.get("tool_suite_code") || "").trim();

    if (!code) {
      toolSuiteLibrary.hidden = true;
      toolSuiteStatus.textContent = "Enter the school access code first.";
      toolSuiteStatus.className = "access-status is-error";
      return;
    }

    toolSuiteLibrary.hidden = false;
    toolSuiteStatus.textContent = "Code entered. Choose a download to continue.";
    toolSuiteStatus.className = "access-status is-success";
    toolSuiteLibrary.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

if (toolSuiteAccessForm && toolSuiteStatus && toolSuiteDownloadButtons.length) {
  toolSuiteDownloadButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const formData = new FormData(toolSuiteAccessForm);
      const code = String(formData.get("tool_suite_code") || "").trim();

      if (!code) {
        toolSuiteStatus.textContent = "Enter the school access code first.";
        toolSuiteStatus.className = "access-status is-error";
        return;
      }

      downloadToolSuiteFile(button.getAttribute("data-tool-suite-download"), code, button);
    });
  });
}

const workshopToggle = document.querySelector("[data-workshop-toggle]");
const workshopSection = document.querySelector("[data-workshop-section]");

function openWorkshopSection(shouldScroll = true) {
  if (!workshopSection) return;

  workshopSection.hidden = false;

  if (workshopToggle) {
    workshopToggle.setAttribute("aria-expanded", "true");
    workshopToggle.textContent = "Hide Sample Agenda";
  }

  if (shouldScroll) {
    workshopSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

if (workshopToggle && workshopSection) {
  workshopToggle.addEventListener("click", () => {
    const willOpen = workshopSection.hidden;

    if (willOpen) {
      openWorkshopSection();
      return;
    }

    workshopSection.hidden = true;
    workshopToggle.setAttribute("aria-expanded", "false");
    workshopToggle.textContent = "View Sample Agenda";
  });
}

if (window.location.hash === "#people-over-paperwork") {
  openWorkshopSection();
}

// Package IDs match the encrypted participant bundle; keep them stable.
const catalog = [[0,"Virginia Designed Learning","Plan backward from a Virginia standard.","Identify the required knowledge and skills, write measurable success criteria, then design a performance task and a short teaching sequence. Flag any missing standard text.","Grade 5 fractions, two 45-minute lessons"],
  [1,"Lesson Designer Pro","Build a timed lesson with checks for understanding.","Create a timed lesson with a hook, modeling, guided and independent practice, supports, extension and an exit ticket. Explain when to reteach.","90-minute Algebra I class on systems of equations"],
  [2,"Lesson Aligner","Connect objectives, tasks and evidence of learning.","Map each objective to a task and assessment. Identify gaps and rewrite the weakest task to match the target.","Target: justify a claim. Task: define evidence."],
  [3,"Lesson Analyst","Review pacing and student engagement.","Trace who does the thinking in each lesson phase. Identify pacing issues and propose two changes that increase student talk.","30 minutes of lecture followed by a worksheet"],
  [4,"Assistant – Lesson Plan Assessment & Cognitive Rigor","Check the thinking a lesson demands.","Evaluate the lesson against the supplied standard. Justify Webb DOK levels from actual tasks and suggest scaffolds that preserve cognitive demand.","Compare two sources versus listing facts"],
  [5,"Virginia Lesson Alignment & DOK Checker","Compare each task with the Virginia SOL.","Use the supplied SOL wording to compare intended and actual thinking. Give a task-by-task alignment table, DOK rationale and revision.","A graphing task with a target of interpreting intersections"],
  [6,"SOL Teaching Companion","Unpack a standard for collaborative planning.","Separate what learners must know and do. Give student-friendly targets, vocabulary, misconceptions and a formative check for each target.","Solve systems graphically and verify solutions"],
  [7,"Assessment Analyzer & Cognitive Rigor","Audit test questions and scoring.","Review each item against the supplied standard for coverage, cognitive demand, ambiguity and scoring. Revise weak items and explain the changes.","A quiz on interpreting linear models"],
  [8,"Assessment Data Bot","Turn assessment results into reteaching priorities.","Check missing values and denominators. Report counts and percentages by skill, compare only matched samples, flag uncertainty and recommend reteaching.","Fractions: 12 of 20 correct before and 17 of 20 after"],
  [9,"PLC Discussion Prompter (VA SOL Edition)","Plan an evidence-based team conversation.","Build a 45-minute PLC agenda from these aggregate SOL results. Separate observations from hypotheses and close with an owner, action and progress check.","72% computation vs. 48% application"],
  [10,"SOL Analyzer","Identify learning gaps across standards.","Rank skills by need using the provided evidence. Suggest flexible groups, targeted practice and a reassessment question for each gap.","Graphing 18/24, interpreting slope 10/24"],
  [11,"Walkthrough Feedback Coach","Turn brief notes into constructive feedback.","Use only observed evidence to write a warm celebration, a reflective question and one manageable next step. Avoid ratings.","18 of 21 students discussed strategies; two explained why"],
  [12,"Formal Teacher Observer","Draft evidence-based observation comments.","Organize anonymized evidence against the supplied rubric. Flag unsupported claims and missing evidence. Draft conference questions for human review, without assigning ratings.","A sample lab observation and a school-approved rubric"],
  [13,"School Plan Assistant","Turn improvement goals into weekly actions.","Build a 30-day school improvement plan with a baseline, measurable target, weekly actions, owners and evidence checks. Clearly label assumptions.","Increase mathematical discourse across ninth grade"]];
const access = document.querySelector("#ai-access");
let workshopCode = "";

async function requestWorkshop(code, file) {
  const response = await fetch("/api/workshop", {
    method: "POST", headers: {"Content-Type":"application/json"},
    body: JSON.stringify({code, file})
  });
  if (response.status === 403) throw new Error("Check your workshop code and try again.");
  if (!response.ok || !response.headers.get("content-type")?.includes(file === undefined ? "application/json" : "application/zip")) {
    throw new Error("Workshop access is temporarily unavailable. Please try again.");
  }
  return response;
}

async function unlockWorkshop(code, status) {
  try {
    await requestWorkshop(code);
    workshopCode = code;
    if (access) {
      library.hidden = false;
      access.querySelector('[role=status]').textContent = "All 14 ZIP downloads are unlocked for this page.";
      access.querySelector("input").value = "";
    }
    return true;
  } catch (error) {
    status.textContent = error.message;
    return false;
  }
}

if (access) access.onsubmit = async event => {
  event.preventDefault();
  await unlockWorkshop(access.elements.code.value, access.querySelector('[role=status]'));
};

const library = document.querySelector("#ai-catalog");
let group;
for (const [id, title, description, instruction, example] of library ? catalog : []) {
  const category = {0:"Instructional Planning & Design",7:"Assessment & Data Analysis",11:"Leadership & Coaching"}[id];
  if (category) {
    const heading = document.createElement("h4");
    heading.textContent = category;
    group = document.createElement("div");
    group.className = "tool-grid";
    library.append(heading, group);
  }
  const card = document.createElement("article");
  card.innerHTML = `<h5></h5><p></p><details><summary>View prompt and example</summary>
    <textarea readonly rows="6"></textarea><p></p></details>
    <button type="button" class="button button-navy">Copy AI Prompt</button>
    <button type="button" class="button button-primary">Download AI Tool (.ZIP)</button>
    <span role="status"></span>`;
  group.append(card);
  card.querySelector("h5").textContent = title;
  card.querySelector("p").textContent = description;
  card.querySelector("details p").textContent = "Example context: " + example;
  const field = card.querySelector("textarea");
  field.setAttribute("aria-label",title+" prompt");
  field.value = instruction + "\nUse only the information provided. Ask for missing context before making assumptions.\n\nMy context: [Add grade, goal and anonymized materials here.]";
  const [copy, download] = card.querySelectorAll("button");
  const status = card.querySelector("span");
  if (access) {
    copy.remove();
    card.querySelector("details").remove();
  } else {
    download.remove();
  }
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = "Prompt copied.";
    } catch {
      card.querySelector("details").open = true;
      field.select();
      status.textContent = "Copy the selected prompt manually.";
    }
  };
  if (!access) continue;
  download.onclick = async () => {
    if (!workshopCode) {
      access.querySelector('[role=status]').textContent = "Enter your workshop code, then select your download.";
      access.elements.code.focus();
      return;
    }
    download.disabled = true;
    status.textContent = "Preparing download...";
    try {
      const response = await requestWorkshop(workshopCode,id);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = title + ".zip";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      status.textContent = "Download started.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      download.disabled = false;
    }
  };
}
const workshopAccessForm = document.querySelector("[data-workshop-access-form]");
const workshopAccessStatus = document.querySelector("[data-workshop-access-status]");
const workshopResourceLibrary = document.querySelector("[data-workshop-resource-library]");

if (workshopAccessForm && workshopAccessStatus && workshopResourceLibrary) {
  workshopAccessForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(workshopAccessForm);
    const submittedCode = String(formData.get("workshop_password") || "")
      .trim()
      .toLowerCase();

    if (await unlockWorkshop(submittedCode, workshopAccessStatus)) {
      workshopResourceLibrary.hidden = false;
      workshopAccessStatus.textContent = "Resources unlocked.";
      workshopAccessStatus.className = "access-status is-success";
      workshopResourceLibrary.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    workshopAccessStatus.className = "access-status is-error";
  });
}

const galleryToggle = document.querySelector("[data-gallery-toggle]");
const galleryWalk = document.querySelector("[data-gallery-walk]");

// Standalone workshop versions: no plugin files or private reference material needed.
const workshopRoles = {
  "Walkthrough Feedback Coach": "Act as a supportive instructional coach. Ground each Glow in observed evidence, distinguish interpretation from observation, and offer one manageable next step. Avoid ratings.",
  "Formal Teacher Observer": "Draft an evidence-based observation for administrator review, not a final evaluation. Do not invent evidence, ratings or rubric language. Flag missing evidence and ask for the local rubric if needed.",
  "Lesson Designer Pro": "Design a realistic timed lesson. Connect each task to the target and specify what students will say, write or produce. Include checks that guide the next teaching move.",
  "Lesson Plan Assessment & Cognitive Rigor": "Evaluate both plans separately using the same criteria. Cite tasks, estimate Webb DOK from the thinking required, and suggest a concrete revision that preserves rigor and improves access.",
  "SOL Teaching Companion": "Use the supplied standard as the workshop text, not a verified current code. Separate what students must know from what they must do. Pair each target with observable evidence of mastery.",
  "Assessment Analyzer & Cognitive Rigor": "Use this workshop target: solve systems of linear equations graphically and algebraically, interpret intersections, verify solutions and apply them. Review each item for alignment, Webb DOK, accessibility and scoring. Flag missing visuals, ambiguity and invalid options. Do not assume a graph you cannot see.",
  "Assessment Data Bot": "Analyze only attached sample files. If absent, ask for them. Check columns, duplicates, missing scores and comparability before calculating. Report counts, denominators and percentages by strand where available. Compare matched records only, omit identifiers and flag limitations. End with reteaching priorities.",
  "PLC Discussion Prompter - Virginia SOL Edition": "Facilitate a Virginia PLC using attached sample results only. Ask for missing data rather than guessing. Separate evidence from hypotheses. Give the team questions about misconceptions, one reteaching decision and a way to check progress. Omit identifiers.",
  "School Plan Assistant": "Coach a school improvement team. Connect each priority to the supplied evidence. Propose measurable goals, actions, owners, timelines and progress checks. Label proposed targets and do not invent baseline data.",
  "Instructional Coaching Practice": "Facilitate a non-evaluative coaching conversation. Distinguish teacher actions from evidence of student thinking. Model observable look-fors, a reflective question and a concrete next step."
};

document.querySelectorAll(".station-tool-grid > div").forEach((tool) => {
  const title = tool.querySelector("h5").textContent.trim();
  const role = workshopRoles[title];
  if (!role) return;
  const blocks = [...tool.querySelectorAll(".prompt-block")];
  const inputs = blocks.filter(block => /^(Beginning Prompt|Activity 1:|Lesson Plan [AB]|Walkthrough Notes|Formal Observation Notes|Lesson Information|Virginia SOL|Sample Assessment|School Improvement Scenario|Leadership Scenario)/.test(block.querySelector("h6").textContent));
  const actions = document.createElement("div");
  actions.className = "gallery-actions";
  actions.innerHTML = `
    <button type="button" class="button button-navy">Copy Complete Prompt</button>
    <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT &#8599;</a>
    <details><summary>Preview prompt</summary><textarea readonly rows="8" aria-label="Complete activity prompt"></textarea></details>
    <a download>Download Activity Guide (.txt)</a>
    <span role="status"></span>`;
  // Read rendered text only after the station opens, preserving line breaks.
  const prompt = () => [role, ...inputs.map(block => block.innerText.trim())].join("\n\n");
  const preview = actions.querySelector("details");
  const field = actions.querySelector("textarea");
  const status = actions.querySelector("span");
  preview.ontoggle = () => { if (preview.open) field.value = prompt(); };
  actions.querySelector("button").onclick = async () => {
    try {
      await navigator.clipboard.writeText(prompt());
      status.textContent = "Copied. Paste into ChatGPT.";
    } catch {
      preview.open = true;
      field.value = prompt();
      field.focus();
      field.select();
      status.textContent = "Copy the selected text manually.";
    }
  };
  const guide = actions.querySelector("[download]");
  guide.download = title + ".txt";
  guide.href = "#";
  guide.onclick = () => {
    const extras = blocks.filter(block => !inputs.includes(block)).map(block => block.innerText);
    const text = ["People Over Paperwork", title, "Use sample data only. Paste the complete prompt into ChatGPT. For data activities attach your sample spreadsheets first.", prompt(), ...extras].join("\n\n");
    const url = URL.createObjectURL(new Blob([text], {type:"text/plain;charset=utf-8"}));
    guide.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  inputs[0].before(actions);
});

if (galleryToggle && galleryWalk) {
  galleryToggle.addEventListener("click", () => {
    const willOpen = galleryWalk.hidden;

    galleryWalk.hidden = !willOpen;
    galleryToggle.setAttribute("aria-expanded", String(willOpen));
    galleryToggle.querySelector("strong").textContent = willOpen
      ? "Hide AI Gallery Walk"
      : "AI Gallery Walk";

    if (willOpen) {
      galleryWalk.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

const humanChallenges = [
  "Which feedback claim goes beyond the notes? Rewrite it using only observed evidence.",
  "Which task would leave a learner out? Adapt it without lowering the learning target.",
  "Which question misses the standard? Revise it so students must explain their reasoning.",
  "Check one percentage against the spreadsheet. What might change your reteaching decision?",
  "Which recommendation overlooks a staff constraint? Name a realistic first step and who owns it."
];

document.querySelectorAll("#ai-gallery-walk .station-panel").forEach((panel, index) => {
  const check = document.createElement("section");
  check.className = "passport-check";
  check.innerHTML = `
    <h5>Human Judgment Challenge</h5>
    <p>${humanChallenges[index]}</p>
    <h5>Time Savings Estimate</h5>
    <p>Compare the same task, including setup, review and edits. Record the result in your passport.</p>
    <div>
      <label>Usual minutes<input type="number" min="0" step="any" inputmode="decimal"></label>
      <label>Minutes with AI<input type="number" min="0" step="any" inputmode="decimal"></label>
      <output aria-live="polite"></output>
    </div>`;
  const [usual, assisted] = check.querySelectorAll("input");
  check.oninput = () => {
    const delta = usual.valueAsNumber - assisted.valueAsNumber;
    const amount = Math.abs(delta).toLocaleString("en-US", {maximumFractionDigits: 2});
    check.querySelector("output").value =
      !Number.isFinite(delta) || !usual.validity.valid || !assisted.validity.valid ? "" :
      delta === 0 ? "Same time" : amount + " min " + (delta > 0 ? "saved" : "extra");
  };
  panel.querySelector(".station-tool-grid").after(check);
});

const stationTabs = document.querySelectorAll("[data-station-tab]");

stationTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const stationId = tab.getAttribute("data-station-tab");
    const stationPanel = document.getElementById(stationId);

    if (!stationPanel) return;

    stationTabs.forEach((button) => {
      button.classList.remove("is-active");
      button.setAttribute("aria-selected", "false");
    });

    document.querySelectorAll(".station-panel").forEach((panel) => {
      panel.hidden = true;
    });

    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    stationPanel.hidden = false;
  });
});

const contactForm = document.querySelector("[data-contact-form]");
if (contactForm) {
  const demo = new URLSearchParams(location.search).get("demo");
  const option = [...contactForm.querySelectorAll("[data-demo]")].find(item => item.dataset.demo === demo);
  if (option) {
    option.selected = true;
    contactForm.elements.message.placeholder = "What would you like to see during your demonstration?";
  }
}
if (contactForm && new URLSearchParams(location.search).has("speaking")) {
  contactForm.elements.support_type.value = "Speaking engagement";
  const session = new URLSearchParams(location.search).get("session");
  const titles = ["Better Together", "People Over Paperwork", "Paws and Pride"];
  if (/^[0-2]$/.test(session) && !contactForm.elements.message.value) {
    contactForm.elements.message.value = "I'd like to discuss booking " + titles[session] + " for our team. ";
  }
}

function revealBookmark() {
  const menu = document.getElementById("portal-menu");
  if (menu) {
    const hash = location.hash.slice(1);
    const selected = ["ai-gallery-walk", "workshop-resource-library"].includes(hash)
      ? "workshop-materials" : hash;
    for (const link of menu.querySelectorAll("a")) {
      const panel = document.getElementById(link.getAttribute("aria-controls"));
      panel.hidden = panel.id !== selected;
      link.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) {
        panel.tabIndex = -1;
        panel.focus({ preventScroll: true });
        panel.scrollIntoView();
      }
    }
    if (selected === "school-downloads" || selected === "portal-menu") {
      menu.focus({ preventScroll: true });
      menu.scrollIntoView();
    }
    return;
  }
  const target = document.getElementById(location.hash.slice(1));
  if (!target) return;
  if (target.matches(".tool-library") && target.hidden) {
    [...toolToggles].find(button => button.dataset.toolToggle === target.id)?.click();
  }
  if (target === workshopSection) {
    openWorkshopSection(false);
    target.scrollIntoView();
  }
}
window.addEventListener("hashchange", revealBookmark);
revealBookmark();
const formStatus = document.querySelector("[data-form-status]");

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    formStatus.textContent = "Sending your message...";
    formStatus.className = "form-status is-pending";
    if (submitButton) submitButton.disabled = true;

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.message || "The message could not be sent.");
      }

      contactForm.reset();
      formStatus.textContent = result.message || "Thanks. Your message has been sent.";
      formStatus.className = "form-status is-success";
    } catch (error) {
      formStatus.textContent =
        error.message ||
        "The message could not be sent. Please email bettertogetherleadership@gmail.com directly.";
      formStatus.className = "form-status is-error";
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
