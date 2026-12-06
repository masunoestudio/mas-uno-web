# Acceso con Google — configuración pendiente

La rama implementa una página de cuenta con Firebase Auth, sin base de datos ni permisos Gmail/Drive. No fusionar hasta completar y probar la configuración.

1. Crear proyecto en https://console.firebase.google.com/ (Analytics opcional, no necesario).
2. Registrar una aplicación Web en Configuración del proyecto > General > Tus apps. Copiar solamente el objeto público firebaseConfig y reemplazar null en firebase-config.js. No copiar cuentas de servicio, contraseñas, secretos OAuth ni claves privadas.
3. Authentication > Comenzar > Sign-in method > Google > habilitar y elegir correo de soporte del proyecto.
4. Authentication > Settings > Authorized domains: agregar masunoestudio.github.io (sin protocolo ni ruta).
5. Probar en HTTPS: selección de cuenta, cancelación, cierre de sesión, visita sin cuenta y funcionamiento móvil. El popup puede bloquearse en navegadores integrados; probar en navegador normal.

El SDK de Firebase se importa desde gstatic.com solo si la configuración está presente. Se usa persistencia de sesión, no se pide acceso a correos o archivos. El perfil básico se muestra como texto. La biblioteca permanece pública. No guardar datos privados en GitHub Pages; para datos personales sincronizados será necesario diseñar una base de datos con reglas de acceso por UID, privacidad y eliminación de cuenta. Revisar aviso de privacidad antes del lanzamiento público.

Referencias: https://firebase.google.com/docs/auth/web/google-signin y https://firebase.google.com/docs/web/setup
