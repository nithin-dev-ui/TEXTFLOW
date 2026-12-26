
import { useState, useRef, useEffect } from "react";
import {
  Undo2,
  Redo2,
  FileText,
  Settings,
  Clock3,
  Layers3,
  Activity,
  Trash2,
  Download,
  Code2,
  Command,
  Cpu,
  Zap,
  Database,
  Terminal,
  BrainCircuit,
  ShieldCheck,
  Sparkles,
  Plus,
  FolderOpen,
  Save,
  X
} from "lucide-react";

import HistoryEngine from "./dsa/HistoryEngine.js";
import DSAVisualizer from "./DSAVisualizer.jsx";
import "./App.css";

const STORAGE_KEY = "textflow-workspace-v1";

function createDocument(name = "Untitled Document", initialText = "") {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name,
    engine: new HistoryEngine(initialText),
    savedContent: initialText
  };
}

// Restore the complete workspace from browser storage.
function loadWorkspace() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      const firstDocument = createDocument();

      return {
        documents: [firstDocument],
        activeDocumentId: firstDocument.id
      };
    }

    const data = JSON.parse(stored);

    if (!Array.isArray(data.documents) || data.documents.length === 0) {
      throw new Error("Invalid saved workspace.");
    }

    const restoredDocuments = data.documents.map(item => {
      const document = createDocument(item.name || "Untitled Document");

      document.id = item.id || document.id;
      document.savedContent =
        typeof item.savedContent === "string"
          ? item.savedContent
          : "";

      if (item.history) {
        document.engine.restoreHistory(item.history);
      } else {
        document.engine = new HistoryEngine(
          typeof item.content === "string" ? item.content : ""
        );
      }

      return document;
    });

    const activeDocumentExists = restoredDocuments.some(
      doc => doc.id === data.activeDocumentId
    );

    return {
      documents: restoredDocuments,
      activeDocumentId: activeDocumentExists
        ? data.activeDocumentId
        : restoredDocuments[0].id
    };
  } catch (error) {
    console.error("TEXTFLOW workspace recovery failed:", error);

    const firstDocument = createDocument();

    return {
      documents: [firstDocument],
      activeDocumentId: firstDocument.id
    };
  }
}

