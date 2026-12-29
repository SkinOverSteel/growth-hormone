export function stepUrl(url:string, id:string) {
  return url+"?guide="+encodeURIComponent(id);
}

export function activeGuide(search:string,id:string){
  const guides=new URLSearchParams(search).getAll("guide");
  return guides.length===1 && guides[0]===id;
}

export function progress(id:string, urls:string[], storage:Pick<Storage,"getItem"|"setItem"|"removeItem">){
  const key="gh-guide-v1-"+id;
  const done=new Set<string>();
  let available=true;
  try {
    const saved:unknown=JSON.parse(storage.getItem(key)??"[]");
    if(Array.isArray(saved)) for(const url of urls) if(saved.includes(url)) done.add(url);
  } catch { available=false; }

  function save(){
    try {
      if(done.size) storage.setItem(key,JSON.stringify([...done]));
      else storage.removeItem(key);
      available=true;
    } catch { available=false; }
  }
  return {
    get available(){return available;},
    get count(){return done.size;},
    get next(){return urls.find(url=>!done.has(url));},
    has(url:string){return done.has(url);},
    mark(url:string,checked:boolean){
      if(!urls.includes(url)) return;
      if(checked) done.add(url);
      else done.delete(url);
      save();
    },
    reset(){done.clear();save();},
  };
}

// Defer access to sessionStorage itself. Its getter can throw in private contexts.
export function tabProgress(id:string,urls:string[]){
  return progress(id,urls,{
    getItem:key=>sessionStorage.getItem(key),
    setItem:(key,value)=>sessionStorage.setItem(key,value),
    removeItem:key=>sessionStorage.removeItem(key),
  });
}
