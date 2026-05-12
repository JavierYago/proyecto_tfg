# ⚙️ Backend API - Campus Virtual 2D (TFG)

**Aviso de Propiedad Intelectual:** Este código es parte de la infraestructura de servidor de un Trabajo de Fin de Grado (TFG). Todos los derechos están reservados. Queda terminantemente prohibida la reproducción, distribución, o modificación de este código fuente sin la autorización expresa del autor.

## 📖 Descripción de la Arquitectura
Este repositorio contiene la lógica del lado del servidor (Backend de Datos y Persistencia) para el juego educativo "Campus Virtual". Está construido bajo el patrón de arquitectura **MVC** (Modelos, Controladores, Rutas) separando claramente la lógica de negocio del enrutamiento.

## 🛠️ Stack Tecnológico
- **Entorno de ejecución:** Node.js
- **Framework Web:** Express.js
- **Base de Datos:** MongoDB (NoSQL)
- **ODM (Object Data Modeling):** Mongoose
- **Seguridad y Autenticación:** JSON Web Tokens (JWT) y encriptación de contraseñas con Bcrypt.

## 🔐 Sistema de Autenticación y Roles
El servidor actúa como "Fuente de la Verdad" (Source of Truth) para el cliente de Godot. 
- La API expone endpoints RESTful (`/api/auth/login`, `/api/auth/register`) que validan las credenciales.
- Al autenticarse con éxito, se despacha un token **JWT** que el cliente de Godot debe adjuntar en el header (`Authorization: Bearer <token>`) en cada petición subsiguiente.
- Cada cuenta tiene ligado un rol inmutable (`student` o `teacher`) que determina su capacidad de interacción en el Frontend.

## 💾 Persistencia de Entidades
La base de datos gestiona tres colecciones principales vinculadas al ObjectID del usuario:
1. **Users:** Credenciales y rol.
2. **Inventories:** Registro de la moneda virtual (👑 Coronas) y los IDs de los sprites (ropa) adquiridos para la personalización del avatar.
3. **Stats:** Diccionario dinámico que registra el desglose de calificaciones obtenidas, categorizadas por asignaturas (Matemáticas, Lengua, Ciencias).
