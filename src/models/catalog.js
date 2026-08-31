const { v4: uuidv4 } = require("uuid");
const store = require("./store");

function getAllProducts() {
  return store.readProducts();
}

function findProductById(id) {
  return store.readProducts().find((p) => p.id === id) || null;
}

function createProduct({ name, sku, price }) {
  const product = {
    id: uuidv4(),
    name,
    sku,
    price,
    files: [],
    createdAt: new Date().toISOString(),
  };
  const products = store.readProducts();
  products.push(product);
  store.writeProducts(products);
  return product;
}

function addFileToProduct(productId, fileMeta) {
  const products = store.readProducts();
  const product = products.find((p) => p.id === productId);
  if (!product) return null;
  product.files.push(fileMeta);
  store.writeProducts(products);
  return product;
}

function listFiles() {
  return Object.values(store.readFiles());
}

function addFileRecord(record) {
  const files = store.readFiles();
  files[record.id] = record;
  store.writeFiles(files);
  return record;
}

module.exports = {
  getAllProducts,
  findProductById,
  createProduct,
  addFileToProduct,
  listFiles,
  addFileRecord,
};
