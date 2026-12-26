
import {
  Layers3,
  Undo2,
  Redo2,
  GitBranch,
  ArrowLeft,
  ArrowRight,
  Activity,
  Clock3
} from "lucide-react";

import "./DSAVisualizer.css";

function OperationCard({ operation, index, top }) {
  return (
    <div className={`stack-operation ${top ? "stack-top" : ""}`}>
      <div className="operation-index">#{index + 1}</div>
      <div className="operation-details">
        <strong>{operation.type}</strong>
        <span>
          Position: {operation.index}
        </span>
        <span>
          Inserted: {operation.insertedText || "None"}
        </span>
        <span>
          Removed: {operation.removedText || "None"}
        </span>
      </div>
      {top && <span className="top-label">TOP</span>}
    </div>
  );
}

function StackPanel({ title, operations, type }) {
  const isUndo = type === "undo";
  const displayOperations = [...operations].reverse();

  return (
    <div className="visualizer-panel">
      <div className="visualizer-panel-heading">
        <div className={`visualizer-icon ${type}`}>
          {isUndo ? <Undo2 /> : <Redo2 />}
        </div>
        <div>
          <h3>{title}</h3>
          <span>LIFO · LAST IN, FIRST OUT</span>
        </div>
        <strong className="stack-count">
          {operations.length}
        </strong>
      </div>

      <div className="stack-container">
        <div className="stack-top-marker">TOP OF STACK</div>

        {displayOperations.length === 0 ? (
          <div className="empty-structure">
            Stack is empty
          </div>
        ) : (
          displayOperations.map((operation, index) => (
            <OperationCard
              key={`${operation.timestamp}-${index}`}
              operation={operation}
              index={operations.length - 1 - index}
              top={index === 0}
            />
          ))
        )}

        <div className="stack-base">STACK BASE</div>
      </div>
    </div>
  );
}

function HistoryNode({ node, index, total }) {
  const operation = node.data;

  return (
    <div className="history-node-wrapper">
      <div className="history-node">
        <div className="node-labels">
          {index === 0 && <span>HEAD</span>}
          {index === total - 1 && <span>TAIL</span>}
          {node.isCurrent && <span className="current-label">CURRENT</span>}
        </div>

        <div className={`node-box ${node.isCurrent ? "node-current" : ""}`}>
          <strong>{operation.type}</strong>
          <span>Index: {operation.index}</span>
          <span>
            + {operation.insertedText || "Nothing"}
          </span>
          <span>
            - {operation.removedText || "Nothing"}
          </span>
        </div>

        <div className="node-pointer-info">
          <span><ArrowLeft size={13} /> PREV</span>
          <span>NEXT <ArrowRight size={13} /></span>
        </div>
      </div>

      {index < total - 1 && (
        <div className="node-connection">
          <ArrowLeft size={16} />
          <div className="connection-line" />
          <ArrowRight size={16} />
        </div>
      )}
    </div>
  );
}

