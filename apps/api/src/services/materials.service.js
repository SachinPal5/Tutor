const db = require('../lib/db');
const { AppError } = require('../middleware/errorHandler');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

function saveFileLocally(file, folder) {
  const uploadDir = process.env.UPLOAD_DIR || './uploads';
  const dir = path.resolve(uploadDir, folder);
  fs.mkdirSync(dir, { recursive: true });
  const ext = path.extname(file.originalname);
  const fileName = `${uuidv4()}${ext}`;
  const filePath = path.join(dir, fileName);
  fs.writeFileSync(filePath, file.buffer);
  return { fileName: file.originalname, fileUrl: `/uploads/${folder}/${fileName}` };
}

function detectFileType(mimetype) {
  if (mimetype === 'application/pdf') return 'pdf';
  if (mimetype === 'application/msword' || mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'docx';
  if (mimetype.includes('image')) return 'image';
  return 'other';
}

async function listMaterials({ page = 0, limit = 20, class_id, subject_id, chapter_id, is_public, search = '' } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (class_id)   { params.push(class_id);   conditions.push(`m.class_id = $${params.length}`); }
  if (subject_id) { params.push(subject_id); conditions.push(`m.subject_id = $${params.length}`); }
  if (chapter_id) { params.push(chapter_id); conditions.push(`m.chapter_id = $${params.length}`); }
  if (is_public !== undefined) { params.push(is_public === 'true' || is_public === true); conditions.push(`m.is_public = $${params.length}`); }
  if (search) { params.push(`%${search}%`); conditions.push(`m.title ILIKE $${params.length}`); }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT m.*, u.full_name AS uploaded_by_name, c.name AS class_name,
            s.name AS subject_name, ch.name AS chapter_name
     FROM public.materials m
     JOIN public.users u ON u.id = m.uploaded_by
     JOIN public.classes c ON c.id = m.class_id
     LEFT JOIN public.subjects s ON s.id = m.subject_id
     LEFT JOIN public.chapters ch ON ch.id = m.chapter_id
     WHERE ${where}
     ORDER BY m.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.materials m WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function listPublicMaterials(options = {}) {
  return listMaterials({ ...options, is_public: true });
}

async function getMaterial(id) {
  const { rows } = await db.query(
    `SELECT m.*, u.full_name AS uploaded_by_name, c.name AS class_name
     FROM public.materials m
     JOIN public.users u ON u.id = m.uploaded_by
     JOIN public.classes c ON c.id = m.class_id
     WHERE m.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Material not found', 404);
  return rows[0];
}

async function createMaterial({ title, description, class_id, subject_id, chapter_id, is_free, is_public }, file, uploadedBy) {
  if (!file) throw new AppError('File is required', 400);

  const { fileName, fileUrl } = saveFileLocally(file, 'materials');
  const fileType = detectFileType(file.mimetype);
  const publicFlag = is_public !== undefined ? is_public !== false : true;

  const { rows } = await db.query(
    `INSERT INTO public.materials (class_id, subject_id, chapter_id, uploaded_by, title, description, file_url, file_name, file_size, file_type, is_free, is_public)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
    [class_id, subject_id || null, chapter_id || null, uploadedBy, title, description || null,
     fileUrl, fileName, file.size, fileType, is_free !== false, publicFlag]
  );
  return rows[0];
}

async function updateMaterial(id, updates) {
  const { title, description, is_free } = updates;
  const fields = [];
  const vals = [];
  const map = { title, description, is_free };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.materials SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Material not found', 404);
  return rows[0];
}

async function deleteMaterial(id) {
  const { rows } = await db.query('DELETE FROM public.materials WHERE id = $1 RETURNING id', [id]);
  if (!rows[0]) throw new AppError('Material not found', 404);
  return { message: 'Material deleted' };
}

module.exports = { listMaterials, getMaterial, createMaterial, updateMaterial, deleteMaterial };
