const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const catalog = require("../models/catalog");
const config = require("../config");
const { success } = require("../utils/response");
const { NotFoundError, BadRequestError } = require("../utils/errors");

function buildPublicUrl(kind, filename) {
  return `${config.PUBLIC_BASE}/uploads/${kind}/${filename}`;
}

function uploadFile(req, res) {
  const file = req.file;
  const { id } = req.params;
  const kind = req.params.kind;

  const recordId = uuidv4();
  const url = buildPublicUrl(kind, file.filename);

  const fileRecord = {
    id: recordId,
    kind,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    url,
    uploadedAt: new Date().toISOString(),
  };

  catalog.addFileRecord(fileRecord);

  if (id) {
    const product = catalog.addFileToProduct(id, fileRecord);
    if (!product) {
      fs.unlink(file.path, () => {});
      throw new NotFoundError("PRODUCT_NOT_FOUND", `Product with id ${id} was not found. File was not linked.`);
    }
  }

  return success(res, fileRecord, 201);
}

function listFiles(req, res) {
  return success(res, { count: catalog.listFiles().length, files: catalog.listFiles() });
}

function createProduct(req, res) {
  const { name, sku, price } = req.body || {};
  if (!name || !sku || price === undefined) {
    throw new BadRequestError("VALIDATION_ERROR", "name, sku and price are required.");
  }
  const product = catalog.createProduct({ name, sku, price: Number(price) });
  return success(res, product, 201);
}

function listProducts(req, res) {
  return success(res, { count: catalog.getAllProducts().length, products: catalog.getAllProducts() });
}

function getProduct(req, res) {
  const { id } = req.params;
  const product = catalog.findProductById(id);
  if (!product) {
    throw new NotFoundError("PRODUCT_NOT_FOUND", `Product with id ${id} was not found.`);
  }
  return success(res, product);
}

module.exports = { uploadFile, listFiles, createProduct, listProducts, getProduct };
