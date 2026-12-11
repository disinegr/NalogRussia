import { parseDelimited } from "./data.js";
const filesInSession = new Map();
let database;
function localFiles(){
  if(!database) database=new Promise((resolve,reject)=>{
    const request=indexedDB.open("vector-files-v1",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("attachments");
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return database;
}
async function fileAccess(id,file){
  try {
    const db=await localFiles();
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction("attachments",file?"readwrite":"readonly");
      const store=tx.objectStore("attachments");
      const request=file?store.put(file,id):store.get(id);
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  } catch {
    return file ? filesInSession.set(id,file) : filesInSession.get(id);
  }
}

async function removeFile(id) {
  filesInSession.delete(id);
  const db = await localFiles();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("attachments", "readwrite");
    tx.objectStore("attachments").delete(id);
    tx.oncomplete = resolve;
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}

export { fileAccess, filesInSession, removeFile };
export async function inspectFile(file, extension) {
  const report={};
  const source=(await file.text()).replace(/^\uFEFF/,"");
      const candidates=(extension==="tsv"?["\t"]:[";","\t",","]).map(delimiter=>parseDelimited(source,delimiter));
      const parsed=candidates.sort((a,b)=>(b[0]?.length||0)-(a[0]?.length||0))[0];
      if(parsed?.length){
        const headers=parsed.shift().slice(0,20);
        const totals=[];
        headers.forEach((header,column)=>{
          const values=parsed.map(row=>row[column]?.trim()).filter(Boolean);
          if(values.length&&values.every(value=>/^[+-]?\d+(?:[,.]\d+)?$/.test(value.replace(/[\s\u00a0]/g,"")))){
            totals.push([header,values.reduce((sum,value)=>sum+Number(value.replace(/\s/g,"").replace(",",".")),0)]);
          }
        });
        report.sample={headers:headers.map(h=>h.slice(0,100)),rows:parsed.slice(0,8).map(r=>r.slice(0,20).map(v=>v.slice(0,130))),totals:totals.map(([h,v])=>[h.slice(0,100),v]),totalRows:parsed.length};
      }

  return report.sample;
}
