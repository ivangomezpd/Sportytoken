/**
 * inject-nav.js — Inyector automático de nav.js en todas las pantallas
 *
 * Uso: node inject-nav.js
 *
 * Este script recorre todas las carpetas de screens-static y screens,
 * localiza los archivos code.html, y añade el <script src="/nav.js">
 * justo antes de </body> si no está ya presente.
 *
 * También corrige las rutas rotas del bottom nav usando los slugs correctos.
 */

const fs   = require('fs');
const path = require('path');

const SCRIPT_TAG = '<script src="/nav.js"></script>';

// Carpetas donde buscar pantallas HTML
const SEARCH_DIRS = [
  'screens-static',
  'screens',
  'public/screens',
  'src/screens',
  'Rehogar/screens', // Corrected path
];

// Raíz del proyecto (desde donde se ejecuta el script)
const ROOT = process.cwd();

// ─── Buscar todos los code.html recursivamente ─────────────────────────────
function findHtmlFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) {
    console.log(`  ⚠️  Directorio no encontrado: ${dir}`);
    return results;
  }

  fs.readdirSync(dir).forEach(entry => {
    const fullPath = path.join(dir, entry);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...findHtmlFiles(fullPath));
    } else if (entry.endsWith('.html')) {
      results.push(fullPath);
    }
  });
  return results;
}

// ─── Inyectar nav.js en un archivo ────────────────────────────────────────
function injectNav(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');

  // Evitar doble inyección
  if (content.includes('src="/nav.js"') || content.includes("src='/nav.js'")) {
    console.log(`  ⏭  Ya tiene nav.js: ${filePath}`);
    return false;
  }

  // Insertar justo antes de </body>
  if (content.includes('</body>')) {
    content = content.replace('</body>', `  ${SCRIPT_TAG}\n</body>`);
  } else {
    // Si no hay </body>, añadir al final
    content += `\n${SCRIPT_TAG}\n`;
  }

  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`  ✅ Inyectado en: ${filePath}`);
  return true;
}

// ─── Copiar nav.js al directorio public ───────────────────────────────────
function deployNavJs() {
  const src = path.join(ROOT, 'nav.js');
  const destinations = [
    path.join(ROOT, 'public', 'nav.js'),
    path.join(ROOT, 'Rehogar', 'public', 'nav.js'), // Corrected path
  ];

  destinations.forEach(dest => {
    const dir = path.dirname(dest);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
        console.log(`  📦 nav.js copiado a: ${dest}`);
    } else {
        console.log(`  ⚠️  Origen no encontrado: ${src}`);
    }
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────
function main() {
  console.log('\n🔗 Rehogar — Inyector de navegación\n');

  // 1. Desplegar nav.js
  console.log('📁 Desplegando nav.js...');
  deployNavJs();

  // 2. Inyectar en todas las pantallas
  console.log('\n📄 Inyectando en pantallas HTML...');
  let injected = 0;
  let skipped  = 0;

  SEARCH_DIRS.forEach(dir => {
    const fullDir = path.join(ROOT, dir);
    const files = findHtmlFiles(fullDir);
    files.forEach(file => {
      const result = injectNav(file);
      result ? injected++ : skipped++;
    });
  });

  // 3. También inyectar en index.html de la raíz
  const rootIndex = path.join(ROOT, 'public/index.html');
  if (fs.existsSync(rootIndex)) {
    const result = injectNav(rootIndex);
    result ? injected++ : skipped++;
  }

  console.log(`\n✅ Completado: ${injected} inyectados, ${skipped} ya tenían nav.js`);
  console.log('\n▶  Reinicia el servidor con: npm start\n');
}

main();
