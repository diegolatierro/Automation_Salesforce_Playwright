# Salesforce Automation Framework

TypeScript + Playwright + jsforce — UI automation con capa de API integrada para setup/teardown y verificación.

## Estructura

```
sf-automation/
├── src/
│   ├── pages/                        # Page Objects (UI)
│   │   ├── BasePage.ts               # Helpers Lightning: spinners, picklists, lookups, toasts
│   │   ├── LeadsPage.ts
│   │   ├── ContactsPage.ts
│   │   ├── AccountsPage.ts
│   │   ├── OpportunitiesPage.ts
│   │   └── CasesPage.ts
│   ├── utils/
│   │   ├── sfApi.ts                  # ← API client (jsforce) con CRUD, SOQL y cleanup tracker
│   │   └── testData.ts               # Factories con timestamps únicos
│   ├── fixtures/
│   │   └── index.ts                  # Inyecta page objects + exporta api singleton
│   └── tests/
│       ├── auth.setup.ts             # Login UI único → session.json
│       ├── hybrid-lead-flow.spec.ts  # ← Los 4 patrones híbridos (leer esto primero)
│       ├── e2e-sales-cycle.spec.ts   # Flujo E2E completo Lead→Case
│       ├── leads.spec.ts
│       ├── contacts.spec.ts
│       ├── accounts.spec.ts
│       ├── opportunities.spec.ts
│       └── cases.spec.ts
├── config/session.json               # Auto-generado — NO commitear
├── .env                              # Credenciales — NO commitear
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Setup

```bash
# 1. Instalar
npm install
npx playwright install chromium

# 2. Configurar .env
copy .env.example .env
# Completar: SF_BASE_URL, SF_USERNAME, SF_PASSWORD
# SF_SECURITY_TOKEN solo si tu IP no está en SF > Setup > Network Access

# 3. Correr
npm test                                          # Todos los tests
npx playwright test hybrid-lead-flow --headed     # Solo los patrones híbridos
npx playwright test e2e-sales-cycle --headed      # Flujo E2E
npm run test:ui                                   # UI mode (mejor para debug)
```

## Los 4 patrones UI + API

| Patrón | Descripción | Cuándo usarlo |
|---|---|---|
| **A** — API setup → UI assert | Crear datos vía API, abrir en browser y verificar render | Testear cómo SF muestra datos, no cómo se ingresan |
| **B** — UI action → API verify | Completar form en UI, verificar persistencia real con query API | Testear el path de guardado de punta a punta |
| **C** — Bulk API setup → UI flow | Crear N registros en un solo API call, testear list view/search | Necesitás volumen de datos sin clicks repetitivos |
| **D** — E2E mixto + API teardown | Mezclar UI y API libremente, limpiar todo vía API al final | Flujos completos donde el cleanup manual sería lento |

## API client: ejemplos rápidos

```typescript
import { api } from '../fixtures';        // o: import { SalesforceApiClient } from '../utils/sfApi'

// Crear un registro y trackear para cleanup automático
const id = await api.createRecord('Lead', {
  LastName: 'Test', Company: 'TestCo', Status: 'Open - Not Contacted'
});

// Leer campos específicos
const lead = await api.getById('Lead', id, ['Id', 'LastName', 'Status']);

// Actualizar
await api.updateRecord('Lead', id, { Status: 'Working - Contacted' });

// SOQL libre
const results = await api.query(
  "SELECT Id, Name FROM Lead WHERE Company LIKE 'Test%' LIMIT 10"
);

// findBy helper (sin escribir SOQL)
const cases = await api.findBy('Case', { Status: 'New', Priority: 'High' });

// Bulk create (max 200 por SF)
const ids = await api.bulkCreate('Lead', [
  { LastName: 'A', Company: 'CoA', Status: 'New' },
  { LastName: 'B', Company: 'CoB', Status: 'New' },
]);

// Cleanup: borra todo lo creado con este cliente
await api.cleanup();   // llamar en afterAll
```

## Security Token

jsforce necesita `password + securityToken` para conectarse fuera de IPs de confianza.

**Si el login API falla con "INVALID_LOGIN":**
1. SF Setup → *My Personal Information* → *Reset My Security Token*
2. Agregar el token a `.env` como `SF_SECURITY_TOKEN=xxxx`

**Si tu IP ya está en** SF Setup → *Security* → *Network Access*: dejá `SF_SECURITY_TOKEN` vacío.
