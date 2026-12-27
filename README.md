# Recursive Structure Recognizer

Browser-only web application demonstrating deterministic Pushdown Automaton execution for recursively nested delimiters.

## Run

1. Open this folder in VS Code.
2. Use VS Code's Live Server extension and open `index.html` (recommended), or serve the folder with any static HTTP server.
3. Enter an expression or select a test case. Use Previous / Next / Play to inspect the trace.

## Formal model

We model delimiter matching with a deterministic PDA whose scanning state is `q₀`, accepting state is `qf`, rejecting state is `qr`.

- Input alphabet: `Σ = { (, ), {, }, [, ] }`
- Stack alphabet: `Γ = { ⊥, (, {, [ }`
- Initial state: `q₀`
- Initial stack symbol: `⊥`
- Acceptance: input exhausted and stack contains only `⊥`; software transitions to `qf`.
- Openers push their type. A closer pops only when it matches the stack top. A closer at bottom or mismatched closer enters `qr`. If input ends with unmatched openers, reject.

A precise formalization can express the recognizer as a DPDA with end-of-input acceptance: for each opener `a` and each stack top `X ∈ Γ`, transition `δ(q₀,a,X)=(q₀,aX)`. For each closer matching opener `a`, `δ(q₀, close(a), a)=(q₀,ε)`. Mismatch/underflow transitions are undefined (the implementation reports a rejecting configuration). On exhausted input with top `⊥`, accept. This is a deterministic PDA because each input symbol and stack top determine at most one action. The implementation uses explicit final status states for UI reporting.

## Architecture

- `js/stack.js`: stack ADT and bottom-marker protection.
- `js/pdaEngine.js`: PDA model and execution trace generator.
- `js/visualizer.js`: renders tape, state, stack, transition and trace table.
- `js/app.js`: wires UI, test examples and playback controls.
- `css/style.css`: responsive presentation.
- `index.html`: app structure.

## Test cases

| Input       | Expected |
| ----------- | -------- |
| `((()))`    | Accept   |
| `{{}}`      | Accept   |
| `{[()]}`    | Accept   |
| `()()()`    | Accept   |
| `ε` (empty) | Accept   |
| `(()`       | Reject   |
| `{})`       | Reject   |
| `{[(])}`    | Reject   |
| `())(`      | Reject   |

## Limitations / scope

Only the six delimiter symbols are in the input alphabet. Other characters are rejected. Whitespace is not ignored; if entered, it is treated as an out-of-alphabet symbol. This is intentionally a delimiter-recognition language, not HTML tag validation (Topic 31).
