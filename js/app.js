import { runPDA } from "./pdaEngine.js";
import { renderStep, renderTrace } from "./visualizer.js";

const $ = selector => document.querySelector(selector);
const examples = [
  ["((()))","Valid · nested parentheses"],["{{}}","Valid · braces"],["{[()]}","Valid · mixed nesting"],
  ["()()()","Valid · independent groups"],["(()","Invalid · missing closer"],["{})","Invalid · wrong order"],
  ["{[(])}","Invalid · mismatched types"],["())(","Invalid · extra closer"],["","Valid · empty string"]
];
let result=null, cursor=0, timer=null;
examples.forEach(([value,label])=>{
  const button=document.createElement("button");button.className="test-btn";
  button.innerHTML=`<span>${value || "ε"}</span><small>${label}</small>`;
  button.addEventListener("click",()=>{$("#expression").value=value;execute();});
  $("#tests").appendChild(button);
});
$("#runBtn").addEventListener("click",execute);
$("#clearBtn").addEventListener("click",()=>{$("#expression").value="";execute();});
$("#resetBtn").addEventListener("click",()=>{if(result){cursor=0;draw();}});
$("#prevBtn").addEventListener("click",()=>{stop();cursor=Math.max(0,cursor-1);draw();});
$("#nextBtn").addEventListener("click",()=>{stop();cursor=Math.min(result.trace.length-1,cursor+1);draw();});
$("#playBtn").addEventListener("click",()=>{
  if(timer){stop();return;}
  $("#playBtn").textContent="Ⅱ Pause";
  timer=setInterval(()=>{if(cursor>=result.trace.length-1){stop();return;}cursor++;draw();},850);
});
function stop(){if(timer){clearInterval(timer);timer=null;}$("#playBtn").textContent="▶ Play";}
function execute(){
  stop();result=runPDA($("#expression").value);cursor=0;renderTrace(result.trace);draw();
  const box=$("#result");box.className=`result ${result.accepted?"accept":"reject"}`;
  box.innerHTML=`<strong>${result.accepted?"✓ ACCEPTED":"✕ REJECTED"}</strong><span>${result.accepted?"The expression belongs to the language of properly nested delimiters.":result.error?.message || "The PDA reached a rejecting configuration."}</span>`;
  $("#transitionCount").textContent=result.transitions;$("#pushCount").textContent=result.pushes;$("#popCount").textContent=result.pops;
}
function draw(){renderStep(result.trace[cursor],result.input,cursor,result.trace.length);}
execute();