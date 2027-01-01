
function ecWorker(){
 const u=URL.createObjectURL(new Blob([document.getElementById('compilerSource').textContent],{type:'text/javascript'}));
 const w=new Worker(u);setTimeout(()=>URL.revokeObjectURL(u),30000);return w;
}
