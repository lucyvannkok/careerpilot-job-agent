import { useMemo, useState, type ChangeEvent } from "react";
import mammoth from "mammoth";
import * as pdfjs from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleUserRound,
  Copy,
  FileText,
  MapPin,
  Search,
  Sparkles,
  Target,
  Upload,
} from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  salary: string;
  posted: string;
  tags: string[];
  summary: string;
  description: string;
};

const jobs: Job[] = [
  {
    id: 1,
    title: "Product Operations Analyst",
    company: "Northstar Health",
    location: "Remote · United States",
    salary: "$72k – $91k",
    posted: "2h ago",
    tags: ["analytics", "operations", "sql", "stakeholder", "reporting"],
    summary: "Improve product workflows, reporting, and cross-functional planning for a growing healthcare platform.",
    description: "Analyze product and operational data using SQL and spreadsheets. Build dashboards, document workflows, and partner with product, engineering, and customer teams. Strong written communication and stakeholder management required.",
  },
  {
    id: 2,
    title: "Business Intelligence Associate",
    company: "Fieldwork Labs",
    location: "Fargo, ND · Hybrid",
    salary: "$68k – $84k",
    posted: "1d ago",
    tags: ["data", "sql", "power bi", "dashboard", "business"],
    summary: "Turn business questions into dashboards and clear recommendations for regional teams.",
    description: "Create Power BI dashboards, query data with SQL, define metrics, and present insights to business leaders. Experience with Excel, data quality, and requirements gathering preferred.",
  },
  {
    id: 3,
    title: "Customer Success Manager",
    company: "Ledger Grove",
    location: "Remote · Central time",
    salary: "$78k – $98k",
    posted: "3d ago",
    tags: ["customer", "saas", "onboarding", "communication", "retention"],
    summary: "Own onboarding and adoption for mid-market customers at a collaborative SaaS company.",
    description: "Manage a portfolio of SaaS customers, lead onboarding, monitor adoption, run quarterly business reviews, and identify renewal risks. Excellent communication, project management, and problem solving required.",
  },
  {
    id: 4,
    title: "Project Coordinator",
    company: "Civic Thread",
    location: "Minneapolis, MN · Hybrid",
    salary: "$60k – $74k",
    posted: "4d ago",
    tags: ["project", "coordination", "documentation", "planning", "stakeholder"],
    summary: "Coordinate timelines, documentation, and partner communication across public-sector projects.",
    description: "Maintain project plans, coordinate meetings, track risks and deliverables, prepare status reports, and communicate with internal and external stakeholders. Strong organization and documentation skills required.",
  },
];

const starterResume = `Jordan Taylor
Business analyst with 4 years of experience improving operations and translating data into decisions.

EXPERIENCE
Operations Analyst — Prairie Systems
• Built weekly performance reports in Excel and Power BI for 6 department leaders.
• Analyzed customer and workflow data with SQL, reducing reporting time by 30%.
• Coordinated requirements and documented processes across operations and product teams.

Project Assistant — Community Works
• Tracked schedules, deliverables, and risks for 12 concurrent projects.
• Prepared stakeholder updates and facilitated weekly planning meetings.

SKILLS
SQL, Excel, Power BI, data analysis, dashboarding, process documentation, project coordination`;

const commonWords = new Set(["and", "the", "with", "for", "from", "that", "this", "using", "your", "our", "are", "you", "will", "have", "into", "strong", "required", "preferred"]);

