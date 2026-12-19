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
      panel.scrollIntoView({ behavior: "auto", block: "start" });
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
  update: "GIC_2_0_RC8_48_Existing_Schools_Update.zip",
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
    toolSuiteLibrary.scrollIntoView({ behavior: "auto", block: "start" });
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
    workshopSection.scrollIntoView({ behavior: "auto", block: "start" });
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
const catalog = [
  [0,"Virginia Designed Learning","Plan backward from a Virginia standard.","Act as a Virginia instructional designer. Plan backward from the supplied standard using Design for Learning. Separate required knowledge, skills and transfer. Define what students will produce independently and write measurable success criteria in student language.\nDesign a performance task, a model response and a three-level scoring guide. Map each criterion to a lesson activity and an individual check. Sequence the minutes, include a likely misconception and show how tomorrow's grouping changes with exit-ticket evidence. Distinguish local goals from verified SOL text; request the standard and year before claiming official alignment.","Grade 5 math, two 45-minute periods. Local target: compare fractions with unlike denominators and justify using models. In a warm-up, 9 of 24 picked 3/8 over 3/5 because 8 is larger. Use equal-length paper strips and a school garden design problem. No devices."],
  [1,"Lesson Designer Pro","Build a timed lesson with checks for understanding.","Write a teacher-ready lesson with a timed opening, instruction, work session and closing. Make the minutes total the available time. Include a learning target, essential question, vocabulary and success criteria. Script a think-aloud, partner practice and independent transfer task.\nFor each phase give teacher moves, student actions and a check with expected responses. Label question depth by the reasoning required. Include a language scaffold, a no-hints extension and a three-item exit ticket with key and a decision rule for reteaching.","Algebra I, 90 minutes. Solve systems by graphing and explain the intersection. Compare two plans costing $10 + $2 per visit and $4 + $3 per visit. Six pairs share graph paper; two multilingual learners need sentence frames. Yesterday several students swapped x and y."],
  [2,"Lesson Aligner","Connect objectives, tasks and evidence of learning.","Write a brief, friendly alignment note to the teacher. Quote the objective and compare what students must actually do during practice and assessment. Use a target | practice evidence | assessment evidence | gap table. Distinguish missing documentation from missing instruction.\nName a genuine strength, identify the most important mismatch and suggest one revision that fits the existing time. Supply replacement task wording, a successful student response and a question for our planning conversation.","Grade 7 science. Objective: defend a claim about plant growth with evidence. Pairs plot heights under two lighting conditions (full light: 8, 9, 10 cm; shade: 4, 6, 5 cm). Exit slip: define independent variable. Five minutes remain."],
  [3,"Lesson Analyst","Review pacing and student engagement.","Review this plan as a principal preparing for a coaching conversation. Build a lesson review form with evidence, anticipated student experience and a practical adjustment for each: clarity, pacing, engagement, questioning, differentiation, checks for understanding and closure.\nTotal the time, distinguish participation from evidence of learning and flag who might be overlooked. Do not report planned actions as observations. End with two strengths, a revised sequence within the same block and one observable look-for for our next visit.","English 9, 50 minutes. Target: support an inference with two details. Vocabulary slides 12 min, teacher read-aloud 18, volunteer discussion 15, written inference 5. Six students need reading support. No criteria for the written response are listed."],
  [4,"Assistant – Lesson Plan Assessment & Cognitive Rigor","Check the thinking a lesson demands.","Audit the thinking students must demonstrate using the Hess Cognitive Rigor Matrix. For each lesson task identify the cognitive process, Webb DOK, evidence for the classification and the response needed for full credit. Do not assign depth from the verb or difficulty alone.\nCompare the intended target with the most demanding independent work. Redesign one task at a deeper level without adding busywork. Provide a sample response, scoring criteria and a scaffold that preserves the reasoning.","Biology target: evaluate evidence about limiting factors. Students label a food web, copy a definition and predict what happens to rabbits after a drought. Data: grass cover fell from 80% to 35%, rabbits from 60 to 39, foxes from 8 to 7. Exit ticket asks for a definition."],
  [5,"Virginia Lesson Alignment & DOK Checker","Compare each task with the Virginia SOL.","Check the lesson against each clause of the supplied Virginia SOL. Identify source year and code if provided; otherwise label this a provisional review and request the exact text. Map each clause to taught, practiced and independently assessed evidence.\nFor each task justify its DOK using the reasoning required. Flag missing content separately from depth mismatches. Give a minimal revision and a replacement exit ticket with an answer key that tests the uncovered expectation.","Algebra I practice target (paraphrased): solve systems graphically and algebraically and interpret solutions in context. Teacher models substitution. Pairs graph y = 2x + 3 and y = x + 7. Exit ticket asks only for the ordered pair. Allow eight minutes for revision."],
  [6,"SOL Teaching Companion","Unpack a standard for collaborative planning.","Act as a Virginia SOL teaching companion. Unpack the supplied expectation into a know/do chart, prerequisite skills, vocabulary in plain language and student-friendly I can statements. Separate required learning from enrichment. Ask for missing official wording before citing a specific SOL.\nShow a worked example and nonexample. Predict two misconceptions with diagnostic questions and teacher responses. Finish with a short small-group routine, a transfer task and an independent check with success criteria.","Grade 6, local target: compare ratios using equivalent representations. Students compare 2 cups of juice to 3 cups of water with 4 cups of juice to 7 cups of water. Some believe the larger batch always tastes stronger. Use ratio tables and a 20-minute group."],
  [7,"Assessment Analyzer & Cognitive Rigor","Audit test questions and scoring.","Review this assessment item by item against the supplied learning target. Solve each item independently and check its key. Report points, alignment, DOK with rationale, ambiguity, distractor quality and keep/revise/remove. Flag multiple defensible answers.\nSummarize coverage by points and percentage, not just item count. Replace weak items while preserving the total points. Include revised keys, partial-credit criteria and a quick blueprint showing what remains untested.","Target: interpret slope and intercept in context. A taxi charges $4 plus $2 per mile. Q1 (1 pt): slope of y = 2x + 4? A 4, B 2, C 6. Key A. Q2 (2 pts): Define a variable. Q3 (3 pts): Find the cost for 6 miles and explain each charge. Key $16."],
  [8,"Assessment Data Bot","Turn assessment results into reteaching priorities.","Analyze the anonymized CSV, workbook or pasted rows in chronological assessment order. First confirm column mapping, maximum points, assessment comparability and missing-value codes. Flag duplicate learner/test records. Never turn blanks into zeros.\nShow valid n, mean percent and counts meeting the target for each window. Calculate paired percentage-point change only for matched learners. Break down strands if supplied. Identify strengths, gaps, temporary intervention groups by alias and a reteach strategy and progress check for each. Separate trends from causal claims.","Biology, comparable 20-point checks, goal 75%. Blank means absent. Columns: alias,pre,benchmark,post\nA,8,12,16\nB,11,11,12\nC,15,16,19\nD,,9,13\nE,10,14,\nF,7,8,9"],
  [9,"PLC Discussion Prompter (VA SOL Edition)","Plan an evidence-based team conversation.","Facilitate a Virginia SOL data PLC. Build a timed agenda totaling the meeting length. Begin with a neutral summary using counts and percentages. Ask teachers to distinguish what the data show from hypotheses about misconceptions. Include prompts for examining student work and comparing approaches without ranking teachers.\nEnd with a shared reteach task, an extension, a common exit check with key, a target and an action log with role, deadline and evidence to bring back.","Grade 8 math team, 45 minutes. Of 48 students, 39 identified slope on a graph but only 21 explained its meaning. Twelve wrote the starting value instead of the rate. Context: a tank starts with 80 L and drains 5 L per minute. Recheck Friday; meet again Monday."],
  [10,"SOL Analyzer","Identify learning gaps across standards.","Analyze item-level results by SOL and supplied difficulty (H/M/L). Validate totals. Show correct, incorrect, omitted, attempted and percent correct by item and standard, with the denominator stated. Use pooled counts, not an average of percentages. Report item responses separately from unique students.\nRank up to five strengths and five needs without padding. Compare difficulty bands, flag small samples and identify where student work is needed before diagnosing errors. Suggest a reteach group strategy, a PLC question and a measurable recheck.","Fictional class of 24. Include omissions in percent correct. Local labels only.\nItem,skill,difficulty,correct,incorrect,omitted\n1,Slope,L,21,3,0\n2,Slope,H,10,12,2\n3,Intercept,M,16,8,0\n4,Modeling,H,9,14,1\n5,Modeling,M,15,9,0"],
  [11,"Walkthrough Feedback Coach","Turn brief notes into constructive feedback.","Turn these brief walkthrough notes into a warm coaching email addressed to the teacher. Lead with two specific glows supported by observable student actions. Connect each to the focus without claiming learning you did not see.\nOffer one gentle grow framed as an invitation, one reflective question and one practical next step with sample teacher language. Close with encouragement and a look-for we could revisit. Stay under 180 words; avoid ratings and broad conclusions from a short visit.","Algebra I, 9:18 to 9:28. Focus: student reasoning. Target posted and referenced. 18 of 21 students worked in pairs. Heard slope and intercept used correctly. Teacher circulated and redirected one pair privately. Three pairs waited for confirmation before continuing. Two questions asked students to explain why."],
  [12,"Formal Teacher Observer","Draft evidence-based observation comments.","Draft evidence-based formal observation comments organized under the eight Virginia teacher performance standards. Use the supplied district rubric and exact headings when available; otherwise mark the draft provisional. Separate observed evidence, likely instructional impact and evidence still needed. For unsupported standards write insufficient evidence and request a relevant artifact. Do not assign ratings or infer long-term progress from one visit.\nClose with two supported celebrations, one growth priority, coaching questions and a conference agenda with a proposed follow-up measure.","Biology I, 25-minute observation. Target: compare photosynthesis and respiration. Teacher modeled lab roles. Four of five groups cited lab evidence; one confused ATP production and received a follow-up question. Students submitted individual comparisons. No graded work, family communication records or longitudinal data supplied."],
  [13,"School Plan Assistant","Turn improvement goals into weekly actions.","Help our team build a 30-day school improvement plan. Crosswalk the stated division priority, baseline evidence and school goal. Separate possible root causes from verified findings. Draft a measurable objective with baseline, proposed target, data source and review date.\nCreate a weekly implementation table with action, responsible role, resources, evidence of completion and student outcome measure. Include a walkthrough look-for, PLC protocol, midpoint adjustment rule and final review questions. Flag missing CSIP requirements rather than claiming compliance.","Fictional high school, enrollment 1,120. Division priority: mathematical reasoning. Math benchmark proficiency 61%. In 6 of 20 walkthroughs students explained a strategy. Teachers request questioning support. Each department has one 40-minute PLC per week. No new funding; repeat walkthroughs in week four."]
];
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

