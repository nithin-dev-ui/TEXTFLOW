
/**
 * TEXTFLOW - Stack Data Structure
 * Used for Undo and Redo operations.
 *
 * Principle: LIFO (Last In, First Out)
 */

export default class Stack {
  constructor() {
    this.items = [];
  }

  // Insert an element at the top
  push(element) {
    this.items.push(element);
  }

  // Remove and return the top element
  pop() {
    if (this.isEmpty()) {
      return null;
    }

    return this.items.pop();
  }

  // View the top element without removing it
  peek() {
    if (this.isEmpty()) {
      return null;
    }

    return this.items[this.items.length - 1];
  }

  // Check whether stack is empty
  isEmpty() {
    return this.items.length === 0;
  }

  // Return total elements
  size() {
    return this.items.length;
  }

  // Remove all elements
  clear() {
    this.items = [];
  }

  // Return elements for visualization
  toArray() {
    return [...this.items];
  }
}
