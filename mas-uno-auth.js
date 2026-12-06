import { firebaseConfig } from "./firebase-config.js";

const el=id=>document.getElementById(id);
const login=el("account-login"),logout=el("account-logout"),status=el("account-status"),profile=el("account-profile");
const message=msg=>{status.textContent=msg};
async function setup(){
  if(!firebaseConfig || !["apiKey","authDomain","projectId","appId"].every(k=>typeof firebaseConfig[k]==="string"&&firebaseConfig[k].trim())){
    message("Acceso en preparación. La biblioteca sigue disponible sin cuenta.");
    return;
  }
  try{
    const {initializeApp}=await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js");
    const {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,setPersistence,browserSessionPersistence}=await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js");
    const auth=getAuth(initializeApp(firebaseConfig));
    await setPersistence(auth,browserSessionPersistence);
    const provider=new GoogleAuthProvider();
    provider.setCustomParameters({prompt:"select_account"});
    let pending=false;
    const update=user=>{
      profile.hidden=!user;login.hidden=!!user;logout.hidden=!user;
      el("account-name").textContent=user?.displayName||"";
      el("account-email").textContent=user?.email||"";
      login.disabled=pending;logout.disabled=pending;
      message(user?"Sesión iniciada.":"Ingresá con tu cuenta de Google.");
    };
    onAuthStateChanged(auth,update,()=>message("No se pudo comprobar la sesión."));
    login.addEventListener("click",async()=>{
      if(pending)return;pending=true;login.disabled=true;
      try{await signInWithPopup(auth,provider);}
      catch(error){message(error.code==="auth/popup-blocked"?"Permití la ventana emergente de Google e intentá nuevamente.":error.code==="auth/unauthorized-domain"?"El dominio todavía no está autorizado en Firebase.":error.code==="auth/popup-closed-by-user"?"Inicio de sesión cancelado.":"No se pudo iniciar sesión. Intentá nuevamente.")}
      finally{pending=false;login.disabled=false;logout.disabled=false;}
    });
    logout.addEventListener("click",async()=>{
      if(pending)return;pending=true;logout.disabled=true;
      try{await signOut(auth);}catch{message("No se pudo cerrar la sesión. Intentá nuevamente.")}
      finally{pending=false;logout.disabled=false;login.disabled=false;}
    });
  }catch{message("El acceso no está disponible. Verificá la conexión o la configuración.")}
}
setup();
