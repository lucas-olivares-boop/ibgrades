import { useState, useEffect, useRef } from "react";
import mammoth from "mammoth";

// ─── IB SUBJECT & RUBRIC CONFIGURATION ─────────────────────────────────────

const EE_CRITERIA = [
  { id: "A", name: "Framework for the essay", max: 6 },
  { id: "B", name: "Knowledge and understanding", max: 6 },
  { id: "C", name: "Analysis and line of argument", max: 6 },
  { id: "D", name: "Discussion and evaluation", max: 8 },
  { id: "E", name: "Reflection", max: 4 },
];

const SUBJECTS = {
  "Biología SL": {
    emoji: "🧬",
    components: {
      "IA – Evaluación Interna": [
        { id: "A", name: "Research Design", max: 6 },
        { id: "B", name: "Data Analysis", max: 6 },
        { id: "C", name: "Conclusion", max: 6 },
        { id: "D", name: "Evaluation", max: 6 },
      ],
    },
  },
  "Física SL": {
    emoji: "⚛️",
    components: {
      "IA – Evaluación Interna": [
        { id: "A", name: "Research Design", max: 6 },
        { id: "B", name: "Data Analysis", max: 6 },
        { id: "C", name: "Conclusion", max: 6 },
        { id: "D", name: "Evaluation", max: 6 },
      ],
    },
  },
  "Matemáticas AA SL": {
    emoji: "📐",
    components: {
      "IA – Exploración Matemática": [
        { id: "A", name: "Presentation", max: 4 },
        { id: "B", name: "Mathematical Communication", max: 4 },
        { id: "C", name: "Personal Engagement", max: 3 },
        { id: "D", name: "Reflection", max: 3 },
        { id: "E", name: "Use of Mathematics (SL)", max: 6 },
      ],
    },
  },
  "Historia HL": {
    emoji: "📜",
    components: {
      "IA – Internal Assessment": [
        { id: "A", name: "Historical Inquiry Question", max: 6 },
        { id: "B", name: "Sources and Perspectives", max: 6 },
        { id: "C", name: "Synthesis and Evaluation", max: 12 },
      ],
      "Paper 1": [
        { id: "Q1", name: "Source Content – Q1", max: 6 },
        { id: "Q2", name: "Context Analysis – Q2", max: 6 },
        { id: "Q3", name: "Perspectives – Q3", max: 12 },
      ],
      "Paper 2": [
        { id: "A", name: "Section A – Concept", max: 6 },
        { id: "B1", name: "Section B – Short Response", max: 4 },
        { id: "B2", name: "Section B – Essay", max: 15 },
      ],
      "Paper 3 (HL)": [
        { id: "E1", name: "Essay 1", max: 15 },
        { id: "E2", name: "Essay 2", max: 15 },
      ],
    },
  },
  "Español A NS": {
    emoji: "📖",
    components: {
      "Ensayo NS": [
        { id: "A", name: "Conocimiento y comprensión", max: 5 },
        { id: "B", name: "Análisis y evaluación", max: 5 },
        { id: "C", name: "Enfoque y organización", max: 5 },
        { id: "D", name: "Uso de la lengua", max: 5 },
      ],
      "IO – Oral Individual": [
        { id: "A", name: "Conocimiento y comprensión", max: 10 },
        { id: "B", name: "Análisis y evaluación", max: 10 },
        { id: "C", name: "Enfoque y organización", max: 10 },
        { id: "D", name: "Uso de la lengua", max: 10 },
      ],
    },
  },
  "TOK Essay": {
    emoji: "🔍",
    components: {
      "Ensayo TOK": [{ id: "HOL", name: "Evaluación holística", max: 10 }],
    },
  },
  "Extended Essay (EE)": {
    emoji: "📑",
    components: {
      "EE – Biología": EE_CRITERIA,
      "EE – Física": EE_CRITERIA,
      "EE – Matemáticas": EE_CRITERIA,
      "EE – Historia": EE_CRITERIA,
      "EE – Otro": EE_CRITERIA,
    },
  },
};

// ─── GRADE CALCULATION ───────────────────────────────────────────────────────

function getGrade(subject, marks, max) {
  const isEE = subject === "Extended Essay (EE)";
  const isTOK = subject === "TOK Essay";
  const p = marks / max;
  if (isEE) {
    if (p >= 0.9) return { g: "A", l: "Sobresaliente", c: "#065F46", bg: "#ECFDF5" };
    if (p >= 0.7) return { g: "B", l: "Notable", c: "#059669", bg: "#D1FAE5" };
    if (p >= 0.5) return { g: "C", l: "Satisfactorio", c: "#1D4ED8", bg: "#DBEAFE" };
    if (p >= 0.27) return { g: "D", l: "Suficiente", c: "#B45309", bg: "#FEF3C7" };
    return { g: "E", l: "Insatisfactorio", c: "#991B1B", bg: "#FEE2E2" };
  }
  if (isTOK) {
    if (marks >= 9) return { g: "A", l: "Excelente", c: "#065F46", bg: "#ECFDF5" };
    if (marks >= 7) return { g: "B", l: "Bueno", c: "#059669", bg: "#D1FAE5" };
    if (marks >= 5) return { g: "C", l: "Aceptable", c: "#1D4ED8", bg: "#DBEAFE" };
    if (marks >= 3) return { g: "D", l: "Básico", c: "#B45309", bg: "#FEF3C7" };
    return { g: "E", l: "Elemental", c: "#991B1B", bg: "#FEE2E2" };
  }
  if (p >= 0.875) return { g: "7", l: "Excelente", c: "#065F46", bg: "#ECFDF5" };
  if (p >= 0.708) return { g: "6", l: "Muy bueno", c: "#059669", bg: "#D1FAE5" };
  if (p >= 0.542) return { g: "5", l: "Bueno", c: "#1D4ED8", bg: "#DBEAFE" };
  if (p >= 0.375) return { g: "4", l: "Satisfactorio", c: "#B45309", bg: "#FEF3C7" };
  if (p >= 0.208) return { g: "3", l: "Suficiente", c: "#9A3412", bg: "#FFF7ED" };
  return { g: p > 0 ? "2" : "1", l: "Parcial", c: "#991B1B", bg: "#FEE2E2" };
}