for (const button of document.querySelectorAll(".report-open")) {
  button.addEventListener("click", () => button.nextElementSibling.showModal());
}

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
    <p></p><label><input type="checkbox"> Include fictional example in prompt</label>
    <textarea readonly rows="12"></textarea></details>
    <button type="button" class="button button-navy">Copy AI Prompt</button>
    <button type="button" class="button button-primary">Download AI Tool (.ZIP)</button>
    <span role="status"></span>`;
  group.append(card);
  card.querySelector("h5").textContent = title;
  card.querySelector("p").textContent = description;
  card.querySelector("details p").textContent = "Example context: " + example;
  const field = card.querySelector("textarea");
  field.setAttribute("aria-label",title+" prompt");
  const sample = card.querySelector("input");
  const updatePrompt = () => {
    field.value = instruction + "\nUse only supplied evidence. Ask for missing information and protect student and staff privacy.\n\n" +
      (sample.checked ? "Fictional example:\n" + example : "My context: [Replace with your goal and de-identified materials.]");
    field.scrollTop = 0;
    card.querySelector("span").textContent = "";
  };
  sample.onchange = updatePrompt;
  updatePrompt();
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
      workshopResourceLibrary.scrollIntoView({ behavior: "auto", block: "start" });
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
      galleryWalk.scrollIntoView({ behavior: "auto", block: "start" });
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
  const query = new URLSearchParams(location.search);
  const type = contactForm.elements.support_type;
  const demo = [...type.options].find(o => o.dataset.demo === query.get("demo"));
  const sessions = ["Better Together", "People Over Paperwork", "Paws and Pride"];
  const session = query.get("session");
  if (demo) demo.selected = true;
  else if (query.has("workshop")) type.value = "Book a workshop";
  else if (query.has("speaking")) type.value = "Speaking engagement";
  if ((query.has("speaking") || query.has("workshop")) && /^[0-2]$/.test(session)) {
    contactForm.elements.message.value = "I'd like to discuss booking " + sessions[session] + " for our team. ";
  }
  type.selectedOptions[0].defaultSelected = true;
  function reflectInquiry() {
    const selected = type.selectedOptions[0];
    let title = "Schedule a Conversation";
    let intro = "What would you like to change at your school? Share a little about your team and Derek will follow up to discuss next steps.";
    let hint = "What would you like to discuss?";
    if (selected.dataset.demo) {
      title = "Request a " + selected.textContent.slice(6) + " Demonstration";
      intro = selected.dataset.demo === "gic"
        ? "Explore how your counselors can review credits, retesting needs and graduation readiness. Tell Derek who will attend and what you would like to see."
        : "Tell Derek how your team works today and which parts of the tool you would like to see.";
      hint = "What would you like to see during your demonstration?";
    } else if (type.value === "Speaking engagement") {
      title = "Book Derek to Speak";
      intro = "Tell Derek about your audience, event date and the message you want participants to take home.";
      hint = "Event, location, estimated audience and preferred topic";
    } else if (type.value === "Book a workshop") {
      title = "Request a Workshop";
      intro = "Share your professional learning goals, preferred dates and group size so Derek can tailor the session to your team.";
      hint = "Workshop topic, participants and preferred format";
    }
    document.querySelector("#contact h1").textContent = title;
    document.querySelector("#contact .section-lede").textContent = intro;
    contactForm.elements.message.placeholder = hint;
  }
  reflectInquiry();
  type.addEventListener("change", reflectInquiry);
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
      contactForm.elements.support_type.value = payload.support_type;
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
