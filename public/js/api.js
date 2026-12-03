const URL_API = `${location.origin}/api`;
function obtenerToken(){return localStorage.getItem('token')}
async function realizarPeticion(ruta,opciones={}){
 const headers={...(opciones.body instanceof FormData?{}:{'Content-Type':'application/json'}),...(obtenerToken()?{Authorization:`Bearer ${obtenerToken()}`}:{}) ,...(opciones.headers||{})};
 const res=await fetch(`${URL_API}${ruta}`,{...opciones,headers});
 const tipo=res.headers.get('content-type')||'';
 const datos=res.status===204?null:(tipo.includes('application/json')?await res.json():await res.text());
 if(!res.ok)throw new Error(datos?.mensaje||datos?.message||datos||`Error HTTP ${res.status}`);
 return datos;
}
function datosDe(r){return Array.isArray(r)?r:(r?.datos??r?.data??[])}
function dinero(n){return `S/ ${Number(n||0).toFixed(2)}`}
function escapar(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function avisar(msg){let el=document.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';document.body.append(el)}el.textContent=msg;el.hidden=false;clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>el.remove(),3200)}
function cerrarSesion(){localStorage.removeItem('token');localStorage.removeItem('usuario');location.href='login.html'}
function usuarioActual(){try{return JSON.parse(localStorage.getItem('usuario')||'{}')}catch{return {}}}
function exigirSesion(roles=[]){if(!obtenerToken()){cerrarSesion();return false}const u=usuarioActual();if(roles.length&&!roles.includes(Number(u.rol_id))){avisar('No tienes permiso para acceder');setTimeout(cerrarSesion,1200);return false}return true}
