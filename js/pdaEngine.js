import { Stack } from "./stack.js";

// Formal deterministic PDA for properly nested (), {}, [].
// Q={q0,qf,qr}; Σ={ (,),{,},[,]} ; Γ={⊥,(,{,[}.
// The stack stores the unmatched opening delimiter. qf is entered only
// after all input is consumed and the stack is back at bottom marker ⊥.
export const PDA = {
  states: { q0: "Scanning", qf: "Accept", qr: "Reject" },
  inputAlphabet: ["(", ")", "{", "}", "[", "]"],
  stackAlphabet: ["⊥", "(", "{", "["],
  initialState: "q0",
  initialStackSymbol: "⊥",
  acceptingState: "qf",
  transitions: {
    "q0|(|⊥": { state: "q0", action: "PUSH", symbol: "(" },
    "q0|(|(": { state: "q0", action: "PUSH", symbol: "(" },
    "q0|(|{": { state: "q0", action: "PUSH", symbol: "(" },
    "q0|(|[": { state: "q0", action: "PUSH", symbol: "(" },
    "q0|{|⊥": { state: "q0", action: "PUSH", symbol: "{" },
    "q0|{|(": { state: "q0", action: "PUSH", symbol: "{" },
    "q0|{|{": { state: "q0", action: "PUSH", symbol: "{" },
    "q0|{|[": { state: "q0", action: "PUSH", symbol: "{" },
    "q0|[|⊥": { state: "q0", action: "PUSH", symbol: "[" },
    "q0|[|(": { state: "q0", action: "PUSH", symbol: "[" },
    "q0|[|{": { state: "q0", action: "PUSH", symbol: "[" },
    "q0|[|[": { state: "q0", action: "PUSH", symbol: "[" }
  }
};
const openToClose = { "(": ")", "{": "}", "[": "]" };
const closers = new Set(Object.values(openToClose));

export function runPDA(input) {
  const stack = new Stack(PDA.initialStackSymbol);
  const trace = [{
    index: 0, state: "q0", read: "ε", action: "NONE", stack: stack.snapshot(),
    transition: "δ(q₀, ε, ⊥) → (q₀, ⊥)", explanation: "Initialize in q₀ with bottom marker ⊥."
  }];
  let state = "q0", pushes = 0, pops = 0, error = null;
  const chars = [...input];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i], top = stack.peek();
    if (!PDA.inputAlphabet.includes(ch)) {
      state = "qr"; error = { index: i, symbol: ch, message: `Symbol "${ch}" is outside the PDA input alphabet.` };
      trace.push(makeStep(i + 1, state, ch, "ERROR", stack, `No transition: ${ch} is not in Σ.`, error.message)); break;
    }
    if (openToClose[ch]) {
      const rule = PDA.transitions[`q0|${ch}|${top}`];
      if (!rule) { state = "qr"; error = {index:i,symbol:ch,message:"No transition defined for this input and stack top."}; break; }
      stack.push(rule.symbol); pushes++;
      trace.push(makeStep(i + 1, state, ch, "PUSH", stack, `Read opening ${ch}; push ${ch} to remember its required matching closer.`, `δ(q₀, ${ch}, ${top}) → (q₀, ${ch}${top})`));
    } else if (closers.has(ch)) {
      if (top === "⊥") {
        state = "qr"; error = {index:i,symbol:ch,message:`Unexpected closing ${ch}: stack contains no unmatched opening delimiter.`};
        trace.push(makeStep(i + 1, state, ch, "ERROR", stack, error.message, "No valid transition")); break;
      }
      if (openToClose[top] !== ch) {
        state = "qr"; error = {index:i,symbol:ch,message:`Mismatched closer ${ch}; stack top ${top} requires ${openToClose[top]}.`};
        trace.push(makeStep(i + 1, state, ch, "ERROR", stack, error.message, `No transition δ(q₀, ${ch}, ${top})`)); break;
      }
      stack.pop(); pops++;
      trace.push(makeStep(i + 1, state, ch, "POP", stack, `Read ${ch}; it matches ${top}, so pop ${top}.`, `δ(q₀, ${ch}, ${top}) → (q₀, ε)`));
    }
  }
  if (!error && stack.isAtBottom) {
    state = "qf";
    trace.push(makeStep(trace.length, state, "ε", "ACCEPT", stack, "Input is exhausted and only ⊥ remains: accepted.", "δ(q₀, ε, ⊥) → (qf, ⊥)"));
  } else if (!error) {
    state = "qr";
    const top = stack.peek();
    error = {index:chars.length,symbol:"ε",message:`Input ended with unmatched opening ${top}. Stack is not at its bottom marker.`};
    trace.push(makeStep(trace.length, state, "ε", "REJECT", stack, error.message, "No accepting transition"));
  }
  return { accepted: state === "qf", state, trace, error, pushes, pops, transitions: Math.max(0, trace.length - 1), input };
}
function makeStep(index,state,read,action,stack,explanation,transition="") {
  return {index,state,read,action,stack:stack.snapshot(),explanation,transition};
}