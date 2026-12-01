import {inspectStructuredData} from "./validator.js";
const $=s=>document.querySelector(s), input=$("#input"), result=$("#result"), empty=$("#empty"), summary=$("#summary"), details=$("#details"), toast=$("#toast");
let latest=null;
const sample={"@context":"https://schema.org","@type":"Dentist","name":"Example Dental Clinic","url":"https://example.com/","telephone":"+1-555-0100","address":{"@type":"PostalAddress","streetAddress":"10 Main Street","addressLocality":"Raleigh","addressRegion":"NC","postalCode":"27601","addressCountry":"US"}};
function notify(s){toast.textContent=s;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2200);}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function render(report){
 latest=report;empty.hidden=true;result.hidden=false;$("#copy").disabled=false;summary.replaceChildren();details.replaceChildren();
 for(const [n,label] of [[report.summary.errors,"Errors"],[report.summary.warnings,"Warnings"],[report.summary.recommendations,"Suggestions"]]){const c=el("div","metric");c.append(el("b","",String(n)),el("small","",label));summary.append(c);}
 for(const e of report.parseErrors){const a=el("article","issue error");a.append(el("b","",e.source),el("p","",e.message));details.append(a);}
 if(report.noBusinessFound) details.append(el("p","issue",report.notice||"No supported LocalBusiness entity found. The supplied data may contain valid Schema.org markup for a different entity type."));
 for(const b of report.businesses){const section=el("section","business");section.append(el("h3","",b.name),el("small","type",b.types.join(", ")));
 if(b.address){const addr=["streetAddress","addressLocality","addressRegion","postalCode","addressCountry"].map(k=>b.address[k]).filter(Boolean).join(", ");section.append(el("p","muted",addr));}
 for(const i of b.issues){const a=el("article","issue "+i.severity);a.append(el("small","type",i.severity.toUpperCase()+" · "+(i.property||"")),el("h4","",i.title),el("p","",i.message));section.append(a);}
 details.append(section);}
 details.append(el("p","fine","A clean report does not guarantee rich-result eligibility, indexing, rankings, or display. Verify with Google's testing tools."));
}
$("#inspect").addEventListener("click",()=>render(inspectStructuredData(input.value)));
$("#sample").addEventListener("click",()=>{input.value=JSON.stringify(sample,null,2);$("#hint").textContent="Sample loaded.";render(inspectStructuredData(input.value));});
$("#clear").addEventListener("click",()=>{input.value="";latest=null;result.hidden=true;empty.hidden=false;$("#copy").disabled=true;$("#hint").textContent="No data entered yet.";});
input.addEventListener("input",()=>$("#hint").textContent=input.value.length?input.value.length.toLocaleString()+" characters entered.":"No data entered yet.");
function reportText(){return JSON.stringify(latest,null,2);}
$("#copy").addEventListener("click",async()=>{if(!latest)return;try{await navigator.clipboard.writeText(reportText());notify("Report copied.");}catch{notify("Clipboard unavailable in this browser.");}});
$("#download").addEventListener("click",()=>{if(!latest)return;const url=URL.createObjectURL(new Blob([reportText()],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="localschema-inspection-report.json";document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);});