function words(text: string) {
  return new Set((text.toLowerCase().match(/[a-z][a-z+#.-]{2,}/g) ?? []).filter((word) => !commonWords.has(word)));
}

function scoreJob(job: Job, resume: string) {
  const resumeWords = words(resume);
  const relevant = [...new Set([...job.tags, ...words(job.description)])];
  const matched = relevant.filter((word) => resumeWords.has(word));
  const score = resume.trim() ? Math.min(96, 48 + Math.round((matched.length / Math.max(8, relevant.length)) * 72)) : 62;
  return { score, matched, missing: job.tags.filter((tag) => !resumeWords.has(tag)).slice(0, 3) };
}

function App() {
  const [resume, setResume] = useState(starterResume);
  const [role, setRole] = useState("Business Analyst");
  const [location, setLocation] = useState("Remote or Fargo, ND");
  const [activeJob, setActiveJob] = useState(jobs[0]);
  const [tab, setTab] = useState<"matches" | "documents">("matches");
  const [copied, setCopied] = useState("");
  const [resumeFile, setResumeFile] = useState("");
  const [uploadStatus, setUploadStatus] = useState<"idle" | "reading" | "error">("idle");
  const [uploadMessage, setUploadMessage] = useState("");

  const rankedJobs = useMemo(
    () => jobs.map((job) => ({ ...job, fit: scoreJob(job, resume) })).sort((a, b) => b.fit.score - a.fit.score),
    [resume],
  );
  const activeFit = scoreJob(activeJob, resume);

  const tailoredResume = useMemo(() => {
    const lines = resume.split("\n").filter(Boolean);
    const name = lines[0] || "Your Name";
    return `${name}\n${activeJob.title.toUpperCase()}\n\nPROFESSIONAL SUMMARY\nResults-oriented professional with experience in ${activeFit.matched.slice(0, 4).join(", ") || "cross-functional operations"}. Skilled at turning business needs into clear, measurable outcomes and communicating effectively with stakeholders.\n\nSELECTED EXPERIENCE\n${lines.filter((line) => line.startsWith("•")).slice(0, 5).join("\n")}\n\nCORE SKILLS\n${[...new Set([...activeFit.matched.slice(0, 7), ...activeJob.tags.filter((tag) => resume.toLowerCase().includes(tag))])].join(" • ")}`;
  }, [activeJob, activeFit.matched, resume]);

  const coverLetter = useMemo(() => {
    const name = resume.split("\n")[0] || "Your Name";
    const evidence = resume.split("\n").find((line) => line.startsWith("•"))?.replace("• ", "") || "I have built a track record of improving processes and supporting cross-functional teams.";
    return `Dear ${activeJob.company} hiring team,\n\nI am excited to apply for the ${activeJob.title} role. My background in ${activeFit.matched.slice(0, 3).join(", ") || "operations and collaborative problem-solving"} aligns well with your need for someone who can ${activeJob.summary.charAt(0).toLowerCase() + activeJob.summary.slice(1)}\n\nIn my recent work, ${evidence.charAt(0).toLowerCase() + evidence.slice(1)} This experience strengthened my ability to understand business needs, communicate clearly, and deliver useful results—skills I would bring to ${activeJob.company}.\n\nI am especially drawn to this opportunity because it combines meaningful ownership with cross-functional collaboration. I would welcome the chance to discuss how my experience could support your team.\n\nSincerely,\n${name}`;
  }, [activeJob, activeFit.matched, resume]);

  function copy(text: string, kind: string) {
    navigator.clipboard.writeText(text);
    setCopied(kind);
    window.setTimeout(() => setCopied(""), 1600);
  }

  async function uploadResume(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadStatus("reading");
    setUploadMessage(`Reading ${file.name}…`);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase();
      let extracted = "";

      if (extension === "docx") {
        const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
        extracted = result.value;
      } else if (extension === "pdf") {
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        const pages: string[] = [];
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber);
          const content = await page.getTextContent();
          pages.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
        }
        extracted = pages.join("\n\n");
      } else {
        extracted = await file.text();
      }

      const cleaned = extracted.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim();
      if (cleaned.length < 30) throw new Error("We could not find enough readable text in this file.");
      setResume(cleaned);
      setResumeFile(file.name);
      setUploadStatus("idle");
      setUploadMessage(`${file.name} uploaded successfully`);
    } catch (error) {
      setUploadStatus("error");
      setUploadMessage(error instanceof Error ? error.message : "This resume could not be read. Try a PDF, DOCX, or TXT file.");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span><Sparkles size={18} /></span>CareerPilot</div>
        <nav>
          <button className={tab === "matches" ? "active" : ""} onClick={() => setTab("matches")}><Target size={19} />Job matches</button>
          <button className={tab === "documents" ? "active" : ""} onClick={() => setTab("documents")}><FileText size={19} />Application kit</button>
        </nav>
        <div className="side-note">
          <CircleUserRound size={30} />
          <div><strong>Profile ready</strong><small>Resume added · Preferences set</small></div>
        </div>
        <p className="truth-note"><Check size={15} />Only uses experience found in your master resume.</p>
      </aside>

      <main className="content">
        <header className="topbar">
          <div><p className="eyebrow">YOUR JOB SEARCH AGENT</p><h1>{tab === "matches" ? "Find work that fits you." : "Your tailored application kit."}</h1></div>
          <button className="profile-button"><CircleUserRound size={20} />JT</button>
        </header>

        {tab === "matches" ? (
          <>
            <section className="search-card">
              <div><label>Target role</label><span><BriefcaseBusiness size={18} /><input value={role} onChange={(e) => setRole(e.target.value)} /></span></div>
              <div><label>Location</label><span><MapPin size={18} /><input value={location} onChange={(e) => setLocation(e.target.value)} /></span></div>
              <button><Search size={19} />Find matches</button>
            </section>

            <section className="workspace">
              <div className="resume-panel">
                <div className="section-title"><div><p>STEP 1</p><h2>Your master resume</h2></div><span className="saved"><Check size={14} />Saved</span></div>
                <p className="helper">Upload your resume or paste its text below. It stays in your browser.</p>
                <label className={`upload-box ${uploadStatus}`}>
                  <input type="file" accept=".pdf,.docx,.txt,.md" onChange={uploadResume} />
                  <span className="upload-icon"><Upload size={18} /></span>
                  <span><strong>{uploadStatus === "reading" ? "Reading your resume…" : "Upload a resume"}</strong><small>PDF, Word (.docx), or text file</small></span>
                  <b>Choose file</b>
                </label>
                {uploadMessage && <p className={`upload-message ${uploadStatus}`}>{uploadStatus === "error" ? "⚠ " : "✓ "}{uploadMessage}</p>}
                {resumeFile && <p className="current-file">Using: <strong>{resumeFile}</strong></p>}
                <textarea value={resume} onChange={(e) => setResume(e.target.value)} aria-label="Master resume" />
              </div>

              <div className="matches-panel">
                <div className="section-title"><div><p>STEP 2</p><h2>Best matches</h2></div><span>{rankedJobs.length} roles</span></div>
                <p className="helper">Ranked by evidence in your resume.</p>
                <div className="job-list">
                  {rankedJobs.map((job) => (
                    <button className={`job-card ${activeJob.id === job.id ? "selected" : ""}`} key={job.id} onClick={() => setActiveJob(job)}>
                      <div className="logo">{job.company.charAt(0)}</div>
                      <div className="job-copy"><strong>{job.title}</strong><span>{job.company} · {job.location}</span><small>{job.salary} · {job.posted}</small></div>
                      <div className="fit"><b>{job.fit.score}%</b><small>fit</small></div>
                      <ChevronRight size={18} />
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="detail-card">
              <div><p className="eyebrow">TOP RECOMMENDATION</p><h2>{activeJob.title}</h2><p>{activeJob.company} · {activeJob.location} · {activeJob.salary}</p></div>
              <div className="match-reasons"><span>Why you match</span>{activeFit.matched.slice(0, 4).map((item) => <b key={item}><Check size={13} />{item}</b>)}</div>
              <button onClick={() => setTab("documents")}>Tailor application <ArrowRight size={18} /></button>
            </section>
          </>
        ) : (
          <section className="kit-layout">
            <div className="role-summary">
              <button className="back" onClick={() => setTab("matches")}>← Back to matches</button>
              <p className="eyebrow">APPLICATION FOR</p><h2>{activeJob.title}</h2><p>{activeJob.company}<br />{activeJob.location}</p>
              <div className="score-ring"><strong>{activeFit.score}%</strong><span>resume match</span></div>
              <h3>Matched strengths</h3><div className="chips">{activeFit.matched.slice(0, 6).map((item) => <span key={item}>{item}</span>)}</div>
              {activeFit.missing.length > 0 && <><h3>Review before applying</h3><p className="caution">The role mentions {activeFit.missing.join(", ")}. Add these only if you genuinely have that experience.</p></>}
            </div>
            <div className="documents">
              <article className="document-card">
                <div className="document-head"><div><FileText size={20} /><span><strong>Tailored resume</strong><small>Optimized for this role</small></span></div><button onClick={() => copy(tailoredResume, "resume")}><Copy size={16} />{copied === "resume" ? "Copied" : "Copy"}</button></div>
                <pre>{tailoredResume}</pre>
              </article>
              <article className="document-card">
                <div className="document-head"><div><Sparkles size={20} /><span><strong>Cover letter</strong><small>Personalized first draft</small></span></div><button onClick={() => copy(coverLetter, "letter")}><Copy size={16} />{copied === "letter" ? "Copied" : "Copy"}</button></div>
                <pre>{coverLetter}</pre>
              </article>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
