
import assert from "node:assert/strict";
import HistoryEngine from "./HistoryEngine.js";

let passed = 0;
let failed = 0;

function test(name, callback) {
  try {
    callback();
    passed++;
    console.log(`✅ PASS: ${name}`);
  } catch (error) {
    failed++;
    console.log(`❌ FAIL: ${name}`);
    console.log(`   ${error.message}`);
  }
}

console.log("\n==============================================");
console.log("TEXTFLOW HISTORY ENGINE TEST SUITE");
console.log("==============================================");

test("Initial document state", () => {
  const engine = new HistoryEngine();
  assert.equal(engine.getText(), "");
  assert.equal(engine.getState().undoCount, 0);
});

test("Insert and undo text", () => {
  const engine = new HistoryEngine();
  engine.edit("Hello");
  assert.equal(engine.undo(), "");
});

test("Redo restores text", () => {
  const engine = new HistoryEngine();
  engine.edit("Hello");
  engine.undo();
  assert.equal(engine.redo(), "Hello");
});

test("Multiple editing operations", () => {
  const engine = new HistoryEngine();
  engine.edit("Hello");
  engine.edit("Hello World");
  engine.edit("Hello World!");
  assert.equal(engine.getText(), "Hello World!");
  assert.equal(engine.getState().undoCount, 3);
});

test("Export preserves current document and history", () => {
  const engine = new HistoryEngine();
  engine.edit("Hello");
  engine.edit("Hello World");
  engine.edit("Hello World!");

  const snapshot = engine.exportHistory();

  assert.equal(snapshot.initialText, "");
  assert.equal(snapshot.operations.length, 3);
  assert.equal(snapshot.undoCount, 3);
});

test("Restore preserves current document and undo history", () => {
  const original = new HistoryEngine();
  original.edit("Hello");
  original.edit("Hello World");
  original.edit("Hello World!");

  const snapshot = original.exportHistory();

  const restored = new HistoryEngine();
  restored.restoreHistory(snapshot);

  assert.equal(restored.getText(), "Hello World!");
  assert.equal(restored.getState().undoCount, 3);
  assert.equal(restored.getState().redoCount, 0);
});

test("Restored history supports Undo", () => {
  const original = new HistoryEngine();
  original.edit("A");
  original.edit("AB");
  original.edit("ABC");

  const restored = new HistoryEngine();
  restored.restoreHistory(original.exportHistory());

  assert.equal(restored.undo(), "AB");
  assert.equal(restored.undo(), "A");
});

test("Restored history supports Redo", () => {
  const original = new HistoryEngine();
  original.edit("A");
  original.edit("AB");
  original.edit("ABC");
  original.undo();

  const restored = new HistoryEngine();
  restored.restoreHistory(original.exportHistory());

  assert.equal(restored.getText(), "AB");
  assert.equal(restored.getState().redoCount, 1);
  assert.equal(restored.redo(), "ABC");
});

test("Export and restore preserve partially undone history", () => {
  const original = new HistoryEngine();
  original.edit("One");
  original.edit("One Two");
  original.edit("One Two Three");
  original.undo();

  const restored = new HistoryEngine();
  restored.restoreHistory(original.exportHistory());

  assert.equal(restored.getText(), "One Two");
  assert.equal(restored.getState().undoCount, 2);
  assert.equal(restored.getState().redoCount, 1);
});

test("New edit after restored Undo clears Redo", () => {
  const original = new HistoryEngine();
  original.edit("A");
  original.edit("AB");
  original.undo();

  const restored = new HistoryEngine();
  restored.restoreHistory(original.exportHistory());

  restored.edit("AX");

  assert.equal(restored.getText(), "AX");
  assert.equal(restored.getState().redoCount, 0);
});

test("Invalid snapshot is rejected", () => {
  const engine = new HistoryEngine();

  assert.throws(() => {
    engine.restoreHistory(null);
  });
});

console.log("\n==============================================");
console.log("FINAL TEST REPORT");
console.log("==============================================");
console.log(`Total Tests : ${passed + failed}`);
console.log(`Passed      : ${passed}`);
console.log(`Failed      : ${failed}`);
console.log("==============================================");

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("\n🎉 ALL TESTS PASSED!");
}
