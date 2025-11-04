# Inicio Rápido - 5 Minutos

## En Visual Studio Code

### Paso 1: Abrir terminal
\`\`\`
Ctrl + ` (backtick) o Ctrl + J
\`\`\`

### Paso 2: Instalar y ejecutar
\`\`\`bash
npm install && npm run dev
\`\`\`

### Paso 3: Abrir en navegador
\`\`\`
Haga click en: http://localhost:3000
\`\`\`

¡Ya está! Verá el dashboard funcionando con datos simulados.

---

## Cambiar a Datos Reales

En el dashboard, busque el panel azul con "Data Source Settings" en la parte superior.

Haga click en "Toggle" para cambiar a:
- ✓ Modo Real (Binance API)
- ✓ Precios en tiempo real
- ✓ Spreads realistas

**Eso es todo!** Ahora verá precios de Binance en vivo.

---

## Troubleshooting Rápido

| Problema | Solución |
|----------|----------|
| "Cannot find module" | `npm install` |
| Página en blanco | Actualizar navegador (F5) |
| No ve precios | Asegúrese que toggle esté en "Real Data" |
| Precios congelados | Abra DevTools (F12), no hay errores rojos = OK |

---

## Datos de Prueba

**Portfolio inicial:** $10,000 USD (simulado)

**Pares disponibles:**
- BTC/USD
- ETH/USD  
- BTC/ETH

**Comisiones:** 0.1% por trade

**Spread:** ~0.01% (realista)

---

## Demostración Real

1. Abra http://localhost:3000
2. Vea "Portfolio Stats" - muestra su balance
3. Abra "Live Price Feed" - precios actualizándose
4. En "Data Source Settings" → Toggle a "Real Data"
5. Verá precios reales de Binance
6. Busque "Market Opportunities" - oportunidades de arbitraje
7. Haga click para ejecutar trade automático

¡Eso es! 🚀
