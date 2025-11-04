# Guía de Configuración - Crypto Arbitrage Bot

## 1. Instalación Inicial

### Paso 1: Clonar o descargar el proyecto

Si descargó desde v0:
\`\`\`bash
# Extraiga el ZIP
unzip crypto-arbitrage-bot.zip
cd crypto-arbitrage-bot
\`\`\`

Si clonó desde GitHub:
\`\`\`bash
git clone <tu-repositorio>
cd crypto-arbitrage-bot
\`\`\`

### Paso 2: Instalar dependencias

\`\`\`bash
npm install
\`\`\`

### Paso 3: Iniciar el servidor de desarrollo

\`\`\`bash
npm run dev
\`\`\`

Debería ver:
\`\`\`
> next dev
  ▲ Next.js 16.0.0
  - Local:        http://localhost:3000
  - Environments: .env.local
\`\`\`

**Abra en su navegador:** http://localhost:3000

---

## 2. Modos de Operación

### Modo Simulado (Defecto)
- Datos sintéticos realistas
- Perfecto para testing
- Sin dependencias externas

**Características:**
- Random walk de precios
- Spreads bid-ask realistas
- Volatilidad simulada

### Modo Real (Binance API)
- Precios reales de Binance
- Sin autenticación requerida
- Ideal para ver cómo funciona con datos reales

**Para activar:**
1. En el dashboard, busque el panel "Data Source Settings"
2. Haga click en "Toggle"
3. Verá el cambio a "Real Data (Binance)"

---

## 3. Apis Integradas

### Binance API ✓
- **Endpoint:** `https://api.binance.com/api/v3/ticker/24hr`
- **Rate Limit:** 1200 req/min
- **Autenticación:** No requerida
- **Pairs:** BTC/USD, ETH/USD, BTC/ETH

\`\`\`bash
# Ejemplo de consulta manual:
curl "https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT"
\`\`\`

### Kraken API ✓
- **Endpoint:** `https://api.kraken.com/0/public/Ticker`
- **Rate Limit:** 15 req/s
- **Autenticación:** No requerida (públicos)
- **Fallback automático**

### CoinGecko API ✓
- **Endpoint:** `https://api.coingecko.com/api/v3/simple/price`
- **Rate Limit:** 10-50 calls/min (generoso)
- **Autenticación:** No requerida
- **Mejor para:** Histórico de precios

---

## 4. Estructura del Proyecto

\`\`\`
crypto-arbitrage-bot/
├── app/
│   ├── page.tsx                 # Dashboard principal
│   ├── actions.ts               # Server actions
│   ├── layout.tsx               # Layout root
│   └── api/
│       ├── portfolio/route.ts   # API portfolios
│       ├── prices/route.ts      # API precios
│       └── execute-arbitrage/   # API trades
├── lib/
│   ├── exchange-api.ts          # 🆕 Conectores de exchanges
│   ├── price-simulator.ts       # Simulador de precios
│   ├── arbitrage-engine.ts      # Motor de arbitraje
│   ├── trade-executor.ts        # Ejecutor de trades
│   └── types.ts                 # Tipos TypeScript
├── components/
│   ├── settings-panel.tsx       # 🆕 Panel de configuración
│   ├── portfolio-stats.tsx      # Estadísticas
│   ├── price-monitor.tsx        # Monitor de precios
│   ├── arbitrage-opportunities.tsx # Oportunidades
│   └── trade-history.tsx        # Historial
└── SETUP_GUIDE.md               # Esta guía
\`\`\`

---

## 5. Comandos Disponibles

\`\`\`bash
# Desarrollo
npm run dev              # Inicia servidor en http://localhost:3000

# Build & Production
npm run build            # Compila para producción
npm start                # Inicia servidor de producción

# Linting
npm run lint             # Ejecuta ESLint
npm run type-check       # Verifica tipos TypeScript
\`\`\`

---

## 6. Variables de Entorno (Opcional)

Si desea agregar soporte futuro para APIs con autenticación:

\`\`\`env
# .env.local (crear si no existe)
BINANCE_API_KEY=tu_api_key_aqui
BINANCE_API_SECRET=tu_api_secret_aqui
KRAKEN_API_KEY=tu_api_key_aqui
KRAKEN_API_PRIVATE=tu_private_key_aqui
\`\`\`

**Nota:** Actualmente NO se requieren variables de entorno. Las APIs públicas funcionan sin autenticación.

---

## 7. Flujo de Uso

### 1. Iniciar la app
\`\`\`bash
npm run dev
# Abre http://localhost:3000
\`\`\`

### 2. Observar el simulador
- Verá precios simulados actualizándose cada 2 segundos
- Las oportunidades de arbitraje se detectan automáticamente
- El portfolio muestra balance y P&L

### 3. Cambiar a datos reales
- Panel "Data Source Settings" → "Toggle"
- Ahora verá precios reales de Binance
- Las oportunidades se calculan sobre datos reales
- (Nota: Las oportunidades triangulares serán menores en datos reales)

### 4. Ejecutar trades
- Haga click en una oportunidad de arbitraje
- El bot ejecuta el trade automáticamente
- Vea el resultado en "Trade History"

---

## 8. Troubleshooting

### Error: "Cannot find module '@/lib/exchange-api'"
\`\`\`bash
npm install
npm run dev
\`\`\`

### Precios no actualizan
1. Abra DevTools (F12)
2. Vaya a Console
3. Busque errores rojos
4. Verifique que esté en modo "Simulated Data"

### API de Binance no responde
- Verifique conexión a internet
- Intente cambiar a "Simulated Data"
- Compruebe si Binance está disponible: `curl https://api.binance.com/api/v3/ping`

### El bot es lento
- Límite: 1200 req/min con Binance
- Si hace muchos trading, puede alcanzar el límite
- Espere 1 minuto o use simulación

---

## 9. Arquitectura de Datos

\`\`\`
Dashboard (Client)
    ↓
SWR (fetch cada 2s)
    ↓
/api/prices (Server Route)
    ↓
price-simulator.ts
    ├─ updatePrices() → Datos reales (Binance) O simulados
    └─ getPriceHistory() → Histórico
    ↓
arbitrage-engine.ts (Detecta oportunidades)
    ↓
Respuesta JSON al cliente
\`\`\`

---

## 10. Próximos Pasos

Para hacer más realista:

1. **Agregar WebSockets** para data en tiempo real
   \`\`\`bash
   npm install ws
   \`\`\`

2. **Persistencia en BD** para guardar trades
   \`\`\`bash
   # Agregar Supabase o Neon
   npm install @supabase/supabase-js
   \`\`\`

3. **Alertas en tiempo real**
   - Notificaciones de oportunidades encontradas
   - Email alerts para ganancias

4. **Dashboard mejorado**
   - Gráficos interactivos (Recharts)
   - Análisis de performance
   - Exportar trades a CSV

---

## 11. Contacto y Soporte

Si encuentra problemas:

1. **Revise DevTools** (F12 → Console)
2. **Reinicie el servidor:** Ctrl+C → `npm run dev`
3. **Limpie cache:** `npm install` → `npm run dev`

¡Felicidades! Ya tiene su bot de arbitrage crypto funcionando. 🚀
