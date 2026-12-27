export function renderStep(step, input, traceIndex, traceLength) {
  const stateViz = document.querySelector("#stateViz");
  stateViz.innerHTML = `<div class="state-circle ${step.state === "qf" ? "accepted" : ""}">${step.state === "qf" ? "qᶠ" : step.state === "qr" ? "qʳ" : "q₀"}</div><small>${step.state === "qf" ? "Accepting state" : step.state === "qr" ? "Rejecting state" : "Scanning state"}</small>`;
  const tape = document.querySelector("#inputTape");
  tape.innerHTML = "";
  [...input].forEach((ch,i) => {
    const cell = document.createElement("div"); cell.className = "tape-cell";
    if (i === step.index - 1 && step.read !== "ε") cell.classList.add("current");
    else if (i < step.index - 1) cell.classList.add("read");
    cell.textContent = ch; tape.appendChild(cell);
  });
  if (!input.length) tape.innerHTML = '<span style="color:#9aa4b4;font-size:11px">ε (empty input)</span>';
  const stack = document.querySelector("#stackViz"); stack.innerHTML = "";
  [...step.stack].reverse().forEach((symbol,i) => {
    const node = document.createElement("div"); node.className = "stack-item";
    node.classList.add(i === 0 && symbol !== "⊥" ? "top" : symbol === "⊥" ? "bottom" : "");
    node.textContent = symbol; stack.appendChild(node);
  });
  document.querySelector("#stackHint").textContent = step.stack.length === 1 ? "Only bottom marker remains" : `Stack height: ${step.stack.length}`;
  document.querySelector("#inputHint").textContent = `Position ${Math.min(step.index,input.length)} / ${input.length}`;
  document.querySelector("#transitionText").textContent = step.transition || "No transition available";
  document.querySelector("#stepExplanation").textContent = step.explanation;
  document.querySelector("#stepBadge").textContent = `Step ${traceIndex} / ${traceLength - 1}`;
  document.querySelector("#prevBtn").disabled = traceIndex === 0;
  document.querySelector("#nextBtn").disabled = traceIndex >= traceLength - 1;
  document.querySelector("#playBtn").disabled = traceIndex >= traceLength - 1;
  document.querySelectorAll("#traceRows tr").forEach((row,i)=>row.classList.toggle("active-row",i===traceIndex));
}
export function renderTrace(trace) {
  const tbody=document.querySelector("#traceRows"); tbody.innerHTML="";
  trace.forEach(step=>{
    const tr=document.createElement("tr");
    [step.index,step.read,step.state,step.action,step.explanation].forEach(value=>{
      const td=document.createElement("td");td.textContent=value;tr.appendChild(td);
    });tbody.appendChild(tr);
  });
}