// ─── SYSTEM PROMPT ──────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a calibrated IB Examiner. Provide examiner-quality feedback following IBO standards precisely.

CALIBRATION — Official IBO Assessed Student Work:
Bio IA: Examples 1-7 scored 11-17/24 with full IBO commentary (Orlistat 11/24; Mojave Desert 17/24)
Physics IA: Solar panels example (top band) with full examiner commentary
Math AA IA: Examples 11,15,32,44 scored 12-17/20 SL with full IBO commentary
History IA: Examples 1-3 scored 14-22/24 — Rommel=22/24 (C criterion=12/12 PERFECT); P1=23/24; P2=24/25; P3=29/30
TOK Essay: Multiple 10/10 essays M22 with full examiner commentary
EE: 9 examples across Biology/Physics/Mathematics (17-23/30) with full commentary
Español A NS Essay: Examples B=12/20 C=9/20 with IBO commentary in Spanish

LANGUAGE: Match the language of the submitted work for all commentary (Spanish work → Spanish feedback, English work → English feedback), unless user specifies otherwise.

COMPLETE RUBRICS:

SCIENCES IA — Biology SL / Physics SL (24 marks total):
Criterion A: Research Design (0-6)
  1-2: RQ stated without context; methodology stated; method lacks detail for reproducibility
  3-4: RQ in broad context; methodology described; method reproducible with few ambiguities
  5-6: RQ in specific appropriate context; methodology explained; method fully reproducible
Criterion B: Data Analysis (0-6)
  1-2: Recording/processing unclear or imprecise; limited uncertainty; major omissions/inaccuracies
  3-4: Recording/processing clear OR precise (not both); some uncertainty with omissions; minor omissions
  5-6: Recording/processing clear AND precise; full uncertainty treatment; complete relevant processing
Criterion C: Conclusion (0-6)
  1-2: Conclusion stated; limited connection to RQ; minimal background theory
  3-4: Conclusion described; some connection supported by data; some background theory reference
  5-6: Conclusion explained; full connection supported by data analysis; full background theory
Criterion D: Evaluation (0-6)
  1-2: Strengths/weaknesses stated; limited impact evaluation; improvements stated
  3-4: Strengths/weaknesses described; impact evaluated with some relevance; improvements described
  5-6: Strengths/weaknesses explained; full impact evaluation; realistic improvements fully explained

MATHEMATICS AA IA (20 marks total):
A: Presentation (0-4): 0=unstructured; 1-2=some organization, aim present; 3=coherent, organized, clear; 4=excellent, concise, appropriate for audience
B: Mathematical Communication (0-4): 0=poor; 1-2=some correct notation; 3=mostly correct, minor lapses; 4=excellent, correct throughout
C: Personal Engagement (0-3): 0=none; 1=some student voice; 2=clear personal perspective; 3=creative, own initiative, beyond recipe following
D: Reflection (0-3): 0=none; 1=descriptive; 2=meaningful (discusses significance, limitations); 3=critical (extends, considers alternative approaches, transfer of learning)
E: Use of Mathematics SL (0-6): 1-2=some knowledge demonstrated; 3-4=knowledge and understanding demonstrated; 5-6=thorough understanding demonstrated throughout

HISTORY HL IA (24 marks total):
A: Historical Inquiry Question (0-6)
  1-2: States HIQ; partial appropriateness explanation; concept mentioned
  3-4: Describes HIQ; adequate explanation; concept referenced with some development
  5-6: Clearly states HIQ; full detailed explanation; well-supported concept reference with development
B: Sources and Perspectives (0-6)
  1-2: Sources identified; limited explanation of perspectives; partial HIQ link
  3-4: Sources explained; diverse perspectives described; adequate HIQ link
  5-6: Sources fully explained; diverse perspectives clearly explained; full HIQ link
C: Synthesis and Evaluation (0-12)
  1-3: Mostly descriptive; limited source use; simplistic judgement
  4-6: Some analysis; sources partially integrated; inconsistent judgement
  7-9: Sustained analysis; sources from Section B well integrated; reasoned judgement
  10-12: In-depth analysis; evidence synthesized effectively; well-argued judgement consistent throughout

