"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AAR_STORAGE_KEY,
  CAPABILITY_ELEMENTS,
  CAPABILITY_GROUPS,
  CORE_CAPABILITIES,
  MISSION_AREAS,
  RATINGS,
  emptyDraft,
  emptyImprovement,
  emptyObjective,
  emptyPlanRow,
  fileBase,
  lines,
  sanitizeDraft,
  uid,
  type AarDraft,
  type PlanRow,
} from "@/lib/hseep";
import { AAR_DISCLAIMER } from "@/lib/site";

const STEPS = [
  { id: "overview", label: "Overview" },
  { id: "objectives", label: "Objectives" },
  { id: "analysis", label: "Analysis" },
  { id: "plan", label: "Improvement plan" },
  { id: "appendix", label: "Appendix" },
  { id: "review", label: "Review and export" },
] as const;

function CapabilityPicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const chosen = new Set(selected);
  return (
    <div className="checks">
      {CAPABILITY_GROUPS.map((group) => (
        <fieldset key={group}>
          <legend>{group}</legend>
          {CORE_CAPABILITIES.filter((item) => item.group === group).map((item) => (
            <label key={item.name} className="check">
              <input
                type="checkbox"
                checked={chosen.has(item.name)}
                onChange={(event) => {
                  const next = new Set(chosen);
                  if (event.target.checked) next.add(item.name);
                  else next.delete(item.name);
                  onChange(CORE_CAPABILITIES.map((capability) => capability.name).filter((name) => next.has(name)));
                }}
              />
              <span>{item.name}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function PrintSheet({ draft }: { draft: AarDraft }) {
  const objectives = draft.objectives.map((item) => item.objective.trim()).filter(Boolean);
  const plan = draft.plan.filter((row) =>
    [row.issue, row.correctiveAction, row.coreCapability, row.organization].some((value) => value.trim()),
  );
  const acronyms = draft.appendix.acronyms.filter((item) => item.acronym.trim() || item.meaning.trim());
  return (
    <article className="print-sheet paper">
      <header className="cover">
        <p className="kicker">After-Action Report / Improvement Plan</p>
        <h2>{draft.overview.name.trim() || "Exercise name not provided"}</h2>
        <p>{draft.overview.dates.trim() || "Dates not provided"}</p>
        <p>{draft.overview.sponsor.trim() || "Sponsor not provided"}</p>
      </header>
      <h2>Exercise overview</h2>
      <dl className="facts">
        {[
          ["Exercise name", draft.overview.name],
          ["Exercise dates", draft.overview.dates],
          ["Scope", draft.overview.scope],
          ["Mission area(s)", draft.overview.missionAreas.join(", ")],
          ["Core capabilities", draft.overview.coreCapabilities.join("; ")],
          ["Objectives", objectives.join("\n")],
          ["Threat or hazard", draft.overview.threatHazard],
          ["Scenario", draft.overview.scenario],
          ["Sponsor", draft.overview.sponsor],
          ["Participating organizations", draft.overview.participatingOrganizations],
          ["Point of contact", draft.overview.pointOfContact],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd style={{ whiteSpace: "pre-wrap" }}>{value.trim() || "Not provided"}</dd>
          </div>
        ))}
      </dl>
      <h2>Analysis of capabilities</h2>
      <p className="help">
        P performed without challenges. S performed with some challenges. M performed with major challenges. U
        unable to be performed.
      </p>
      {draft.objectives.map((objective, index) => (
        <section key={objective.id}>
          <h3>
            Objective {index + 1}. {objective.objective.trim() || "Not provided"}
          </h3>
          <p>
            <strong>Core capability: </strong>
            {objective.coreCapabilities.join("; ") || "Not provided"}
          </p>
          <p>
            <strong>Performance rating: </strong>
            {RATINGS.find((item) => item.value === objective.rating)?.label || "Not rated"}
            {objective.rating ? ` (${objective.rating})` : ""}
          </p>
          <p>
            <strong>Strengths</strong>
          </p>
          <ul>
            {(lines(objective.strengths).length ? lines(objective.strengths) : ["Not provided"]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {objective.improvements.map((area, areaIndex) => (
            <div key={area.id}>
              <h4>Area for improvement {areaIndex + 1}</h4>
              <p>
                <strong>Observation: </strong>
                {area.observation.trim() || "Not provided"}
              </p>
              <p>
                <strong>Reference: </strong>
                {area.reference.trim() || "Not provided"}
              </p>
              <p>
                <strong>Analysis: </strong>
                {area.analysis.trim() || "Not provided"}
              </p>
              <p>
                <strong>Recommendations</strong>
              </p>
              <ul>
                {(lines(area.recommendations).length
                  ? lines(area.recommendations)
                  : ["Not provided"]
                ).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
      <section className="ip-print">
        <h2>Improvement plan</h2>
        <div className="table-scroll">
          <table className="ip-table">
            <thead>
              <tr>
                {[
                  "Core capability",
                  "Issue / area for improvement",
                  "Corrective action",
                  "Capability element",
                  "Primary responsible organization",
                  "Organization POC",
                  "Start date",
                  "Completion date",
                ].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(plan.length ? plan : [{ ...emptyPlanRow(), id: "empty" }]).map((row) => (
                <tr key={row.id}>
                  <td>{row.coreCapability}</td>
                  <td>{row.issue}</td>
                  <td>{row.correctiveAction}</td>
                  <td>{row.capabilityElement}</td>
                  <td>{row.organization}</td>
                  <td>{row.poc}</td>
                  <td>{row.startDate}</td>
                  <td>{row.completionDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {draft.appendix.feedback.trim() || acronyms.length > 0 ? (
        <section>
          <h2>Appendix</h2>
          {draft.appendix.feedback.trim() ? (
            <>
              <h3>Participant feedback summary</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>{draft.appendix.feedback}</p>
            </>
          ) : null}
          {acronyms.length > 0 ? (
            <>
              <h3>Acronyms</h3>
              <ul>
                {acronyms.map((item) => (
                  <li key={item.id}>
                    <strong>{item.acronym || "—"}:</strong> {item.meaning || "Not provided"}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}
      <p className="fine">{AAR_DISCLAIMER}</p>
    </article>
  );
}

export default function AarBuilder() {
  const [draft, setDraft] = useState<AarDraft>(emptyDraft);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [printView, setPrintView] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(AAR_STORAGE_KEY);
      if (saved) setDraft(sanitizeDraft(JSON.parse(saved)));
      const savedStep = Number(sessionStorage.getItem("emaitools.aar-step") || 0);
      if (savedStep >= 0 && savedStep < STEPS.length) setStep(savedStep);
    } catch {
      setMessage("A saved draft in this browser could not be opened. Starting a new one.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(AAR_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      setMessage("This browser could not save the draft locally. Export a JSON file to keep a copy.");
    }
  }, [draft, ready]);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem("emaitools.aar-step", String(step));
  }, [step, ready]);

  const stepName = STEPS[step]?.label ?? STEPS[0].label;

  function patchOverview(partial: Partial<AarDraft["overview"]>) {
    setDraft((current) => ({ ...current, overview: { ...current.overview, ...partial } }));
  }

  function updateObjective(id: string, partial: Partial<AarDraft["objectives"][number]>) {
    setDraft((current) => ({
      ...current,
      objectives: current.objectives.map((item) => (item.id === id ? { ...item, ...partial } : item)),
    }));
  }

  function updatePlan(id: string, partial: Partial<PlanRow>) {
    setDraft((current) => ({
      ...current,
      plan: current.plan.map((item) => (item.id === id ? { ...item, ...partial } : item)),
    }));
  }

  async function downloadDocx() {
    const { aarDocxBlob, docxFileName } = await import("@/lib/aar-docx");
    const blob = await aarDocxBlob(draft);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = docxFileName(draft);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    fetch("/api/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event: "aar_export" }),
      keepalive: true,
    }).catch(() => undefined);
    setMessage("Word file downloaded. Only an anonymous export count was sent. The report stayed on this device.");
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileBase(draft.overview.name)}-draft.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setMessage("JSON draft downloaded to this device.");
  }

  function openJson(file: File | undefined) {
    if (!file) return;
    if (file.size > 2_000_000) {
      setMessage("That file is too large to open as a draft.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        setDraft(sanitizeDraft(JSON.parse(String(reader.result))));
        setMessage("Draft opened on this device.");
      } catch {
        setMessage("That file is not a draft this builder can open.");
      }
    };
    reader.readAsText(file);
  }

  function clearAll() {
    if (!window.confirm("Clear the whole draft from this browser?")) return;
    const fresh = emptyDraft();
    setDraft(fresh);
    localStorage.removeItem(AAR_STORAGE_KEY);
    setPrintView(false);
    setStep(0);
    setMessage("Draft cleared from this browser.");
  }

  const objectiveCount = useMemo(
    () => draft.objectives.filter((item) => item.objective.trim()).length,
    [draft.objectives],
  );

  return (
    <div className={printView ? "print-view" : undefined}>
      <div className="aar-form aar-chrome">
        <div className="actions draft-bar">
          <button type="button" className="secondary" onClick={clearAll}>
            Clear all
          </button>
          <button type="button" className="secondary" onClick={downloadJson}>
            Save JSON
          </button>
          <label className="button secondary" style={{ cursor: "pointer" }}>
            Open JSON
            <input
              className="hp"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                openJson(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="message" role="status">
          {message}
        </p>
        <label className="step-jump">
          Step {step + 1} of {STEPS.length}
          <select
            value={step}
            aria-label="Choose a section"
            onChange={(event) => {
              setPrintView(false);
              setStep(Number(event.target.value));
            }}
          >
            {STEPS.map((item, index) => (
              <option key={item.id} value={index}>
                {index + 1}. {item.label}
              </option>
            ))}
          </select>
        </label>
        <h2>{stepName}</h2>

        {step === 0 ? (
          <section>
            <p className="help">These fields match the HSEEP exercise overview. Leave a field blank if you do not have it yet.</p>
            <label>
              Exercise name
              <input value={draft.overview.name} maxLength={200} onChange={(event) => patchOverview({ name: event.target.value })} />
              <span className="help">The name you use in the exercise plan.</span>
            </label>
            <label>
              Exercise dates
              <input value={draft.overview.dates} maxLength={120} onChange={(event) => patchOverview({ dates: event.target.value })} />
              <span className="help">A single date or a range, such as June 3–4, 2026.</span>
            </label>
            <label>
              Scope
              <textarea value={draft.overview.scope} onChange={(event) => patchOverview({ scope: event.target.value })} />
              <span className="help">Type of exercise, how long it ran, where it was held, and what was in or out of play.</span>
            </label>
            <fieldset className="plain">
              <legend>Mission area(s)</legend>
              <span className="help">The National Preparedness Goal mission areas this exercise addressed.</span>
              {MISSION_AREAS.map((area) => (
                <label key={area} className="check">
                  <input
                    type="checkbox"
                    checked={draft.overview.missionAreas.includes(area)}
                    onChange={(event) => {
                      const next = new Set(draft.overview.missionAreas);
                      if (event.target.checked) next.add(area);
                      else next.delete(area);
                      patchOverview({ missionAreas: MISSION_AREAS.filter((item) => next.has(item)) });
                    }}
                  />
                  <span>{area}</span>
                </label>
              ))}
            </fieldset>
            <p>
              <strong>Core capabilities</strong>
            </p>
            <p className="help">The 32 core capabilities from the National Preparedness Goal. Select the ones this exercise was built to test.</p>
            <CapabilityPicker
              selected={draft.overview.coreCapabilities}
              onChange={(coreCapabilities) => patchOverview({ coreCapabilities })}
            />
            <label>
              Threat or hazard
              <input
                value={draft.overview.threatHazard}
                maxLength={300}
                onChange={(event) => patchOverview({ threatHazard: event.target.value })}
              />
              <span className="help">The hazard or threat in the scenario, such as flood, winter storm, or cyber incident.</span>
            </label>
            <label>
              Scenario
              <textarea value={draft.overview.scenario} onChange={(event) => patchOverview({ scenario: event.target.value })} />
              <span className="help">A short description of the situation at the start of the exercise. Use fictional details if the real ones are sensitive.</span>
            </label>
            <label>
              Sponsor
              <input value={draft.overview.sponsor} maxLength={300} onChange={(event) => patchOverview({ sponsor: event.target.value })} />
              <span className="help">The agency or organization that sponsored the exercise.</span>
            </label>
            <label>
              Participating organizations
              <textarea
                value={draft.overview.participatingOrganizations}
                onChange={(event) => patchOverview({ participatingOrganizations: event.target.value })}
              />
              <span className="help">One organization per line.</span>
            </label>
            <label>
              Point of contact
              <textarea
                value={draft.overview.pointOfContact}
                maxLength={500}
                onChange={(event) => patchOverview({ pointOfContact: event.target.value })}
              />
              <span className="help">Role, agency, phone, and email if you want them in the file. This stays in this browser until you export it.</span>
            </label>
          </section>
        ) : null}

        {step === 1 ? (
          <section>
            <p className="help">
              List each exercise objective. The next step asks for a rating, strengths, and areas for improvement for each one. {objectiveCount} written so far.
            </p>
            {draft.objectives.map((objective, index) => (
              <div className="block" key={objective.id}>
                <div className="repeat-head">
                  <h3>Objective {index + 1}</h3>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        objectives: current.objectives.filter((item) => item.id !== objective.id),
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
                <label>
                  Objective
                  <textarea
                    value={objective.objective}
                    onChange={(event) => updateObjective(objective.id, { objective: event.target.value })}
                  />
                  <span className="help">Write what the players were supposed to do, not a summary of how it went.</span>
                </label>
              </div>
            ))}
            <button type="button" className="secondary" onClick={() => setDraft((current) => ({ ...current, objectives: [...current.objectives, emptyObjective()] }))}>
              Add objective
            </button>
          </section>
        ) : null}

        {step === 2 ? (
          <section>
            <p className="help">For each objective, pick the core capabilities it tested, give one HSEEP rating, and record strengths and areas for improvement.</p>
            {draft.objectives.length === 0 ? <p>Add at least one objective on the previous step.</p> : null}
            {draft.objectives.map((objective, index) => (
              <div className="block" key={objective.id}>
                <h3>Objective {index + 1}</h3>
                <p>{objective.objective.trim() || "Objective text is blank."}</p>
                <details className="cap-details">
                  <summary>Core capabilities ({objective.coreCapabilities.length} selected)</summary>
                  <CapabilityPicker
                    selected={objective.coreCapabilities}
                    onChange={(coreCapabilities) => updateObjective(objective.id, { coreCapabilities })}
                  />
                </details>
                <fieldset className="plain">
                  <legend>Performance rating</legend>
                  <div className="radios">
                    {RATINGS.map((rating) => (
                      <label key={rating.value} className="radio">
                        <input
                          type="radio"
                          name={`rating-${objective.id}`}
                          checked={objective.rating === rating.value}
                          onChange={() => updateObjective(objective.id, { rating: rating.value })}
                        />
                        <span>
                          <strong>
                            {rating.value} — {rating.label}
                          </strong>
                          <span className="help">{rating.help}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label>
                  Strengths
                  <textarea value={objective.strengths} onChange={(event) => updateObjective(objective.id, { strengths: event.target.value })} />
                  <span className="help">One strength per line. Write what worked, within this objective.</span>
                </label>
                {objective.improvements.map((area, areaIndex) => (
                  <div className="block" key={area.id} style={{ background: "white" }}>
                    <div className="repeat-head">
                      <h3>Area for improvement {areaIndex + 1}</h3>
                      <button
                        type="button"
                        className="ghost"
                        onClick={() =>
                          updateObjective(objective.id, {
                            improvements: objective.improvements.filter((item) => item.id !== area.id),
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>
                    <label>
                      Observation
                      <textarea value={area.observation} onChange={(event) => updateObjective(objective.id, { improvements: objective.improvements.map((item) => item.id === area.id ? { ...item, observation: event.target.value } : item) })} />
                      <span className="help">What you saw or heard. Stick to this exercise.</span>
                    </label>
                    <label>
                      Reference
                      <input value={area.reference} onChange={(event) => updateObjective(objective.id, { improvements: objective.improvements.map((item) => item.id === area.id ? { ...item, reference: event.target.value } : item) })} />
                      <span className="help">The plan, policy, procedure, or standard this should have followed.</span>
                    </label>
                    <label>
                      Analysis
                      <textarea value={area.analysis} onChange={(event) => updateObjective(objective.id, { improvements: objective.improvements.map((item) => item.id === area.id ? { ...item, analysis: event.target.value } : item) })} />
                      <span className="help">Why it matters. What got in the way.</span>
                    </label>
                    <label>
                      Recommendations
                      <textarea value={area.recommendations} onChange={(event) => updateObjective(objective.id, { improvements: objective.improvements.map((item) => item.id === area.id ? { ...item, recommendations: event.target.value } : item) })} />
                      <span className="help">One recommendation per line. Use the next step to turn them into corrective actions.</span>
                    </label>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        const row = emptyPlanRow({
                          coreCapability: objective.coreCapabilities[0] || "",
                          issue: area.observation.trim(),
                          correctiveAction: lines(area.recommendations)[0] || area.recommendations.trim(),
                        });
                        setDraft((current) => ({ ...current, plan: [...current.plan, row] }));
                        setMessage("Added a row to the improvement plan. You can edit it on the next step.");
                      }}
                    >
                      Add to improvement plan
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="secondary"
                  onClick={() => updateObjective(objective.id, { improvements: [...objective.improvements, emptyImprovement()] })}
                >
                  Add area for improvement
                </button>
              </div>
            ))}
          </section>
        ) : null}

        {step === 3 ? (
          <section>
            <p className="help">
              Each row is one corrective action. Capability element is Planning, Organization, Equipment, Training, or Exercises.
            </p>
            {draft.plan.map((row, index) => (
              <div className="block" key={row.id}>
                <div className="repeat-head">
                  <h3>Corrective action {index + 1}</h3>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => setDraft((current) => ({ ...current, plan: current.plan.filter((item) => item.id !== row.id) }))}
                  >
                    Remove
                  </button>
                </div>
                <label>
                  Core capability
                  <select value={row.coreCapability} onChange={(event) => updatePlan(row.id, { coreCapability: event.target.value })}>
                    <option value="">Select</option>
                    {CORE_CAPABILITIES.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Issue / area for improvement
                  <textarea value={row.issue} onChange={(event) => updatePlan(row.id, { issue: event.target.value })} />
                </label>
                <label>
                  Corrective action
                  <textarea value={row.correctiveAction} onChange={(event) => updatePlan(row.id, { correctiveAction: event.target.value })} />
                  <span className="help">The specific change, not a restatement of the problem.</span>
                </label>
                <label>
                  Capability element
                  <select value={row.capabilityElement} onChange={(event) => updatePlan(row.id, { capabilityElement: event.target.value })}>
                    <option value="">Select</option>
                    {CAPABILITY_ELEMENTS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Primary responsible organization
                  <input value={row.organization} maxLength={300} onChange={(event) => updatePlan(row.id, { organization: event.target.value })} />
                </label>
                <label>
                  Organization POC
                  <input value={row.poc} maxLength={300} onChange={(event) => updatePlan(row.id, { poc: event.target.value })} />
                  <span className="help">A role is enough. A name is optional.</span>
                </label>
                <label>
                  Start date
                  <input type="date" value={/^\d{4}-\d{2}-\d{2}$/.test(row.startDate) ? row.startDate : ""} onChange={(event) => updatePlan(row.id, { startDate: event.target.value })} />
                </label>
                <label>
                  Completion date
                  <input type="date" value={/^\d{4}-\d{2}-\d{2}$/.test(row.completionDate) ? row.completionDate : ""} onChange={(event) => updatePlan(row.id, { completionDate: event.target.value })} />
                </label>
              </div>
            ))}
            <button type="button" className="secondary" onClick={() => setDraft((current) => ({ ...current, plan: [...current.plan, emptyPlanRow()] }))}>
              Add corrective action
            </button>
          </section>
        ) : null}

        {step === 4 ? (
          <section>
            <p className="help">Optional. Skip this if you do not have feedback notes or acronyms to include.</p>
            <label>
              Participant feedback summary
              <textarea
                value={draft.appendix.feedback}
                onChange={(event) => setDraft((current) => ({ ...current, appendix: { ...current.appendix, feedback: event.target.value } }))}
              />
              <span className="help">Themes from the hot wash or feedback forms. Do not paste names or personal details.</span>
            </label>
            {draft.appendix.acronyms.map((item, index) => (
              <div className="block" key={item.id}>
                <div className="repeat-head">
                  <h3>Acronym {index + 1}</h3>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        appendix: {
                          ...current.appendix,
                          acronyms: current.appendix.acronyms.filter((row) => row.id !== item.id),
                        },
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
                <label>
                  Acronym
                  <input
                    value={item.acronym}
                    maxLength={40}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        appendix: {
                          ...current.appendix,
                          acronyms: current.appendix.acronyms.map((row) =>
                            row.id === item.id ? { ...row, acronym: event.target.value } : row,
                          ),
                        },
                      }))
                    }
                  />
                </label>
                <label>
                  Meaning
                  <input
                    value={item.meaning}
                    maxLength={200}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        appendix: {
                          ...current.appendix,
                          acronyms: current.appendix.acronyms.map((row) =>
                            row.id === item.id ? { ...row, meaning: event.target.value } : row,
                          ),
                        },
                      }))
                    }
                  />
                </label>
              </div>
            ))}
            <button
              type="button"
              className="secondary"
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  appendix: {
                    ...current.appendix,
                    acronyms: [...current.appendix.acronyms, { id: uid(), acronym: "", meaning: "" }],
                  },
                }))
              }
            >
              Add acronym
            </button>
          </section>
        ) : null}

        {step === 5 ? (
          <section>
            <p className="help">Read the draft, then print it or download a Word file. Nothing in the report is uploaded.</p>
            <div className="actions">
              <button type="button" onClick={() => downloadDocx().catch(() => setMessage("The Word file could not be created in this browser."))}>
                Download Word
              </button>
              <button type="button" className="secondary" onClick={() => setPrintView(true)}>
                Print view
              </button>
            </div>
          </section>
        ) : null}

        <div className="actions" style={{ marginTop: "1rem" }}>
          <button type="button" className="secondary" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={() => setStep((value) => Math.min(STEPS.length - 1, value + 1))}>
              Next
            </button>
          ) : null}
        </div>
      </div>
      <PrintSheet draft={draft} />
      {printView ? (
        <div className="actions no-print" style={{ marginTop: "1rem" }}>
          <button type="button" className="secondary" onClick={() => setPrintView(false)}>
            Back to form
          </button>
          <button type="button" onClick={() => window.print()}>
            Print
          </button>
          <button type="button" className="secondary" onClick={() => downloadDocx().catch(() => setMessage("The Word file could not be created in this browser."))}>
            Download Word
          </button>
        </div>
      ) : null}
    </div>
  );
}
