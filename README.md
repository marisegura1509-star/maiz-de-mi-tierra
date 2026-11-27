# Maíz de mi Tierra

En Windows, abrí PowerShell en la carpeta que contiene package.json. Usá Node.js 22.13 o posterior compatible con Vite (por ejemplo Node 24).

    npm.cmd ci
    npm.cmd run dev -- --port 5175

Abrí la dirección Local que indique la terminal. Las reservaciones son de demostración.

## Historial del visitante

En Reservaciones, seleccioná Mis reservaciones. El historial se reconoce con una clave privada de ese navegador. Podés copiarla desde «Consultar mis reservaciones desde otro navegador» y recuperarlo desde otro dispositivo que visite el mismo servidor.

## Administración

En una segunda terminal de la carpeta del proyecto, ejecutá:

    npm.cmd run clave-admin

Ingresá esa clave en Administración, al pie de la página. La clave sólo se obtiene desde la computadora que ejecuta el proyecto. Cerrá la sesión después de consultar los datos.

Las reservaciones y la clave de administración se conservan en la carpeta .maiz-de-mi-tierra del perfil del usuario que ejecuta Node. El servidor usa SQLite. Las copias del proyecto ejecutadas bajo ese mismo perfil comparten el historial. Para configurar otro directorio, definí MAIZ_DATOS en ambas terminales. Para una vista compilada local, usá npm.cmd run build y npm.cmd run preview. La consulta entre dispositivos requiere que ambos se conecten al mismo servidor. Publicar únicamente los archivos estáticos de dist no incluye el servicio de reservaciones.
