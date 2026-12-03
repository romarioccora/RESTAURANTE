document.addEventListener('DOMContentLoaded',()=>{
 const form=document.getElementById('formularioLogin');if(!form)return;
 const pass=document.getElementById('contrasena'),toggle=document.getElementById('alternarContrasena'),msg=document.getElementById('mensajeLogin'),btn=form.querySelector('[type=submit]');
 toggle?.addEventListener('click',()=>{pass.type=pass.type==='password'?'text':'password';toggle.textContent=pass.type==='password'?'Ver':'Ocultar'});
 form.addEventListener('submit',async e=>{e.preventDefault();msg.textContent='Validando acceso…';btn.disabled=true;
 try{const r=await realizarPeticion('/usuarios/login',{method:'POST',body:JSON.stringify({correo:document.getElementById('correo').value.trim(),clave:pass.value})});
 if(!r.token||!r.usuario)throw Error('El servidor no devolvió una sesión válida');
 localStorage.setItem('token',r.token);localStorage.setItem('usuario',JSON.stringify(r.usuario));
 const routes={1:'admin.html',2:'mozo.html',3:'cocina.html',4:'admin.html'};
 const dest=routes[Number(r.usuario.rol_id)];if(!dest)throw Error('Rol no habilitado');location.href=dest;
 }catch(err){msg.textContent=err.message;msg.style.color='#c33';btn.disabled=false}
 });
});
