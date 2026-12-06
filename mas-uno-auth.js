import { firebaseConfig } from "./firebase-config.js";

const el=id=>document.getElementById(id);
const login=el("account-login"),logout=el("account-logout"),status=el("account-status"),profile=el("account-profile");
const accountLink=el("home-account-link");
const message=msg=>{if(status)status.textContent=msg};
function report(error, fallback){
  const code=typeof error?.code==="string" && /^auth\/[a-z0-9-]+$/.test(error.code)?error.code:"";
  const explanations={
    "auth/popup-blocked":"Abrí la página directamente en Chrome o permití la ventana emergente solo para este sitio.",
    "auth/unauthorized-domain":"El dominio de esta página no está autorizado en Firebase.",
    "auth/popup-closed-by-user":"Inicio de sesión cancelado. Podés volver a intentarlo.",
    "auth/operation-not-allowed":"El proveedor Google no está habilitado correctamente en Firebase.",
    "auth/network-request-failed":"No se pudo conectar con Google o Firebase. Probá desde el navegador normal.",
    "auth/web-storage-unsupported":"Este navegador no permite el almacenamiento necesario para iniciar sesión. Abrí el sitio en un navegador normal.",
    "auth/operation-not-supported-in-this-environment":"Este navegador no admite este tipo de acceso. Abrí el sitio en Chrome.",
    "auth/invalid-api-key":"La configuración de la aplicación Firebase requiere revisión.",
    "auth/app-not-authorized":"La configuración o restricciones de la clave web requieren revisión.",
    "auth/internal-error":"Firebase devolvió un error interno. Revisaremos la configuración del proveedor y del navegador.",
    "auth/account-exists-with-different-credential":"Ya existe una cuenta con otro método de acceso.",
    "auth/user-disabled":"Esta cuenta está deshabilitada.",
    "auth/too-many-requests":"Demasiados intentos. Volvé a probar más tarde."
  };
  message((explanations[code]||fallback)+(code?" ("+code+")":""));
}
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
    // La portada comprueba la sesión real de Firebase; no usa indicadores locales ficticios.
    if(!login){
      if(accountLink)onAuthStateChanged(auth,user=>{
        accountLink.textContent=user?"Mi cuenta · Sesión iniciada":"Iniciar sesión ↗";
        accountLink.setAttribute("aria-label",user?"Mi cuenta, sesión iniciada":"Iniciar sesión con Google");
      },()=>{accountLink.textContent="Mi cuenta ↗"});
      return;
    }
    const provider=new GoogleAuthProvider();
    provider.setCustomParameters({prompt:"select_account"});
    let pending=false, completing=false, signingIn=false;
    const update=user=>{
      if(completing || signingIn)return;
      profile.hidden=!user;login.hidden=!!user;logout.hidden=!user;
      el("account-name").textContent=user?.displayName||"";
      el("account-email").textContent=user?.email||"";
      login.disabled=pending;logout.disabled=pending;
      el("account-title").textContent=user?"Mi cuenta.":"Tu espacio.";
      el("account-intro").textContent=user?"Tu sesión está activa.":"Ingresá a tu cuenta de Más Uno.";
      el("account-back-link").textContent=user?"Volver al inicio ↗":"Continuar sin iniciar sesión ↗";
      message(user?"Sesión iniciada.":"Ingresá con tu cuenta de Google.");
    };
    onAuthStateChanged(auth,update,error=>report(error,"No se pudo comprobar la sesión."));
    login.addEventListener("click",async()=>{
      if(pending||completing)return;
      pending=true;signingIn=true;login.disabled=true;
      message("Conectando con Google…");
      try{
        const result=await signInWithPopup(auth,provider);
        if(!result.user)throw Error("No se recibió una sesión válida");
        completing=true;
        el("account-form").hidden=true;
        el("account-success").hidden=false;
        el("account-success").focus();
        el("account-back").hidden=true;
        window.setTimeout(()=>window.location.replace(new URL("index.html",window.location.href).href),1200);
      }catch(error){
        report(error,"No se pudo iniciar sesión. Compartí el código de error mostrado, sin datos personales.");
      }finally{
        signingIn=false;pending=false;
        if(!completing){login.disabled=false;logout.disabled=false;}
      }
    });
    logout.addEventListener("click",async()=>{
      if(pending)return;pending=true;logout.disabled=true;
      try{await signOut(auth);}catch{message("No se pudo cerrar la sesión. Intentá nuevamente.")}
      finally{pending=false;logout.disabled=false;login.disabled=false;}
    });
  }catch(error){report(error,"El acceso no está disponible. Verificá la conexión o la configuración.")}
}
setup();
