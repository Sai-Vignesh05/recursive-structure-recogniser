// Stack ADT used by the PDA engine. The array's last element is the top.
export class Stack {
  constructor(initialSymbol = "⊥") { this.items = [initialSymbol]; }
  push(symbol) { this.items.push(symbol); }
  pop() { return this.items.length > 1 ? this.items.pop() : null; } // protect bottom marker
  peek() { return this.items[this.items.length - 1] ?? null; }
  snapshot() { return [...this.items]; }
  get size() { return this.items.length; }
  get isAtBottom() { return this.items.length === 1 && this.peek() === "⊥"; }
}