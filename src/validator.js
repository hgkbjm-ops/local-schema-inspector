const TYPES = new Set(["LocalBusiness","AnimalShelter","AutomotiveBusiness","ChildCare","Dentist","DryCleaningOrLaundry","EmergencyService","EmploymentAgency","EntertainmentBusiness","FinancialService","FoodEstablishment","GovernmentOffice","HealthAndBeautyBusiness","HomeAndConstructionBusiness","LegalService","LodgingBusiness","MedicalBusiness","MedicalClinic","ProfessionalService","RealEstateAgent","Store","Restaurant","DaySpa","Physician","Plumber","Electrician","BeautySalon","HairSalon","NailSalon","CafeOrCoffeeShop","Bakery","Florist","HardwareStore","PetStore"]);
const SUGGESTIONS = {telephone:"Add a public business phone number when available.",url:"Add the canonical website URL for this location.",image:"Add representative, publicly accessible business images.",geo:"Add accurate latitude and longitude.",openingHoursSpecification:"Add accurate published opening hours.",sameAs:"Link authoritative profiles for this same business.",description:"Add a concise factual description matching the page.",priceRange:"Add an accurate price range when useful."};
const object = v => v !== null && typeof v === "object" && !Array.isArray(v);
const types = v => Array.isArray(v) ? v.filter(x => typeof x === "string") : typeof v === "string" ? [v] : [];
const local = t => t.split(/[\/#]/).filter(Boolean).at(-1);
function blocks(input) { return [...input.matchAll(/<script\b(?=[^>]*\btype\s*=\s*["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script\s*>/gi)].map(m=>m[1].trim()).filter(Boolean); }
function collect(value,out=[],seen=new Set(),context=null) {
 if(Array.isArray(value)){value.forEach(v=>collect(v,out,seen,context));return out;}
 if(!object(value)||seen.has(value)) return out; seen.add(value);
 const ctx=value["@context"]??context;
 if(types(value["@type"]).some(t=>TYPES.has(local(t)))) out.push({node:value,context:ctx});
 if("@graph" in value) collect(value["@graph"],out,seen,ctx);
 return out;
}
function issue(a,severity,code,title,message,property){a.push({severity,code,title,message,property});}
function inspectNode(node,index,context) {
 const issues=[], name=typeof node.name==="string"?node.name.trim():"", ts=types(node["@type"]);
 if(!name) issue(issues,"error","missing-name","Missing business name","Google documents name as a required LocalBusiness property.","name");
 const address=node.address;
 if(!object(address)) issue(issues,"error","missing-address","Missing or invalid address","Provide a structured PostalAddress object. Google documents address as required.","address");
 else {
  if(!types(address["@type"]).map(local).includes("PostalAddress")) issue(issues,"warning","address-type","Review address type","Use @type PostalAddress where applicable.","address.@type");
  const missing=["streetAddress","addressLocality","addressRegion","postalCode","addressCountry"].filter(k=>typeof address[k]!=="string"||!address[k].trim());
  if(missing.length) issue(issues,"warning","incomplete-address","Postal address may be incomplete","Review applicable address components: "+missing.join(", ")+".","address");
 }
 if(!context) issue(issues,"warning","missing-context","Missing @context","Declare the Schema.org JSON-LD context.","@context");
 if(ts.length===1&&local(ts[0])==="LocalBusiness") issue(issues,"recommendation","generic-type","Consider a specific business type","Use the most specific accurate LocalBusiness subtype.","@type");
 for(const [field,message] of Object.entries(SUGGESTIONS)) if(node[field]===undefined||node[field]===null||node[field]==="") issue(issues,"recommendation","consider-"+field,"Consider adding "+field,message,field);
 return {index,name:name||"LocalBusiness entity "+(index+1),types:ts,address:object(address)?address:null,issues};
}
export function inspectStructuredData(input) {
 if(typeof input!=="string"||!input.trim()) return {ok:false,parseErrors:[{source:"Input",message:"Paste JSON-LD or HTML containing a JSON-LD script block."}],businesses:[],summary:{errors:1,warnings:0,recommendations:0}};
 const found=blocks(input), candidates=found.length?found:[input.trim()], docs=[],parseErrors=[];
 candidates.forEach((s,i)=>{try{docs.push(JSON.parse(s));}catch(e){parseErrors.push({source:found.length?"JSON-LD block "+(i+1):"Input",message:e.message});}});
 const nodes=docs.flatMap(d=>collect(d)), businesses=nodes.map(({node,context},i)=>inspectNode(node,i,context));
 const summary={errors:parseErrors.length,warnings:0,recommendations:0};
 for(const b of businesses) for(const x of b.issues) summary[x.severity==="error"?"errors":x.severity==="warning"?"warnings":"recommendations"]++;
 if(docs.length&&!nodes.length&&!parseErrors.length) summary.warnings++;
 return {ok:!parseErrors.length&&businesses.length>0,blockCount:found.length,parseErrors,businesses,noBusinessFound:!parseErrors.length&&!businesses.length,summary};
}