# NeuroFive Week 4 Task 1 - File Upload API

A production-style file upload API built with **Node.js**, **Express**, and **Multer**. It lets users upload real files (images and documents), validates them before accepting, stores them with public URLs, and links each file back to a resource (a product).

## Project Purpose

This project demonstrates the "right way" to handle file uploads:

- An endpoint that accepts file uploads (images / documents) using **Multer**
- **File type and size validation** before accepting (wrong types and oversized files are rejected)
- Files stored **locally with a public URL** served by Express
- Uploaded file URLs **linked back to a resource** (Product)
- Upload failures handled **gracefully with clear error messages**

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express v5
- **Uploads:** Multer
- **Storage:** local disk (`uploads/`) served publicly at `/uploads/*`

## Setup & Run Locally

```bash
git clone https://github.com/malikhassaan513-jpg/NeuroFive_Week4_Task1.git
cd NeuroFive_Week4_Task1
npm install
npm start
```

Server runs on `http://localhost:3000`.

> Optionally create a `.env` (see `.env.example`) to set `PORT` and the `PUBLIC_BASE` URL used to build file URLs.

---

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/products/:id/uploads/images` | Upload an image, linked to product `:id` |
| POST | `/api/products/:id/uploads/documents` | Upload a document, linked to product `:id` |
| POST | `/api/uploads/:kind` | Standalone upload (`kind` = `images` or `documents`) |
| POST | `/api/products` | Create a product to attach files to |
| GET | `/api/products` | List products (with linked files) |
| GET | `/api/products/:id` | Get a product (with linked files) |
| GET | `/api/files` | List all uploaded files |

Uploads are sent as **`multipart/form-data`** with the file under the field name **`file`**.

### Allowed file types & size limit

| Kind | Extensions | MIME types |
|------|------------|------------|
| `images` | `.jpg, .jpeg, .png, .gif, .webp` | `image/jpeg, image/png, image/gif, image/webp` |
| `documents` | `.pdf, .txt` | `application/pdf, text/plain` |

- **Max file size:** 5 MB
- Validation checks **both** the MIME type and the file extension (so it can't be fooled by renaming).

---

## Usage Examples

### 1. Create a product

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Camera","sku":"CAM-001","price":499}'
```

### 2. Upload an image linked to a product

```bash
curl -X POST http://localhost:3000/api/products/fec40c63-2c68-4025-88bb-28e09422c124/uploads/images \
  -F "file=@/path/to/photo.png"
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "aaacfc46-1c2b-40b3-8664-9e9d3cb70fa5",
    "kind": "images",
    "originalName": "photo.png",
    "mimeType": "image/png",
    "size": 70412,
    "url": "http://localhost:3000/uploads/images/1788179562859-d43c917c-7a58-49ba-9510-3667d6fb48b5.png",
    "uploadedAt": "2026-08-31T12:32:42.901Z"
  },
  "error": null
}
```

### 3. Retrieve the product (now shows the linked file)

```bash
curl http://localhost:3000/api/products/fec40c63-2c68-4025-88bb-28e09422c124
```

```json
{
  "success": true,
  "data": {
    "id": "fec40c63-2c68-4025-88bb-28e09422c124",
    "name": "Camera",
    "sku": "CAM-001",
    "price": 499,
    "files": [
      {
        "id": "aaacfc46-...",
        "kind": "images",
        "originalName": "photo.png",
        "url": "http://localhost:3000/uploads/images/....png"
      }
    ]
  },
  "error": null
}
```

The file is publicly retrievable at its `url` (served with the correct content type).
Open `http://localhost:3000/uploads/images/<filename>.png` in a browser to see it.

---

## Example Upload Failures (handled gracefully)

### 1. Wrong file type (400)

```bash
curl -X POST http://localhost:3000/api/uploads/images -F "file=@/path/to/note.txt"
```

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "INVALID_FILE_TYPE",
    "message": "Invalid file type. Allowed: .jpg, .jpeg, .png, .gif, .webp."
  }
}
```

### 2. File too large (400)

```bash
curl -X POST http://localhost:3000/api/products/<id>/uploads/documents -F "file=@/path/to/big.pdf"
```

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "File exceeds the 5 MB size limit."
  }
}
```

### 3. No file provided (400)

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "FILE_REQUIRED",
    "message": "A file is required in the 'file' field."
  }
}
```

### 4. Product not found (404)

If the `:id` doesn't exist, the already-saved file is deleted and a clear error returns:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "PRODUCT_NOT_FOUND",
    "message": "Product with id <id> was not found. File was not linked."
  }
}
```

---

## How It Works

1. **Multer's `fileFilter`** validates both MIME type and extension against a whitelist for the requested `kind` (images/documents).
2. **Multer's `limits.fileSize`** enforces the 5 MB cap; oversized files are rejected with a `FILE_TOO_LARGE` error before any bytes are written.
3. Files are stored on disk with a unique `timestamp-uuid.ext` name inside `uploads/images/` or `uploads/documents/`.
4. The file metadata (id, kind, original name, size, public URL) is stored and **linked to the product** in `data/products.json`.
5. `express.static` serves the `uploads/` folder publicly, so each file has a working public URL.
6. All failures flow through a centralized error handler with a consistent `{ success, data, error }` shape — no stack traces leak to clients.

## File Structure

```
src/
├── index.js                  # server, static uploads, error handlers
├── config.js                 # port, upload limits, allowed types, public base
├── routes/api.js             # upload + product routes
├── controllers/uploadController.js
├── middleware/
│   ├── upload.js             # Multer with type + size validation
│   └── helpers.js            # UUID validation
├── models/
│   ├── store.js              # JSON file I/O
│   └── catalog.js            # product + file data access
└── utils/
    ├── response.js           # { success, data, error } helpers
    └── errors.js             # AppError classes
uploads/
├── images/                   # uploaded images (gitignored)
└── documents/                # uploaded documents (gitignored)
```

## Deployment

This uses **local disk storage**, which is fine for a demo but **lost on redeploy** (e.g. Render free tier uses ephemeral disk). For a persistent production deployment, switch to a cloud object store such as **Cloudinary**, **AWS S3**, or **Firebase Storage** (a natural next step — bonus points per the task).

For hosting:
- Build command: `npm install`
- Start command: `npm start`
- Set `PUBLIC_BASE` to your deployed host so file URLs are correct, e.g. `https://yourapp.onrender.com`.

## Video

A walkthrough uploading files (valid + rejected cases) and showing them retrieved/displayed is available on LinkedIn (tagging **Neurofive Solutions**).