function App() {
  const initialWorkspaceRef = useRef(null);
  const fileInputRef = useRef(null);

  if (initialWorkspaceRef.current === null) {
    initialWorkspaceRef.current = loadWorkspace();
  }

  const [documents, setDocuments] = useState(
    initialWorkspaceRef.current.documents
  );

  const [activeDocumentId, setActiveDocumentId] = useState(
    initialWorkspaceRef.current.activeDocumentId
  );

  const [activePage, setActivePage] = useState("editor");

  const activeDocument =
    documents.find(doc => doc.id === activeDocumentId) ||
    documents[0];

  const engine = activeDocument.engine;

  const [editorState, setEditorState] = useState(() =>
    engine.getState()
  );

  const content = editorState.text;
  const documentName = activeDocument.name;

  const isDirty = content !== activeDocument.savedContent;

  const words = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const characters = content.length;

  function refreshEditor() {
    setEditorState(engine.getState());
  }

  function updateDocuments() {
    setDocuments(previous =>
      previous.map(doc =>
        doc.id === activeDocumentId
          ? { ...doc }
          : doc
      )
    );
  }

  // AUTOMATIC WORKSPACE PERSISTENCE
  useEffect(() => {
    try {
      const workspaceData = {
        activeDocumentId,
        documents: documents.map(doc => ({
          id: doc.id,
          name: doc.name,
          savedContent: doc.savedContent,
          history: doc.engine.exportHistory()
        }))
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workspaceData)
      );
    } catch (error) {
      console.error("Unable to save TEXTFLOW workspace:", error);
    }
  }, [documents, activeDocumentId]);

  function handleChange(value) {
    engine.edit(value);
    refreshEditor();
    updateDocuments();
  }

  function undo() {
    engine.undo();
    refreshEditor();
    updateDocuments();
  }

  function redo() {
    engine.redo();
    refreshEditor();
    updateDocuments();
  }

  function clearDocument() {
    if (!content) return;

    engine.edit("");
    refreshEditor();
    updateDocuments();
  }

  // CREATE A NEW DOCUMENT
  function createNewDocument() {
    const newDocument = createDocument(
      `Untitled Document ${documents.length + 1}`
    );

    setDocuments(previous => [...previous, newDocument]);
    setActiveDocumentId(newDocument.id);
    setEditorState(newDocument.engine.getState());
    setActivePage("editor");
  }

  // SWITCH DOCUMENT
  function switchDocument(id) {
    const selectedDocument = documents.find(doc => doc.id === id);

    if (!selectedDocument) return;

    setActiveDocumentId(id);
    setEditorState(selectedDocument.engine.getState());
    setActivePage("editor");
  }

  // RENAME DOCUMENT
  function renameDocument(value) {
    setDocuments(previous =>
      previous.map(doc =>
        doc.id === activeDocumentId
          ? { ...doc, name: value }
          : doc
      )
    );
  }

  // SAVE DOCUMENT TO COMPUTER
  function downloadDocument() {
    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const safeName = (
      documentName.trim() || "document"
    )
      .replace(/[<>:"/\\|?*]/g, "_")
      .replace(/\.txt$/i, "");

    link.href = url;
    link.download = `${safeName}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setDocuments(previous =>
      previous.map(doc =>
        doc.id === activeDocumentId
          ? { ...doc, savedContent: content }
          : doc
      )
    );
  }

  // OPEN TEXT FILE
  function openDocument() {
    fileInputRef.current?.click();
  }

  function handleFileOpen(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".txt")) {
      alert("Please select a .txt text file.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const text = String(reader.result ?? "");
      const fileName = file.name.replace(/\.txt$/i, "");

      const openedDocument = createDocument(fileName, text);

      setDocuments(previous => [...previous, openedDocument]);
      setActiveDocumentId(openedDocument.id);
      setEditorState(openedDocument.engine.getState());
      setActivePage("editor");
    };

    reader.onerror = () => {
      alert("Unable to read this file.");
    };

    reader.onloadend = () => {
      event.target.value = "";
    };

    reader.readAsText(file);
  }

  // CLOSE DOCUMENT TAB
  function closeDocument(id) {
    if (documents.length === 1) {
      alert("TEXTFLOW must keep at least one document open.");
      return;
    }

    const documentToClose = documents.find(doc => doc.id === id);

    if (!documentToClose) return;

    const hasUnsavedChanges =
      documentToClose.engine.getText() !==
      documentToClose.savedContent;

    if (hasUnsavedChanges) {
      const confirmed = window.confirm(
        `"${documentToClose.name}" has unsaved changes. Close it anyway?`
      );

      if (!confirmed) return;
    }

    const remainingDocuments = documents.filter(
      doc => doc.id !== id
    );

    if (id === activeDocumentId) {
      const oldIndex = documents.findIndex(doc => doc.id === id);

      const nextDocument =
        remainingDocuments[
          Math.min(oldIndex, remainingDocuments.length - 1)
        ];

      setActiveDocumentId(nextDocument.id);
      setEditorState(nextDocument.engine.getState());
    }

    setDocuments(remainingDocuments);
  }

  // WARN BEFORE BROWSER CLOSE
  useEffect(() => {
    function handleBeforeUnload(event) {
      const hasUnsavedChanges = documents.some(
        doc => doc.engine.getText() !== doc.savedContent
      );

      if (hasUnsavedChanges) {
        event.preventDefault();
        event.returnValue = "";
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [documents]);

  // KEYBOARD SHORTCUTS
  useEffect(() => {
    function handleKeyboardShortcuts(event) {
      if (!event.ctrlKey && !event.metaKey) return;

      const key = event.key.toLowerCase();

      if (key === "z" && event.shiftKey) {
        event.preventDefault();
        redo();
      } else if (key === "z") {
        event.preventDefault();
        undo();
      } else if (key === "y") {
        event.preventDefault();
        redo();
      } else if (key === "s") {
        event.preventDefault();
        downloadDocument();
      } else if (key === "n") {
        event.preventDefault();
        createNewDocument();
      } else if (key === "o") {
        event.preventDefault();
        openDocument();
      }
    }

    window.addEventListener("keydown", handleKeyboardShortcuts);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyboardShortcuts
      );
    };
  }, [editorState, documentName, documents, activeDocumentId]);

  return (
    <div className="app-shell">

      {/* BACKGROUND EFFECTS */}
      <div className="ambient ambient-one"></div>
      <div className="ambient ambient-two"></div>
      <div className="background-grid"></div>

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={25} />
          </div>

          <div>
            <h2>TEXTFLOW</h2>
            <span>INTELLIGENT EDITOR</span>
          </div>
        </div>

        <div className="sidebar-label">MAIN INTERFACE</div>

        <button
          className={`nav-item ${activePage === "editor" ? "active" : ""}`}
          onClick={() => setActivePage("editor")}
        >
          <FileText size={18} />
          Editor Workspace
        </button>

        <button
          className={`nav-item ${activePage === "visualizer" ? "active" : ""}`}
          onClick={() => setActivePage("visualizer")}
        >
          <Activity size={18} />
          DSA Visualizer
        </button>

        <div className="sidebar-label">ACTIVE DOCUMENT</div>

        <div className="document-card">
          <FileText size={18} />

          <div>
            <strong>{documentName}</strong>
            <span>
              {isDirty ? "Unsaved changes" : "Saved session"}
            </span>
          </div>
        </div>

        <div className="sidebar-intelligence">
          <div className="mini-core">
            <div className="mini-core-inner">
              <Cpu size={22} />
            </div>
          </div>

          <strong>AI CORE ONLINE</strong>
          <span>History engine operational</span>

          <div className="core-progress">
            <div></div>
          </div>

          <small>SYSTEM INTEGRITY · 100%</small>
        </div>

        <div className="sidebar-bottom">

          <div className="system-status">
            <span className="status-dot"></span>
            ALL SYSTEMS OPERATIONAL
          </div>

          <div className="profile">
            <div className="avatar">TF</div>

            <div>
              <strong>TEXTFLOW USER</strong>
              <span>Personal Workspace</span>
            </div>

            <Settings size={17} />
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP BAR */}
        <header className="topbar">

          <div className="breadcrumb">
            <span className="breadcrumb-muted">TEXTFLOW</span>
            <span>/</span>
            {activePage === "editor"
              ? "EDITOR INTERFACE"
              : "DATA STRUCTURE MONITOR"}
          </div>

          <div className="topbar-right">

            <span className="connection-status">
              <span className="status-dot"></span>
              SYSTEM CONNECTED
            </span>

            <div className="topbar-divider"></div>

            <div className="topbar-chip">
              <ShieldCheck size={15} />
              LOCAL SESSION
            </div>

          </div>
        </header>

        {/* JARVIS COMMAND CENTRE */}
        <section className="command-center">

          <div className="command-copy">
            <div className="eyebrow">
              <Sparkles size={14} />
              ADVANCED DATA STRUCTURE INTELLIGENCE
            </div>

            <h1>
              TEXTFLOW
              <span> INTELLIGENCE</span>
            </h1>

            <p>
              A futuristic editing environment powered by
              intelligent history management and real-time
              data structure operations.
            </p>

            <div className="command-tags">
              <span><Zap size={13} /> LIVE ENGINE</span>
              <span><Database size={13} /> DSA POWERED</span>
              <span><Activity size={13} /> REAL-TIME</span>
            </div>
          </div>

          <div className="ai-core-area">

            <div className="core-label core-label-top">
              <span className="status-dot"></span>
              NEURAL CORE
            </div>

            <div className="ai-core">

              <div className="core-orbit orbit-one"></div>
              <div className="core-orbit orbit-two"></div>
              <div className="core-orbit orbit-three"></div>

              <div className="core-ring ring-one"></div>
              <div className="core-ring ring-two"></div>

              <div className="core-globe">
                <div className="globe-grid"></div>
                <BrainCircuit size={48} />
              </div>

              <div className="core-pulse"></div>
            </div>

            <div className="core-label core-label-bottom">
              <span>AI PROCESSING</span>
              <strong>ONLINE</strong>
            </div>

          </div>

          <div className="system-readouts">

            <div className="readout">
              <span>ENGINE STATUS</span>
              <strong><span className="status-dot"></span> ACTIVE</strong>
            </div>

            <div className="readout">
              <span>UNDO OPERATIONS</span>
              <strong>{editorState.undoCount.toString().padStart(2, "0")}</strong>
            </div>

            <div className="readout">
              <span>REDO OPERATIONS</span>
              <strong>{editorState.redoCount.toString().padStart(2, "0")}</strong>
            </div>

            <div className="readout">
              <span>HISTORY NODES</span>
              <strong>{editorState.historyCount.toString().padStart(2, "0")}</strong>
            </div>

          </div>

        </section>

        {/* EDITOR WORKSPACE */}
        {activePage === "editor" && (
          <section className="workspace">

            <div className="page-heading">
              <div>
                <div className="eyebrow">
                  <Terminal size={14} />
                  DOCUMENT ENVIRONMENT / 001
                </div>

                <h2>Editor Workspace</h2>

                <p>
                  Intelligent text editing with multi-level
                  Undo and Redo architecture.
                </p>
              </div>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                alignItems: "center"
              }}>
                <button
                  className="export-button"
                  onClick={createNewDocument}
                  title="New Document (Ctrl + N)"
                >
                  <Plus size={17} />
                  New
                </button>

                <button
                  className="export-button"
                  onClick={openDocument}
                  title="Open Document (Ctrl + O)"
                >
                  <FolderOpen size={17} />
                  Open
                </button>

                <button
                  className="export-button"
                  onClick={downloadDocument}
                  title="Save Document (Ctrl + S)"
                >
                  <Save size={17} />
                  Save
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  style={{ display: "none" }}
                  onChange={handleFileOpen}
                />
              </div>
            </div>

            {/* DOCUMENT TABS */}
            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              margin: "18px 0",
              padding: "12px",
              border: "1px solid rgba(0, 220, 255, 0.15)",
              borderRadius: "12px",
              background: "rgba(5, 18, 35, 0.55)"
            }}>
              {documents.map(doc => {
                const selected = doc.id === activeDocumentId;

                const dirty =
                  doc.engine.getText() !== doc.savedContent;

                return (
                  <div
                    key={doc.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      borderRadius: "8px",
                      border: selected
                        ? "1px solid rgba(0, 220, 255, 0.65)"
                        : "1px solid rgba(130, 160, 190, 0.18)",
                      background: selected
                        ? "rgba(0, 180, 220, 0.15)"
                        : "rgba(255,255,255,0.025)"
                    }}
                  >
                    <button
                      onClick={() => switchDocument(doc.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "10px 8px 10px 12px",
                        border: "none",
                        background: "transparent",
                        color: selected ? "#8cecff" : "#a7b8ca",
                        cursor: "pointer",
                        fontSize: "12px",
                        maxWidth: "200px"
                      }}
                    >
                      <FileText size={15} />

                      <span style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}>
                        {doc.name}
                      </span>

                      {dirty && (
                        <span
                          title="Unsaved changes"
                          style={{
                            width: "7px",
                            height: "7px",
                            borderRadius: "50%",
                            background: "#ffb347",
                            flexShrink: 0
                          }}
                        />
                      )}
                    </button>

                    <button
                      onClick={() => closeDocument(doc.id)}
                      title={`Close ${doc.name}`}
                      aria-label={`Close ${doc.name}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "none",
                        background: "transparent",
                        color: "#9aafc3",
                        cursor: "pointer",
                        padding: "7px",
                        marginRight: "3px"
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* METRICS */}
            <div className="metrics">

              <div className="metric-card">
                <div className="metric-icon blue">
                  <FileText />
                </div>
                <div>
                  <span>WORD COUNT</span>
                  <strong>{words}</strong>
                  <small>DOCUMENT ANALYTICS</small>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon purple">
                  <Activity />
                </div>
                <div>
                  <span>CHARACTERS</span>
                  <strong>{characters}</strong>
                  <small>TEXT PROCESSING</small>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon orange">
                  <Undo2 />
                </div>
                <div>
                  <span>UNDO STACK</span>
                  <strong>{editorState.undoCount}</strong>
                  <small>AVAILABLE OPERATIONS</small>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon green">
                  <Redo2 />
                </div>
                <div>
                  <span>REDO STACK</span>
                  <strong>{editorState.redoCount}</strong>
                  <small>AVAILABLE OPERATIONS</small>
                </div>
              </div>

            </div>

            {/* TEXT EDITOR */}
            <div className="editor-card">

              <div className="editor-header">

                <div className="file-title">
                  <FileText size={17} />

                  <input
                    value={documentName}
                    onChange={e => renameDocument(e.target.value)}
                    aria-label="Document name"
                  />

                  {isDirty ? (
                    <span
                      className="live-indicator"
                      style={{ color: "#ffb347" }}
                    >
                      UNSAVED
                    </span>
                  ) : (
                    <span className="live-indicator">SAVED</span>
                  )}
                </div>

                <div className="editor-actions">

                  <button
                    disabled={!editorState.canUndo}
                    onClick={undo}
                    title="Undo (Ctrl + Z)"
                  >
                    <Undo2 size={17} />
                    Undo
                  </button>

                  <button
                    disabled={!editorState.canRedo}
                    onClick={redo}
                    title="Redo (Ctrl + Y)"
                  >
                    <Redo2 size={17} />
                    Redo
                  </button>

                  <button
                    className="clear-button"
                    onClick={clearDocument}
                    title="Clear document"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>
              </div>

              <div className="editor-body">

                <div className="line-number">01</div>

                <textarea
                  value={content}
                  onChange={e => handleChange(e.target.value)}
                  placeholder={
                    "Initialize TEXTFLOW...\n\nStart typing to activate the history engine.\n\nEvery modification is recorded using Stack and Doubly Linked List data structures.\n\nTest Undo and Redo to observe the live architecture."
                  }
                  spellCheck="false"
                  aria-label="Text editor"
                />

              </div>

              <div className="editor-footer">

                <div>
                  <span className="status-dot"></span>
                  EDITOR ENGINE READY
                </div>

                <div>
                  UTF-8 <span>•</span> PLAIN TEXT
                </div>

                <div>{characters} CHARACTERS</div>

              </div>
            </div>

            {/* ARCHITECTURE PANELS */}
            <div className="lower-grid">

              <div className="info-card">

                <div className="section-heading">
                  <div>
                    <Layers3 size={18} />
                    <strong>History Engine</strong>
                  </div>

                  <span className="live-indicator">ACTIVE</span>
                </div>

                <p>
                  Every document modification is managed through
                  a synchronized history architecture.
                </p>

                <div className="engine-stats">
                  <div>
                    <span>Undo Stack</span>
                    <strong>{editorState.undoCount} operations</strong>
                  </div>

                  <div>
                    <span>Redo Stack</span>
                    <strong>{editorState.redoCount} operations</strong>
                  </div>

                  <div>
                    <span>Doubly Linked List</span>
                    <strong>{editorState.historyCount} nodes</strong>
                  </div>
                </div>

              </div>

              <div className="info-card">

                <div className="section-heading">
                  <div>
                    <Cpu size={18} />
                    <strong>DSA Architecture</strong>
                  </div>

                  <Code2 size={18} />
                </div>

                <p>
                  Core data structures powering the TEXTFLOW
                  intelligent editing environment.
                </p>

                <div className="architecture-tags">
                  <span>STACK</span>
                  <span>DOUBLY LINKED LIST</span>
                  <span>HISTORY ENGINE</span>
                </div>

              </div>

            </div>

            <footer className="page-footer">
              <span>
                <Command size={13} />
                TEXTFLOW INTELLIGENCE
              </span>

              <span>DSA PROJECT · REACT.JS</span>

              <span>
                <Clock3 size={13} />
                LIVE SESSION
              </span>
            </footer>

          </section>
        )}

        {/* DSA VISUALIZER */}
        {activePage === "visualizer" && (
          <section className="workspace">

            <DSAVisualizer editorState={editorState} />

            <footer className="page-footer">
              <span>
                <Command size={13} />
                TEXTFLOW INTELLIGENCE
              </span>

              <span>LIVE DATA STRUCTURE MONITOR</span>

              <span>
                <Clock3 size={13} />
                LIVE SESSION
              </span>
            </footer>

          </section>
        )}

      </main>
    </div>
  );
}

export default App;
