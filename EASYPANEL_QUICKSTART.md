# ⚡ Easypanel Quick Start

## 🚨 Error que estás viendo:

```
ERROR: failed to read dockerfile: open Dockerfile: no such file or directory
```

## ✅ Solución:

Easypanel está intentando construir desde la **raíz** del proyecto, pero los Dockerfiles están en **subdirectorios**.

---

## 🔧 CONFIGURACIÓN CORRECTA

Cuando agregues el servicio desde GitHub en Easypanel:

### Para BACKEND:

1. **Repository:** `https://github.com/alannreyes/dimensionscan`
2. **Branch:** `main`
3. **Build Path:** `backend` ← ESTO ES CRUCIAL
4. **Dockerfile Path:** `Dockerfile`

### Para FRONTEND:

1. **Repository:** `https://github.com/alannreyes/dimensionscan`
2. **Branch:** `main`
3. **Build Path:** `frontend` ← ESTO ES CRUCIAL
4. **Dockerfile Path:** `Dockerfile`

---

## 📸 Screenshots de Configuración

### En Easypanel, cuando creas el servicio:

```
┌─────────────────────────────────────┐
│ Source Settings                     │
├─────────────────────────────────────┤
│ Repository:                         │
│ github.com/alannreyes/dimensionscan│
│                                     │
│ Branch: main                        │
│                                     │
│ Build Path: backend  ← AQUÍ        │
│                                     │
│ Dockerfile Path: Dockerfile         │
└─────────────────────────────────────┘
```

---

## 🎯 Opción Alternativa: Docker Compose

Si Easypanel soporta Docker Compose en tu versión:

1. En lugar de "From Source"
2. Selecciona "Docker Compose"
3. Pega el contenido de `docker-compose.yml`

Pero la opción **recomendada** es crear servicios separados como se explica arriba.

---

## 📚 Documentación Completa

**Guía paso a paso detallada:** [EASYPANEL_SETUP_GUIDE.md](./EASYPANEL_SETUP_GUIDE.md)

---

## 🆘 Pasos Inmediatos

1. **BORRA** el servicio actual que está fallando
2. **CREA** un nuevo servicio
3. **CONFIGURA** el "Build Path" como `backend` o `frontend`
4. **DEPLOY**

---

## ✅ Checklist Rápido

- [ ] Build Path configurado (`backend` o `frontend`)
- [ ] Dockerfile Path es `Dockerfile` (relativo al Build Path)
- [ ] Variables de entorno configuradas
- [ ] Dominio configurado con SSL

---

Sigue la guía completa aquí: **[EASYPANEL_SETUP_GUIDE.md](./EASYPANEL_SETUP_GUIDE.md)**
