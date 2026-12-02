# Tarea DI - Academia Triunfadores (Railway)

## Qué se corrigió
- Se agregó `package.json` con el comando de inicio `npm start`.
- Se agregó `server.js` para que Railway ejecute la página con Node.js.
- Se cambiaron los formularios que apuntaban a PHP por rutas de Node (`/login` y `/envio`).
- Al conectar MySQL, la aplicación crea automáticamente las tablas `academia` y `datos`.

## Subir a GitHub
1. Descarga y descomprime este ZIP.
2. Crea un repositorio nuevo en GitHub.
3. Sube los archivos y carpetas que están dentro de este ZIP (no subas el ZIP como único archivo).
4. Confirma que `package.json` y `server.js` estén en la raíz del repositorio.

## Desplegar en Railway
1. En Railway, crea un proyecto y añade un servicio MySQL.
2. Añade otro servicio desde tu repositorio de GitHub.
3. En el servicio de la página, abre Variables y agrega referencias a las variables del servicio MySQL:
   - `MYSQLHOST` = `${{MySQL.MYSQLHOST}}`
   - `MYSQLPORT` = `${{MySQL.MYSQLPORT}}`
   - `MYSQLUSER` = `${{MySQL.MYSQLUSER}}`
   - `MYSQLPASSWORD` = `${{MySQL.MYSQLPASSWORD}}`
   - `MYSQLDATABASE` = `${{MySQL.MYSQLDATABASE}}`
   Cambia `MySQL` por el nombre exacto de tu servicio de base de datos si tiene otro nombre.
   También puedes usar `MYSQL_URL` = `${{MySQL.MYSQL_URL}}`.
4. Railway detectará Node.js y ejecutará `npm start`. Si te pide Start Command, coloca `npm start`.
5. Espera que termine el deploy y abre el dominio público del servicio web.

## Crear un usuario para probar el login
La tabla `academia` se crea automáticamente, pero no contiene usuarios. En la sección Data de MySQL ejecuta:

```sql
INSERT INTO academia (usuario, password)
VALUES ('alumna', '1234');
```

Luego ingresa en la página con:
- Usuario: `alumna`
- Contraseña: `1234`

Es una cuenta de prueba para la tarea; cámbiala antes de usar la página con información real.

## Nota
No subas archivos `.env`, contraseñas ni `node_modules` a GitHub. La base de datos debe estar conectada al servicio web dentro de Railway.
