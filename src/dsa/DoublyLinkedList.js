
/**
 * TEXTFLOW - Doubly Linked List
 * Stores editing operations in chronological order.
 *
 * Each node contains:
 * - data: Editing operation
 * - prev: Previous node
 * - next: Next node
 */

class Node {
  constructor(data) {
    this.data = data;
    this.prev = null;
    this.next = null;
  }
}

export default class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.current = null;
    this.length = 0;
  }

  // Add a new operation after the current node
  append(data) {
    this.truncateAfterCurrent();

    const newNode = new Node(data);

    if (this.head === null) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      newNode.prev = this.tail;
      this.tail.next = newNode;
      this.tail = newNode;
    }

    this.current = newNode;
    this.length++;

    return newNode;
  }

  // Move to the previous operation
  movePrev() {
    if (this.current === null) {
      return null;
    }

    this.current = this.current.prev;
    return this.current;
  }

  // Move to the next operation
  moveNext() {
    if (this.current === null) {
      if (this.head === null) {
        return null;
      }

      this.current = this.head;
      return this.current;
    }

    if (this.current.next === null) {
      return null;
    }

    this.current = this.current.next;
    return this.current;
  }

  // Remove all operations after the current node
  truncateAfterCurrent() {
    if (this.current === null) {
      this.clear();
      return;
    }

    this.current.next = null;
    this.tail = this.current;

    let count = 0;
    let node = this.head;

    while (node !== null) {
      count++;
      node = node.next;
    }

    this.length = count;
  }

  // Return all operations with current position information
  toArray() {
    const result = [];
    let node = this.head;

    while (node !== null) {
      result.push({
        data: node.data,
        isCurrent: node === this.current
      });

      node = node.next;
    }

    return result;
  }

  // Remove all nodes
  clear() {
    this.head = null;
    this.tail = null;
    this.current = null;
    this.length = 0;
  }

  // Return total number of nodes
  size() {
    return this.length;
  }
}
