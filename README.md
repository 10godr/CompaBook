# CompaBook

> Tu compa para entender conceptos rápido.

Escribes (o le dictas a Siri) un concepto como «CI/CD» y una IA te explica en tu idioma qué es, para qué sirve y un ejemplo, con dos videos de YouTube para profundizar. Todo queda en tu Cuaderno, y puedes elegir a qué hora y qué días quieres que te recuerde repasarlo.

App web instalable (PWA), en español e inglés. Publicada en https://compabook.vercel.app para un grupo pequeño de personas invitadas: uso privado, sin fines comerciales.

## Qué hace

- **Cuentas** propias: correo y contraseña, verificación por código, recuperación y eliminar cuenta. Registro solo por invitación.
- **Cuaderno:** cada concepto genera una ficha (Gemini) y busca dos videos (YouTube). Las fichas se comparten entre usuarios para no repetir trabajo.
- **Recordatorios** por notificación push (iPhone con la app instalada, Android y escritorio).
- **Atajo de Siri:** añadir conceptos con la voz usando un token personal.
- **Textos legales** en `/legal/privacidad`, `/legal/cookies` y `/legal/terminos`.

## Stack

| Parte | Tecnología |
|---|---|
| Frontend | React 19 + TypeScript + Vite (PWA), react-i18next, iconos Phosphor, Figtree |
| Backend | Python + FastAPI, SQLAlchemy 2 + Alembic, psycopg 3 |
| Base de datos | PostgreSQL (Docker en local, Supabase en producción); tareas con `pg_cron` |
| IA y videos | Gemini API y YouTube Data API |
| Correo | Gmail por SMTP |
| Hosting | Vercel: frontend y backend en el mismo dominio (`/api`) |
| CI | GitHub Actions: lint, tests y build en cada PR |

## Estructura

```
frontend/   la PWA (src/pages, src/components, src/concepts, src/legal, src/i18n)
backend/    API FastAPI (app/api, models, repositories, services), migraciones y tests
api/        entrada de Vercel para el backend
```

## Desarrollo local

Requisitos: Docker, Python 3.13 y Node.

```bash
docker compose up -d                       # PostgreSQL local
cd backend && cp .env.example .env         # rellena las variables
alembic upgrade head
uvicorn app.main:app --reload              # API en :8000

cd frontend && npm install && npm run dev  # app en :5173 (reenvía /api al backend)
```

Pruebas y lint:

```bash
cd backend && ruff check . && pytest
cd frontend && npm run lint && npm test && npm run build
```

## Reglas

- Los secretos solo van en variables de entorno del backend; nunca en el repo ni en el frontend.
- Toda consulta filtra por el usuario de la sesión; un recurso ajeno responde 404.
- Nunca se desarrolla ni se prueba contra la base de datos de producción.
