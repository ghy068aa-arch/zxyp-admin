import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const mpDataDir = path.resolve(__dirname, '../../miniprogram/data');
const constants = require(path.join(mpDataDir, 'constants.js'));
const brandsModule = require(path.join(mpDataDir, 'brands.js'));
const productsModule = require(path.join(mpDataDir, 'products.js'));
const factoriesModule = require(path.join(mpDataDir, 'factories.js'));

const { mapFurnitureToFactoryCraft, ...pureConstants } = constants;

function normalizeAssetPaths(value) {
  if (typeof value === 'string') {
    return value.startsWith('/assets/') ? '.' + value : value;
  }
  if (Array.isArray(value)) {
    return value.map(normalizeAssetPaths);
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = normalizeAssetPaths(v);
    }
    return out;
  }
  return value;
}

const snapshot = normalizeAssetPaths({
  generatedAt: new Date().toISOString(),
  constants: pureConstants,
  brands: brandsModule.getAllBrandsFlat(),
  materialBrandsByCategory: brandsModule.MATERIAL_BRANDS,
  customBrandsByCategory: brandsModule.CUSTOM_BRANDS,
  featuredProducts: productsModule.FEATURED_PRODUCTS,
  factories: factoriesModule.FACTORIES,
  factoryProducts: factoriesModule.FACTORY_PRODUCTS
});

const outPath = path.resolve(__dirname, '../src/data/seedSnapshot.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2), 'utf8');

console.log(
  `[sync-miniprogram-data] Synced ${snapshot.brands.length} brands, ` +
    `${snapshot.featuredProducts.length} featured products, ` +
    `${snapshot.factories.length} factories, ` +
    `${snapshot.factoryProducts.length} factory products -> src/data/seedSnapshot.json`
);
