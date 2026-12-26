
import Stack from "./Stack.js";
import DoublyLinkedList from "./DoublyLinkedList.js";

/**
 * TEXTFLOW - History Engine
 *
 * Coordinates:
 * 1. Undo Stack
 * 2. Redo Stack
 * 3. Doubly Linked List
 *
 * Supports exporting and restoring complete editing history.
 */

export default class HistoryEngine {
  constructor(initialText = "") {
    this.currentText = initialText;

    this.undoStack = new Stack();
    this.redoStack = new Stack();

    this.history = new DoublyLinkedList();
  }

  calculateOperation(oldText, newText) {
    let start = 0;

    while (
      start < oldText.length &&
      start < newText.length &&
      oldText[start] === newText[start]
    ) {
      start++;
    }

    let oldEnd = oldText.length;
    let newEnd = newText.length;

    while (
      oldEnd > start &&
      newEnd > start &&
      oldText[oldEnd - 1] === newText[newEnd - 1]
    ) {
      oldEnd--;
      newEnd--;
    }

    const removedText = oldText.slice(start, oldEnd);
    const insertedText = newText.slice(start, newEnd);

    if (!removedText && !insertedText) {
      return null;
    }

    return {
      type: removedText && insertedText
        ? "REPLACE"
        : removedText
          ? "DELETE"
          : "INSERT",

      index: start,
      removedText,
      insertedText,
      timestamp: Date.now()
    };
  }

  edit(newText) {
    const operation = this.calculateOperation(
      this.currentText,
      newText
    );

    if (!operation) {
      return this.currentText;
    }

    this.undoStack.push(operation);
    this.redoStack.clear();
    this.history.append(operation);

    this.currentText = newText;

    return this.currentText;
  }

  undo() {
    if (this.undoStack.isEmpty()) {
      return this.currentText;
    }

    const operation = this.undoStack.pop();
    const index = operation.index;

    this.currentText =
      this.currentText.slice(0, index) +
      operation.removedText +
      this.currentText.slice(
        index + operation.insertedText.length
      );

    this.redoStack.push(operation);
    this.history.movePrev();

    return this.currentText;
  }

  redo() {
    if (this.redoStack.isEmpty()) {
      return this.currentText;
    }

    const operation = this.redoStack.pop();
    const index = operation.index;

    this.currentText =
      this.currentText.slice(0, index) +
      operation.insertedText +
      this.currentText.slice(
        index + operation.removedText.length
      );

    this.undoStack.push(operation);
    this.history.moveNext();

    return this.currentText;
  }

  getText() {
    return this.currentText;
  }

  getState() {
    return {
      text: this.currentText,
      undoCount: this.undoStack.size(),
      redoCount: this.redoStack.size(),
      undoOperations: this.undoStack.toArray(),
      redoOperations: this.redoStack.toArray(),
      historyCount: this.history.size(),
      historyNodes: this.history.toArray(),
      canUndo: !this.undoStack.isEmpty(),
      canRedo: !this.redoStack.isEmpty()
    };
  }

  // Export enough information to reconstruct the complete history.
  exportHistory() {
    const undoOperations = this.undoStack.toArray();
    const historyNodes = this.history.toArray();

    // Reverse the applied operations to recover the original text.
    let initialText = this.currentText;

    for (let i = undoOperations.length - 1; i >= 0; i--) {
      const operation = undoOperations[i];

      initialText =
        initialText.slice(0, operation.index) +
        operation.removedText +
        initialText.slice(
          operation.index + operation.insertedText.length
        );
    }

    return {
      initialText,
      operations: historyNodes.map(node => node.data),
      undoCount: undoOperations.length
    };
  }

  // Restore a previously exported history.
  restoreHistory(snapshot) {
    if (
      !snapshot ||
      typeof snapshot.initialText !== "string" ||
      !Array.isArray(snapshot.operations) ||
      !Number.isInteger(snapshot.undoCount)
    ) {
      throw new Error("Invalid history snapshot.");
    }

    if (
      snapshot.undoCount < 0 ||
      snapshot.undoCount > snapshot.operations.length
    ) {
      throw new Error("Invalid history position.");
    }

    this.clear();
    this.currentText = snapshot.initialText;

    // Replay every operation to reconstruct the full history.
    for (const operation of snapshot.operations) {
      if (
        !operation ||
        !Number.isInteger(operation.index) ||
        typeof operation.removedText !== "string" ||
        typeof operation.insertedText !== "string"
      ) {
        throw new Error("Invalid history operation.");
      }

      const index = operation.index;

      const nextText =
        this.currentText.slice(0, index) +
        operation.insertedText +
        this.currentText.slice(
          index + operation.removedText.length
        );

      this.edit(nextText);
    }

    // Return to the exact undo/redo position.
    const operationsToUndo =
      snapshot.operations.length - snapshot.undoCount;

    for (let i = 0; i < operationsToUndo; i++) {
      this.undo();
    }

    return this.currentText;
  }

  clear() {
    this.currentText = "";
    this.undoStack.clear();
    this.redoStack.clear();
    this.history.clear();
  }
}