export default function DSAVisualizer({ editorState }) {
  const {
    undoOperations,
    redoOperations,
    historyNodes,
    historyCount,
    canUndo,
    canRedo
  } = editorState;

  return (
    <section className="dsa-visualizer">

      <div className="visualizer-title">
        <div>
          <div className="eyebrow">
            DATA STRUCTURE INTELLIGENCE / 002
          </div>
          <h1>DSA Visualizer</h1>
          <p>
            Real-time visualization of TEXTFLOW's
            Undo/Redo architecture.
          </p>
        </div>

        <div className="visualizer-status">
          <span className="status-dot" />
          LIVE ENGINE
        </div>
      </div>

      <div className="visualizer-summary">
        <div>
          <Layers3 />
          <span>UNDO OPERATIONS</span>
          <strong>{undoOperations.length}</strong>
        </div>

        <div>
          <Redo2 />
          <span>REDO OPERATIONS</span>
          <strong>{redoOperations.length}</strong>
        </div>

        <div>
          <GitBranch />
          <span>HISTORY NODES</span>
          <strong>{historyCount}</strong>
        </div>

        <div>
          <Activity />
          <span>ENGINE STATUS</span>
          <strong>ACTIVE</strong>
        </div>
      </div>

      <div className="stack-grid">
        <StackPanel
          title="Undo Stack"
          operations={undoOperations}
          type="undo"
        />

        <StackPanel
          title="Redo Stack"
          operations={redoOperations}
          type="redo"
        />
      </div>

      <div className="visualizer-panel linked-list-panel">
        <div className="visualizer-panel-heading">
          <div className="visualizer-icon history">
            <GitBranch />
          </div>

          <div>
            <h3>Doubly Linked List</h3>
            <span>
              BIDIRECTIONAL CHRONOLOGICAL HISTORY
            </span>
          </div>

          <strong className="stack-count">
            {historyCount} NODES
          </strong>
        </div>

        <div className="pointer-legend">
          <span><i className="head-dot" /> HEAD</span>
          <span><i className="tail-dot" /> TAIL</span>
          <span><i className="current-dot" /> CURRENT POINTER</span>
        </div>

        {historyNodes.length === 0 ? (
          <div className="empty-structure history-empty">
            <GitBranch size={30} />
            <strong>No history nodes yet</strong>
            <span>Start typing in the Editor Workspace to create operations.</span>
          </div>
        ) : (
          <div className="linked-list-scroll">
            <div className="linked-list-track">
              {historyNodes.map((node, index) => (
                <HistoryNode
                  key={`${node.data.timestamp}-${index}`}
                  node={node}
                  index={index}
                  total={historyNodes.length}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="visualizer-panel engine-state-panel">
        <div className="visualizer-panel-heading">
          <div className="visualizer-icon history">
            <Clock3 />
          </div>
          <div>
            <h3>Engine State</h3>
            <span>CURRENT OPERATION AVAILABILITY</span>
          </div>
        </div>

        <div className="engine-state-grid">
          <div>
            <span>Undo Available</span>
            <strong className={canUndo ? "available" : "unavailable"}>
              {canUndo ? "YES" : "NO"}
            </strong>
          </div>

          <div>
            <span>Redo Available</span>
            <strong className={canRedo ? "available" : "unavailable"}>
              {canRedo ? "YES" : "NO"}
            </strong>
          </div>
        </div>
      </div>

      <div className="visualizer-note">

      {/* LIVE OPERATION TIMELINE */}
      <div className="visualizer-panel timeline-panel">
        <div className="visualizer-panel-heading">
          <div className="visualizer-icon history">
            <Clock3 />
          </div>

          <div>
            <h3>Live Operation Timeline</h3>
            <span>RECENT EDITING ACTIVITY</span>
          </div>

          <strong className="stack-count">
            {historyCount} EVENTS
          </strong>
        </div>

        {historyNodes.length === 0 ? (
          <div className="empty-structure">
            No editing activity recorded yet.
          </div>
        ) : (
          <div className="timeline-list">
            {[...historyNodes]
              .map((node, index) => ({ ...node, originalIndex: index }))
              .reverse()
              .slice(0, 10)
              .map((node) => {
                const operation = node.data;

                return (
                  <div
                    className={`timeline-item ${
                      node.isCurrent ? "timeline-current" : ""
                    }`}
                    key={`${operation.timestamp}-${node.originalIndex}`}
                  >
                    <div className="timeline-marker">
                      <span />
                    </div>

                    <div className="timeline-content">
                      <div className="timeline-topline">
                        <strong>{operation.type}</strong>

                        <span>
                          {new Date(
                            operation.timestamp
                          ).toLocaleTimeString()}
                        </span>
                      </div>

                      <p>
                        Position {operation.index}
                        {" · "}
                        {operation.insertedText
                          ? `Inserted "${operation.insertedText}"`
                          : "No inserted text"}
                        {operation.removedText
                          ? ` · Removed "${operation.removedText}"`
                          : ""}
                      </p>

                      <span className="timeline-status">
                        {node.isCurrent
                          ? "CURRENT HISTORY POSITION"
                          : "HISTORY OPERATION"}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

        <Activity size={16} />
        <span>
          Visualization is generated from the live HistoryEngine
          state. No sample operations are used.
        </span>
      </div>

    </section>
  );
}