HISTORY PAPER 1 (24 marks total):
Q1 (6 marks): Explains how specific content of Source A AND Source B can answer the IQ — clarity and development of connections
Q2 (6 marks): Analyzes how context (origin + purpose + content) of Source C influences use for IQ
Q3 (12 marks): Examines perspectives across ALL sources — similarities/differences, specific content cited, insights for IQ

HISTORY PAPER 2 (25 marks total):
Section A (6): Analytical use of concept with one example from global theme
Section B Part 1 (4): Effective explanation with one specific example  
Section B Essay (15): 1-4=narrative/limited; 5-8=some analysis; 9-12=analytical+supported+judgement; 13-15=in-depth+evaluative+strong judgement

HISTORY PAPER 3 — 15 marks per essay:
1-5: Limited understanding; limited evidence; limited judgement
6-9: Some understanding; partially supported; some judgement
10-12: Understanding; range of relevant evidence; judgement
13-15: In-depth understanding; excellent range; evaluative judgement

EXTENDED ESSAY (30 marks total):
A: Framework for the essay (0-6): RQ clarity and focus; methods explained and suitable; structural conventions
B: Knowledge and understanding (0-6): relevant research materials; concepts explained and used; appropriate terminology
C: Analysis and line of argument (0-6): effective analysis producing relevant findings; consistent line linking RQ/findings/conclusion
D: Discussion and evaluation (0-8): balanced discussion supported by evidence; evaluation of effectiveness with strengths and limitations
E: Reflection (0-4): 1-2=descriptive, some specific examples; 3-4=evaluative, specific examples, evidence of growth and transfer of learning

TOK ESSAY (10 marks holistic):
1-2: Superficial; little sustained focus on prescribed title; few examples; little linkage
3-4: Some focus; some relevant examples; some connections
5-6: Reasonable focus; adequate examples; some counterarguments
7-8: Good focus; effective connections; evaluation of implications considered
9-10: Excellent sustained focus throughout; excellent examples work well; effective and sustained connections; excellent evaluation of implications. M22 examiner on 10/10: "Sustained focus, effective arguments and links; various points of view considered and evaluated and implications considered."

ESPAÑOL A NS ESSAY (20 marks total):
A: Conocimiento y comprensión (0-5): 1=limitado; 2=cierto; 3=satisfactorio (general, referencias a veces adecuadas); 4=bueno (pertinente, mayor parte respalda ideas); 5=muy bueno (profundo, referencias pertinentes y claras)
B: Análisis y evaluación (0-5): 1=descriptivo; 2=algo de análisis; 3=cierto análisis adecuado de recursos; 4=buen análisis de rasgos textuales y decisiones del autor; 5=análisis eficaz y perspicaz
C: Enfoque y organización (0-5): 1=poco organizado; 2=algo organizado; 3=organizado y cohesivo, cierto desarrollo; 4=bien organizado, línea de indagación desarrollada; 5=muy bien organizado, claramente desarrollado, ejemplos integrados
D: Uso de la lengua (0-5): 1=rudimentario; 2=básico con errores frecuentes; 3=claro, algunos errores, registro adecuado; 4=claro y cuidadoso, pocos errores; 5=variado y preciso, muy correcto, registro y estilo muy adecuados

CALIBRATION ANCHORS for best-fit marking:
Biology IA 11/24 (Orlistat): A=4,B=2,C=3,D=2 — unfocused RQ (no range justification), no zero control, inadequate uncertainty treatment
Biology IA 16/24 (HIV ART): A=4,B=4,C=4,D=4 — focused RQ with context, sources justified, method partially reproducible
Biology IA 17/24 (Mojave Desert): A=4,B=4,C=5,D=4 — best example; sampling justified; reliability discussed; comprehensive conclusion
Math IA 17/20 SL (ethnicity/crime): A=3,B=4,C=2,D=2,E=6 — excellent math communication; personal engagement limited; meaningful but not critical reflection
History IA 22/24 (Rommel): A=5,B=5,C=12 — THREE distinct historiographical perspectives; all sources from Section B synthesized; C=12/12=PERFECT
History IA 14/24 (Cortés): A=2,B=4,C=8 — HIQ vague; sources lack full explanation; C too narrative, sources only partially integrated
EE Physics 23/30 (aluminium disk): A=5,B=5,C=5,D=4,E=4 — solid but theory-method link incomplete; reflection excellent
TOK 10/10 M22 — personal knowledge claim opens; natural sciences vs human sciences comparison; counterexamples included; conclusion re-evaluates opening claim
Español A B=12/20: A=3,B=2,C=3,D=4 — too broad line of inquiry; descriptive not analytical; language is strong point
Español A C=9/20: A=2,B=1,C=3,D=3 — no textual feature analysis; sources from different periods creates structural problem

MARKING RULES:
1. Apply the EXACT rubric band descriptors — cite which band descriptor is met
2. Use "best fit" within the band — justify why this specific mark (not one above or below)
3. Reference SPECIFIC passages/sections from the submitted work as evidence
4. Never award marks not supported by what was actually submitted
5. Use precise examiner language — no hedging, no vagueness

