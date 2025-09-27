# Informe de Mejoras de Seguridad y Calidad

Este documento describe las mejoras de seguridad y calidad implementadas en la aplicación, siguiendo los principios de OWASP y la norma ISO/IEC 12207. Cada sección incluye una justificación del cambio y fragmentos de código de "antes y después" para mayor claridad.

---

## 1. Seguridad de Autenticación Mejorada

### Cambio 1: Límite de Tasa (Rate Limiting) en las Rutas de Inicio de Sesión

- **Archivo Modificado:** `src/routes/login.js`
- **Cambio:** Se implementó un límite de tasa en las rutas `/login/alumno`, `/login/profesor` y `/login/administrador` para permitir un máximo de 10 intentos de inicio de sesión cada 15 minutos desde una misma dirección IP.
- **Justificación:** Esto mitiga los ataques de fuerza bruta al evitar que un atacante realice intentos de inicio de sesión ilimitados. Se alinea con **OWASP A07:2021 - Fallos de Identificación y Autenticación**.

#### Antes:
```javascript
const { Router } = require('express')
const { validateLoginCredentials } = require('../validators/login')
const { loginAlumn, loginTeacher, loginAdmin } = require('../controllers/login')

const router = Router()

router.post('/alumno', validateLoginCredentials, loginAlumn)

router.post('/profesor', validateLoginCredentials, loginTeacher)

router.post('/administrador', validateLoginCredentials, loginAdmin)

module.exports = router
```

#### Después:
```javascript
const { Router } = require('express')
const rateLimit = require('express-rate-limit')
const { validateLoginCredentials } = require('../validators/login')
const { loginAlumn, loginTeacher, loginAdmin } = require('../controllers/login')

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // limita cada IP a 10 peticiones por ventana de tiempo
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Demasiados intentos de inicio de sesión desde esta IP, por favor intente de nuevo después de 15 minutos'
})

router.post('/alumno', loginLimiter, validateLoginCredentials, loginAlumn)

router.post('/profesor', loginLimiter, validateLoginCredentials, loginTeacher)

router.post('/administrador', loginLimiter, validateLoginCredentials, loginAdmin)

module.exports = router
```

---

### Cambio 2: Validación de Entradas Mejorada

- **Archivo Modificado:** `src/validators/login.js`
- **Cambio:** Se reforzó la validación de entradas para `username` y `password` para exigir restricciones de longitud mínima y máxima (usuario: 4-20, contraseña: 8-30 caracteres).
- **Justificación:** Impone políticas de credenciales más fuertes y previene la inserción de entradas excesivamente largas que podrían usarse en ataques de denegación de servicio o desbordamiento de búfer. Se alinea con **OWASP A03:2021 - Inyección**.

#### Antes:
```javascript
const { check } = require('express-validator')
const { validateResults } = require('../helpers/handleValidator')

const validateLoginCredentials = [
  check('username')
    .exists()
    .notEmpty(),
  check('password')
    .exists()
    .notEmpty(),
  (req, res, next) => validateResults(req, res, next)
]

module.exports = { validateLoginCredentials }
```

#### Después:
```javascript
const { check } = require('express-validator')
const { validateResults } = require('../helpers/handleValidator')

const validateLoginCredentials = [
  check('username')
    .exists()
    .notEmpty()
    .isLength({ min: 4, max: 20 })
    .withMessage('El nombre de usuario debe tener entre 4 y 20 caracteres'),
  check('password')
    .exists()
    .notEmpty()
    .isLength({ min: 8, max: 30 })
    .withMessage('La contraseña debe tener entre 8 y 30 caracteres'),
  (req, res, next) => validateResults(req, res, next)
]

module.exports = { validateLoginCredentials }
```

---

### Cambio 3: Implementación Segura de JWT

- **Archivo Modificado:** `src/helpers/handleJwt.js`
- **Cambio:** Se añadió un tiempo de expiración de 1 hora a los JWT y se mejoró el manejo de errores en la función `verifyJwt` para proporcionar mensajes de error específicos y no reveladores.
- **Justificación:** Limitar la vida útil del token reduce el riesgo de robo y ataques de repetición. Un manejo de errores adecuado evita la fuga de información sobre el estado interno de la aplicación. Esto aborda **OWASP A07:2021 - Fallos de Identificación y Autenticación**.

#### Antes:
```javascript
const { verify, sign } = require('jsonwebtoken')

const TOKEN_SECRET = process.env.TOKEN_SIGN

const createJwt = async ({ id, username, rol }) => {
  const signUser = await sign({ id, username, rol }, TOKEN_SECRET)
  return signUser
}

const verifyJwt = async (jwtToken) => {
  try {
    return await verify(jwtToken, TOKEN_SECRET)
  } catch (e) {
    return e
  }
}

module.exports = { createJwt, verifyJwt }
```

#### Después:
```javascript
const { verify, sign, TokenExpiredError, JsonWebTokenError } = require('jsonwebtoken')

const TOKEN_SECRET = process.env.TOKEN_SIGN

const createJwt = async ({ id, username, rol }) => {
  const signUser = await sign(
    { id, username, rol },
    TOKEN_SECRET,
    { expiresIn: '1h' } // El token expira en 1 hora
  )
  return signUser
}

const verifyJwt = async (jwtToken) => {
  try {
    return await verify(jwtToken, TOKEN_SECRET)
  } catch (e) {
    if (e instanceof TokenExpiredError) {
      throw new Error('El token ha expirado')
    }
    if (e instanceof JsonWebTokenError) {
      throw new Error('Token inválido')
    }
    throw new Error('No se pudo verificar el token')
  }
}

module.exports = { createJwt, verifyJwt }
```

---

## 2. Mejoras Globales de Seguridad y Registro

### Cambio 1: Cabeceras Seguras y Registro de Peticiones

- **Archivo Modificado:** `src/index.js`
- **Cambio:** Se integró `helmet` para establecer cabeceras HTTP seguras y `morgan` para un registro completo de las peticiones.
- **Justificación:**
    - **`helmet`**: Establecer cabeceras HTTP seguras es una primera línea de defensa crucial contra vulnerabilidades web comunes. Se alinea con **OWASP A05:2021 - Configuración de Seguridad Incorrecta**.
    - **`morgan`**: Un registro adecuado es esencial para el monitoreo, la resolución de problemas y el análisis forense. Se alinea con **OWASP A09:2021 - Fallos de Registro y Monitoreo de Seguridad** y la norma **ISO/IEC 12207 (Cláusula 6.4.3.3 - Instalación y soporte de software)**.

#### Antes:
```javascript
require('dotenv').config()
const express = require('express')
const cors = require('cors')

const PORT = process.env.PORT ?? 3000

const app = express()

app.use(cors())

app.use(express.json())

app.use('/', require('./routes/index'))

app.listen(PORT, () => {
  console.log(`Server ready on: http://localhost:${PORT}`)
})
```

#### Después:
```javascript
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')

const PORT = process.env.PORT ?? 3000

const app = express()

app.use(cors())
app.use(helmet())
app.use(morgan('combined'))

app.use(express.json())

app.use('/', require('./routes/index'))

app.listen(PORT, () => {
  console.log(`Server ready on: http://localhost:${PORT}`)
})
```