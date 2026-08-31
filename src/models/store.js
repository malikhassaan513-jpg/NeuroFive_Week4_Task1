const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "..", "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const FILES_FILE = path.join(DATA_DIR, "files.json");

function ensureFile(file) {
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({}, null, 2));
  }
}

function readJson(file) {
  try {
    ensureFile(file);
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function readProducts() {
  return Object.values(readJson(PRODUCTS_FILE));
}

function writeProducts(products) {
  const map = {};
  products.forEach((p) => {
    map[p.id] = p;
  });
  writeJson(PRODUCTS_FILE, map);
}

function readFiles() {
  return readJson(FILES_FILE);
}

function writeFiles(files) {
  writeJson(FILES_FILE, files);
}

module.exports = {
  PRODUCTS_FILE,
  FILES_FILE,
  readProducts,
  writeProducts,
  readFiles,
  writeFiles,
};