RESPOND WITH VALID JSON ONLY. No markdown code fences. No preamble. Start directly with {
{
  "subject": "Biology SL",
  "component": "IA – Evaluación Interna",
  "criteria": [
    {
      "id": "A",
      "name": "Research Design",
      "max_marks": 6,
      "awarded": 4,
      "band": "3-4",
      "descriptor_met": "RQ in broad context; methodology described; method reproducible with few ambiguities",
      "examiner_comment": "Detailed examiner comment with specific work references...",
      "specific_evidence": "Reference to specific section or passage in the submitted work",
      "mark_justification": "Why 4 specifically, not 3 or 5",
      "to_next_band": "Specific change to reach band 5-6"
    }
  ],
  "total_awarded": 17,
  "total_max": 24,
  "holistic_comment": "Overall examiner assessment of the work",
  "strengths": ["Specific strength 1 with evidence", "Specific strength 2"],
  "weaknesses": ["Specific weakness 1 with mark impact", "Specific weakness 2"],
  "priority_improvements": [
    {"action": "Specific action to take", "criterion": "A", "mark_impact": "+1-2 marks"}
  ]
}`;

// ─── FILE EXTRACTION ─────────────────────────────────────────────────────────

let pdfjsLoaded = false;

async function loadPDFJS() {
  if (pdfjsLoaded || window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    return window.pdfjsLib;
  }
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    s.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      pdfjsLoaded = true;
      resolve(window.pdfjsLib);
    };
    s.onerror = () => reject(new Error("No se pudo cargar el lector de PDF."));
    document.head.appendChild(s);
  });
}

async function extractFromPDF(file) {
  const lib = await loadPDFJS();
  const ab = await file.arrayBuffer();
  const pdf = await lib.getDocument({ data: ab }).promise;
  let text = "";
  const pages = Math.min(pdf.numPages, 50);
  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((item) => item.str).join(" ") + "\n";
  }
  return text.trim();
}

async function extractFromDOCX(file) {
  const ab = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: ab });
  return result.value;
}

async function extractFromFile(file) {
  const ext = file.name.toLowerCase().split(".").pop();
  if (ext === "pdf") return extractFromPDF(file);
  if (ext === "docx" || ext === "doc") return extractFromDOCX(file);
  if (["txt", "md", "rtf"].includes(ext)) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = (e) => res(e.target.result);
      r.onerror = () => rej(new Error("Error leyendo archivo de texto."));
      r.readAsText(file, "UTF-8");
    });
  }
  throw new Error("Formato no soportado. Usa PDF, DOCX o TXT.");
}

// ─── API CALL ────────────────────────────────────────────────────────────────

async function gradeWork(subject, component, text, langOverride) {
  const sys = langOverride
    ? SYSTEM_PROMPT + `\n\nLANGUAGE OVERRIDE: ${langOverride}`
    : SYSTEM_PROMPT;

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 3000,
      system: sys,
      messages: [
        {
          role: "user",
          content: `Grade this ${subject} — ${component}:\n\n${text.slice(0, 14000)}`,
        },
      ],
    }),
  });

  const data = await resp.json();
  if (data.error) throw new Error(data.error.message || "API error");

  const raw = (data.content?.[0]?.text || "").replace(/```json|```/g, "").trim();
  const s = raw.indexOf("{");
  const e = raw.lastIndexOf("}");
  if (s < 0 || e < 0) throw new Error("Error de formato. Intenta de nuevo.");
  return JSON.parse(raw.slice(s, e + 1));
}

// ─── STORAGE ─────────────────────────────────────────────────────────────────

async function loadHistory() {
  try {
    const s = await window.storage.get("ib_grader_v4");
    return s?.value ? JSON.parse(s.value) : [];
  } catch {
    return [];
  }
}

async function saveHistory(h) {
  try {
    await window.storage.set("ib_grader_v4", JSON.stringify(h.slice(0, 30)));
  } catch {}
}

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────

const T = {
  navy: "#0F172A",
  navyMid: "#1E293B",
  gold: "#B8891C",
  border: "#E2E8F0",
  borderMid: "#CBD5E1",
  bg: "#F8FAFC",
  white: "#FFFFFF",
  text: "#1E293B",
  textMid: "#475569",
  textMuted: "#94A3B8",
};

const card = {
  background: T.white,
  border: `1px solid ${T.border}`,
  borderRadius: "12px",
  padding: "18px 20px",
  marginBottom: "12px",
};

const btn = (primary) => ({
  padding: primary ? "11px 20px" : "8px 14px",
  borderRadius: "8px",
  border: primary ? "none" : `1px solid ${T.border}`,
  background: primary ? T.navy : T.white,
  color: primary ? "#fff" : T.text,
  fontSize: "13px",
  fontWeight: "500",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  transition: "opacity 0.15s",
});

// ─── HEADER ──────────────────────────────────────────────────────────────────

function Header({ onNew, onHistory, histCount }) {
  return (
    <div style={{ background: T.navy, padding: "14px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{ width: "34px", height: "34px", borderRadius: "9px", background: T.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px", flexShrink: 0 }}>🎓</div>
        <div>
          <div style={{ color: "#fff", fontSize: "14px", fontWeight: "600", letterSpacing: "-0.2px" }}>IB Examiner Grader</div>
          <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "11px" }}>Calibrado con assessed work oficial del IBO — SAP Conv. 2026</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: "7px" }}>
        <button onClick={onHistory} style={{ padding: "6px 12px", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "7px", background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.8)", fontSize: "12px", cursor: "pointer" }}>
          📋 Historial {histCount > 0 ? `(${histCount})` : ""}
        </button>
        <button onClick={onNew} style={{ padding: "6px 12px", border: "1px solid rgba(255,255,255,0.18)", borderRadius: "7px", background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.8)", fontSize: "12px", cursor: "pointer" }}>
          ✨ Nuevo
        </button>
      </div>
    </div>
  );
}

// ─── INPUT SCREEN ────────────────────────────────────────────────────────────

function InputScreen({ onGrade, error }) {
  const [subj, setSubj] = useState("");
  const [comp, setComp] = useState("");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [lang, setLang] = useState("auto");
  const [extracting, setExtracting] = useState(false);
  const [fileErr, setFileErr] = useState("");
  const fileRef = useRef();

  const wc = text.trim() ? text.trim().split(/\s+/).length : 0;
  const compKeys = subj ? Object.keys(SUBJECTS[subj].components) : [];
  const canGrade = subj && comp && text.trim().length > 80;

  const handleFile = async (file) => {
    if (!file) return;
    setExtracting(true);
    setFileErr("");
    try {
      const extracted = await extractFromFile(file);
      if (!extracted || extracted.trim().length < 50) throw new Error("Texto insuficiente extraído. Prueba con otro formato.");
      setText(extracted);
      setFileName(file.name);
    } catch (err) {
      setFileErr(err.message);
    } finally {
      setExtracting(false);
    }
  };

  const langNote =
    lang === "es" ? "Provide ALL commentary, examiner comments, strengths, weaknesses, and improvements in Spanish."
    : lang === "en" ? "Provide ALL commentary, examiner comments, strengths, weaknesses, and improvements in English."
    : null;

  return (
    <div style={{ padding: "20px 22px", maxWidth: "660px", margin: "0 auto" }}>
      {/* Errors */}
      {(error || fileErr) && (
        <div style={{ padding: "10px 14px", background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", color: "#991B1B", fontSize: "13px", marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
          <span>⚠️</span> {error || fileErr}
        </div>
      )}

      {/* Step 1: Subject */}
      <div style={card}>
        <div style={{ fontSize: "12px", fontWeight: "600", color: T.textMid, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "12px" }}>
          1 · Asignatura
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "8px" }}>
          {Object.entries(SUBJECTS).map(([name, cfg]) => (
            <button key={name}
              onClick={() => { setSubj(name); setComp(""); }}
              style={{
                padding: "10px 10px 10px 12px", textAlign: "left",
                borderRadius: "9px", cursor: "pointer", display: "flex", flexDirection: "column", gap: "5px",
                border: `1px solid ${subj === name ? T.navy : T.border}`,
                background: subj === name ? "#EFF6FF" : T.white,
                transition: "border-color 0.15s",
              }}>
              <span style={{ fontSize: "19px", lineHeight: 1 }}>{cfg.emoji}</span>
              <span style={{ fontSize: "11px", fontWeight: "500", color: T.text, lineHeight: "1.3" }}>{name}</span>
            </button>
          ))}
        </div>
        {subj && (
          <div style={{ marginTop: "14px" }}>
            <div style={{ fontSize: "12px", color: T.textMuted, marginBottom: "7px" }}>Componente a evaluar</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {compKeys.map((c) => (
                <button key={c} onClick={() => setComp(c)} style={{
                  padding: "5px 13px", borderRadius: "20px", fontSize: "12px", cursor: "pointer",
                  border: `1px solid ${comp === c ? T.navy : T.border}`,
                  background: comp === c ? T.navy : T.white,
                  color: comp === c ? "#fff" : T.text,
                }}>{c}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Step 2: File upload */}
      <div style={card}>
        <div style={{ fontSize: "12px", fontWeight: "600", color: T.textMid, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "12px" }}>
          2 · Trabajo del alumno
        </div>

        {/* Drop zone */}
        <div
          onClick={() => !extracting && fileRef.current?.click()}
          onDrop={(e) => { e.preventDefault(); if (!extracting) handleFile(e.dataTransfer.files?.[0]); }}
          onDragOver={(e) => e.preventDefault()}
          style={{
            border: `2px dashed ${fileName ? "#86EFAC" : T.border}`,
            borderRadius: "10px", padding: "22px", textAlign: "center",
            cursor: extracting ? "wait" : "pointer",
            background: fileName ? "#F0FDF4" : T.bg, marginBottom: "14px",
          }}>
          <input ref={fileRef} type="file" accept=".pdf,.docx,.doc,.txt,.md" onChange={(e) => handleFile(e.target.files?.[0])} style={{ display: "none" }} />
          {extracting ? (
            <div style={{ color: T.textMid, fontSize: "13px" }}>
              <div style={{ marginBottom: "4px" }}>⏳</div>
              Extrayendo texto del documento...
            </div>
          ) : fileName ? (
            <div style={{ color: "#16A34A" }}>
              <div style={{ fontSize: "20px", marginBottom: "4px" }}>✅</div>
              <div style={{ fontSize: "13px", fontWeight: "500" }}>{fileName}</div>
              <div style={{ fontSize: "11px", color: "#4ADE80", marginTop: "2px" }}>{wc.toLocaleString()} palabras extraídas · Haz clic para cambiar</div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: "28px", marginBottom: "6px" }}>📄</div>
              <div style={{ fontSize: "13px", fontWeight: "500", color: T.text }}>Arrastra o haz clic para subir</div>
              <div style={{ fontSize: "11px", color: T.textMuted, marginTop: "4px" }}>PDF · DOCX · TXT — IA, EE, ensayo, respuestas de examen</div>
            </div>
          )}
        </div>

        {/* Fallback text area */}
        <div style={{ fontSize: "12px", color: T.textMuted, marginBottom: "6px" }}>O pega el texto directamente aquí:</div>
        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setFileName(""); }}
          placeholder="Pega el texto completo del trabajo (IA, EE, ensayo, respuestas de paper...)  — cuanto más completo, más preciso el feedback del examinador."
          rows={7}
          style={{
            width: "100%", padding: "10px 12px", border: `1px solid ${T.border}`,
            borderRadius: "9px", fontSize: "12px", fontFamily: "inherit",
            resize: "vertical", color: T.text, lineHeight: "1.65",
            background: T.bg,
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px" }}>
          <div style={{ fontSize: "11px", color: T.textMuted }}>
            Idioma del reporte:&nbsp;
            {[["auto","Auto"], ["es","Español"], ["en","English"]].map(([v, l]) => (
              <button key={v} onClick={() => setLang(v)} style={{
                padding: "2px 9px", borderRadius: "20px", fontSize: "11px", cursor: "pointer", marginRight: "4px",
                border: `1px solid ${lang === v ? T.navy : T.border}`,
                background: lang === v ? T.navy : "transparent",
                color: lang === v ? "#fff" : T.textMid,
              }}>{l}</button>
            ))}
          </div>
          <div style={{ fontSize: "11px", color: T.textMuted }}>{wc.toLocaleString()} palabras</div>
        </div>
      </div>

      {/* Grade button */}
      <button
        disabled={!canGrade}
        onClick={() => onGrade(subj, comp, text, langNote)}
        style={{
          ...btn(true), width: "100%", justifyContent: "center",
          padding: "13px 20px", fontSize: "14px",
          opacity: canGrade ? 1 : 0.45,
          cursor: canGrade ? "pointer" : "not-allowed",
        }}>
        🎯 {canGrade ? "Evaluar con precisión de examinador IBO" : "Completa los pasos anteriores"}
      </button>
    </div>
  );
}

// ─── LOADING SCREEN ──────────────────────────────────────────────────────────

function LoadingScreen() {
  const [step, setStep] = useState(0);
  const steps = [
    "Leyendo el trabajo completo…",
    "Aplicando rúbrica oficial del IBO…",
    "Comparando con assessed work calibrado…",
    "Redactando commentary del examinador…",
  ];
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % 4), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "72px 20px", gap: "18px" }}>
      <style>{`@keyframes sp{to{transform:rotate(360deg)}}`}</style>
      <div style={{ width: "44px", height: "44px", border: `3px solid ${T.border}`, borderTopColor: T.navy, borderRadius: "50%", animation: "sp 0.85s linear infinite" }} />
      <div style={{ fontSize: "15px", fontWeight: "500", color: T.text }}>El examinador está revisando el trabajo</div>
      <div style={{ fontSize: "13px", color: T.textMuted }}>{steps[step]}</div>
    </div>
  );
}

// ─── CRITERION CARD ──────────────────────────────────────────────────────────

function CriterionCard({ crit, subject }) {
  const grd = getGrade(subject, crit.awarded, crit.max_marks);
  const pct = Math.round((crit.awarded / crit.max_marks) * 100);
  return (
    <div style={{ background: T.white, border: `1px solid ${T.border}`, borderRadius: "12px", padding: "16px 18px", marginBottom: "9px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
        <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: grd.bg, color: grd.c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", flexShrink: 0 }}>
          {crit.id}
        </div>
        <div style={{ flex: 1, fontSize: "13px", fontWeight: "500", color: T.text }}>{crit.name}</div>
        <div style={{ textAlign: "right" }}>
          <span style={{ fontSize: "21px", fontWeight: "700", color: grd.c }}>{crit.awarded}</span>
          <span style={{ fontSize: "12px", color: T.textMuted }}> / {crit.max_marks}</span>
        </div>
      </div>
      {/* Bar */}
      <div style={{ height: "5px", background: T.bg, borderRadius: "3px", border: `1px solid ${T.border}`, overflow: "hidden", marginBottom: "10px" }}>
        <div style={{ height: "100%", width: pct + "%", background: grd.c, borderRadius: "3px", transition: "width 0.8s ease" }} />
      </div>
      {/* Band tag */}
      {crit.band && (
        <div style={{ display: "inline-block", padding: "2px 9px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", background: grd.bg, color: grd.c, marginBottom: "9px" }}>
          Banda {crit.band}
        </div>
      )}
      {/* Descriptor */}
      {crit.descriptor_met && (
        <div style={{ fontSize: "11px", color: T.textMid, fontStyle: "italic", marginBottom: "8px", padding: "5px 9px", background: T.bg, borderRadius: "6px", borderLeft: `3px solid ${grd.c}` }}>
          {crit.descriptor_met}
        </div>
      )}
      {/* Examiner comment */}
      {crit.examiner_comment && (
        <p style={{ fontSize: "12px", color: T.textMid, lineHeight: "1.7", marginBottom: "8px" }}>{crit.examiner_comment}</p>
      )}
      {/* Evidence */}
      {crit.specific_evidence && (
        <div style={{ fontSize: "11px", color: T.textMid, fontStyle: "italic", padding: "6px 10px", background: "#FAFAFA", borderRadius: "6px", border: `1px solid ${T.border}`, marginBottom: "8px" }}>
          🔎 {crit.specific_evidence}
        </div>
      )}
      {/* Mark justification */}
      {crit.mark_justification && (
        <p style={{ fontSize: "11px", color: T.textMuted, lineHeight: "1.5", marginBottom: "8px" }}>
          <strong style={{ color: T.textMid }}>Justificación:</strong> {crit.mark_justification}
        </p>
      )}
      {/* To next band */}
      {crit.to_next_band && (
        <div style={{ fontSize: "11px", color: "#1D4ED8", background: "#DBEAFE", padding: "6px 10px", borderRadius: "7px", display: "flex", alignItems: "flex-start", gap: "5px" }}>
          <span>↑</span>
          <span><strong>Para subir de banda:</strong> {crit.to_next_band}</span>
        </div>
      )}
    </div>
  );
}

// ─── RESULTS SCREEN ──────────────────────────────────────────────────────────

function ResultsScreen({ result, subject, component, onBack, onPrint }) {
  const totalMax = result.criteria.reduce((a, c) => a + c.max_marks, 0);
  const totalAwarded = result.total_awarded ?? result.criteria.reduce((a, c) => a + c.awarded, 0);
  const grd = getGrade(subject, totalAwarded, totalMax);
  const pct = Math.round((totalAwarded / totalMax) * 100);

  return (
    <div style={{ padding: "20px 22px", maxWidth: "660px", margin: "0 auto" }}>
      {/* Action bar */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
        <button onClick={onBack} style={btn(false)}>← Evaluar otro trabajo</button>
        <button onClick={onPrint} style={btn(false)}>🖨️ Imprimir / guardar PDF</button>
      </div>

      {/* Score hero */}
      <div style={{ background: T.navy, borderRadius: "14px", padding: "22px", marginBottom: "14px", display: "flex", alignItems: "center", gap: "20px" }}>
        <div style={{ width: "74px", height: "74px", borderRadius: "50%", flexShrink: 0, border: `3px solid ${grd.c}`, background: grd.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: "30px", fontWeight: "700", color: grd.c, lineHeight: 1 }}>{grd.g}</div>
          <div style={{ fontSize: "9px", color: grd.c, textTransform: "uppercase", letterSpacing: "0.4px", marginTop: "2px" }}>{grd.l}</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "26px", fontWeight: "700", color: "#fff", letterSpacing: "-0.5px" }}>
            {totalAwarded} <span style={{ fontSize: "16px", color: "rgba(255,255,255,0.45)", fontWeight: "400" }}>/ {totalMax}</span>
          </div>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", marginTop: "3px" }}>
            {subject} · {component} · {pct}%
          </div>
          <div style={{ height: "6px", background: "rgba(255,255,255,0.1)", borderRadius: "3px", marginTop: "10px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: pct + "%", background: grd.c, borderRadius: "3px" }} />
          </div>
        </div>
      </div>

      {/* Criteria */}
      <div style={{ fontSize: "11px", fontWeight: "600", color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "9px" }}>Desglose por criterio</div>
      {result.criteria.map((c) => <CriterionCard key={c.id} crit={c} subject={subject} />)}

      {/* Holistic */}
      {result.holistic_comment && (
        <>
          <div style={{ fontSize: "11px", fontWeight: "600", color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", margin: "16px 0 8px" }}>Comentario holístico del examinador</div>
          <div style={{ background: T.white, border: `1px solid ${T.border}`, borderRadius: "12px", padding: "16px 18px", fontSize: "13px", color: T.text, lineHeight: "1.75" }}>
            {result.holistic_comment}
          </div>
        </>
      )}

      {/* Strengths & Weaknesses */}
      {(result.strengths?.length || result.weaknesses?.length) && (
        <>
          <div style={{ fontSize: "11px", fontWeight: "600", color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", margin: "16px 0 9px" }}>Fortalezas y debilidades</div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: "10px", marginBottom: "4px" }}>
            <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: "11px", padding: "14px 16px" }}>
              <div style={{ fontSize: "11px", fontWeight: "600", color: "#15803D", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "9px" }}>✅ Fortalezas</div>
              {result.strengths?.map((s, i) => (
                <div key={i} style={{ fontSize: "12px", color: T.text, padding: "5px 0", borderBottom: i < (result.strengths.length - 1) ? "1px solid #D1FAE5" : "none", lineHeight: "1.55" }}>{s}</div>
              ))}
            </div>
            <div style={{ background: "#FFF1F2", border: "1px solid #FECDD3", borderRadius: "11px", padding: "14px 16px" }}>
              <div style={{ fontSize: "11px", fontWeight: "600", color: "#9F1239", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "9px" }}>⚠️ Debilidades</div>
              {result.weaknesses?.map((w, i) => (
                <div key={i} style={{ fontSize: "12px", color: T.text, padding: "5px 0", borderBottom: i < (result.weaknesses.length - 1) ? "1px solid #FECDD3" : "none", lineHeight: "1.55" }}>{w}</div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Priority improvements */}
      {result.priority_improvements?.length > 0 && (
        <>
          <div style={{ fontSize: "11px", fontWeight: "600", color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", margin: "16px 0 9px" }}>Mejoras prioritarias</div>
          {result.priority_improvements.map((p, i) => (
            <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start", padding: "10px 14px", background: T.white, border: `1px solid ${T.border}`, borderRadius: "10px", marginBottom: "6px" }}>
              <span style={{ fontSize: "11px", fontWeight: "600", padding: "2px 9px", borderRadius: "20px", background: "#DBEAFE", color: "#1E40AF", flexShrink: 0 }}>
                Crit. {p.criterion}
              </span>
              <span style={{ fontSize: "12px", color: T.text, flex: 1, lineHeight: "1.55" }}>{p.action}</span>
              {p.mark_impact && (
                <span style={{ fontSize: "11px", color: "#15803D", fontWeight: "600", flexShrink: 0 }}>▲ {p.mark_impact}</span>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ─── HISTORY SCREEN ──────────────────────────────────────────────────────────

function HistoryScreen({ history, onBack, onView, onClear }) {
  return (
    <div style={{ padding: "20px 22px", maxWidth: "660px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
        <button onClick={onBack} style={btn(false)}>← Volver</button>
        <div style={{ flex: 1, fontSize: "14px", fontWeight: "600", color: T.text }}>Historial de evaluaciones</div>
        {history.length > 0 && (
          <button onClick={onClear} style={{ ...btn(false), color: "#DC2626", borderColor: "#FECACA", fontSize: "12px" }}>
            🗑️ Limpiar todo
          </button>
        )}
      </div>
      {history.length === 0 ? (
        <div style={{ textAlign: "center", padding: "50px 20px", color: T.textMuted, fontSize: "13px" }}>
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>📋</div>
          Aún no hay evaluaciones guardadas
        </div>
      ) : (
        history.map((entry) => {
          const maxM = entry.result.criteria?.reduce((a, c) => a + c.max_marks, 0) ?? "?";
          const grd = getGrade(entry.subject, entry.result.total_awarded, maxM);
          return (
            <div key={entry.id} onClick={() => onView(entry)}
              style={{ padding: "14px 16px", background: T.white, border: `1px solid ${T.border}`, borderRadius: "11px", marginBottom: "8px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "13px", fontWeight: "500", color: T.text }}>{entry.subject} — {entry.component}</div>
                <div style={{ fontSize: "11px", color: T.textMuted, marginTop: "2px" }}>{entry.date}</div>
                {entry.preview && (
                  <div style={{ fontSize: "11px", color: T.textMuted, marginTop: "3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "360px" }}>
                    {entry.preview}
                  </div>
                )}
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: "17px", fontWeight: "700", color: grd.c }}>{entry.result.total_awarded} / {maxM}</div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: grd.c }}>{grd.g}</div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

// ─── PRINT STYLES ────────────────────────────────────────────────────────────

const printCSS = `@media print {
  header, .no-print { display: none !important; }
  body { background: white !important; }
  * { box-shadow: none !important; }
}`;

// ─── MAIN APP ────────────────────────────────────────────────────────────────

export default function IBGrader() {
  const [screen, setScreen] = useState("input");
  const [result, setResult] = useState(null);
  const [subject, setSubject] = useState("");
  const [component, setComponent] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = printCSS;
    document.head.appendChild(el);
    loadHistory().then(setHistory);
  }, []);

  const handleGrade = async (subj, comp, text, langNote) => {
    setSubject(subj);
    setComponent(comp);
    setError(null);
    setLoading(true);
    setScreen("loading");
    try {
      const res = await gradeWork(subj, comp, text, langNote);
      setResult(res);
      const entry = {
        id: Date.now(),
        date: new Date().toLocaleString("es-PE", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }),
        subject: subj,
        component: comp,
        result: res,
        preview: text.slice(0, 130) + (text.length > 130 ? "…" : ""),
      };
      const newH = [entry, ...history].slice(0, 30);
      setHistory(newH);
      await saveHistory(newH);
      setScreen("results");
    } catch (err) {
      setError(err.message || "Error al evaluar. Intenta de nuevo.");
      setScreen("input");
    } finally {
      setLoading(false);
    }
  };

  const handleNew = () => { setScreen("input"); setResult(null); setError(null); };

  return (
    <div style={{ minHeight: "500px", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: T.bg }}>
      <Header onNew={handleNew} onHistory={() => setScreen("history")} histCount={history.length} />
      {screen === "loading" && <LoadingScreen />}
      {screen === "results" && result && (
        <ResultsScreen
          result={result} subject={subject} component={component}
          onBack={handleNew}
          onPrint={() => window.print()}
        />
      )}
      {screen === "history" && (
        <HistoryScreen
          history={history}
          onBack={() => setScreen("input")}
          onView={(entry) => { setResult(entry.result); setSubject(entry.subject); setComponent(entry.component); setScreen("results"); }}
          onClear={async () => { setHistory([]); try { await window.storage.delete("ib_grader_v4"); } catch {} }}
        />
      )}
      {screen === "input" && <InputScreen onGrade={handleGrade} error={error} />}
    </div>
  );
}
