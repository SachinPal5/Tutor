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
  return `/uploads/${folder}/${fileName}`;
}

async function listLectures({ page = 0, limit = 20, course_id, class_id, subject_id, chapter_id, is_free } = {}) {
  const offset = page * limit;
  const conditions = ['1=1'];
  const params = [];

  if (course_id)  { params.push(course_id);  conditions.push(`l.course_id = $${params.length}`); }
  if (class_id)   { params.push(class_id);   conditions.push(`l.class_id = $${params.length}`); }
  if (subject_id) { params.push(subject_id); conditions.push(`l.subject_id = $${params.length}`); }
  if (chapter_id) { params.push(chapter_id); conditions.push(`l.chapter_id = $${params.length}`); }
  if (is_free !== undefined) { params.push(is_free === 'true' || is_free === true); conditions.push(`l.is_free = $${params.length}`); }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT l.*, u.full_name AS uploaded_by_name,
            c.name AS class_name, co.title AS course_title,
            s.name AS subject_name, ch.name AS chapter_name
     FROM public.lectures l
     JOIN public.users u ON u.id = l.uploaded_by
     LEFT JOIN public.classes c ON c.id = l.class_id
     LEFT JOIN public.courses co ON co.id = l.course_id
     LEFT JOIN public.subjects s ON s.id = l.subject_id
     LEFT JOIN public.chapters ch ON ch.id = l.chapter_id
     WHERE ${where}
     ORDER BY l.course_id, l.order_index, l.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countParams = params.slice(0, params.length - 2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM public.lectures l WHERE ${where}`,
    countParams
  );

  return { data: rows, total: parseInt(countRows[0].count), page, limit };
}

async function getLecture(id) {
  const { rows } = await db.query(
    `SELECT l.*, u.full_name AS uploaded_by_name,
            c.name AS class_name, co.title AS course_title
     FROM public.lectures l
     JOIN public.users u ON u.id = l.uploaded_by
     LEFT JOIN public.classes c ON c.id = l.class_id
     LEFT JOIN public.courses co ON co.id = l.course_id
     WHERE l.id = $1`,
    [id]
  );
  if (!rows[0]) throw new AppError('Lecture not found', 404);
  return rows[0];
}

async function createLecture(data, file, uploadedBy) {
  const { title, description, course_id, class_id, subject_id, chapter_id,
          order_index, duration_minutes, is_free_preview, video_url: externalUrl } = data;

  if (!course_id && !class_id && !subject_id && !chapter_id) {
    throw new AppError('At least one of course_id, class_id, subject_id, or chapter_id is required', 400);
  }

  let videoUrl;
  if (externalUrl) {
    // YouTube or other external link — no file needed
    videoUrl = externalUrl;
  } else if (file) {
    videoUrl = saveFileLocally(file, 'lectures');
  } else {
    throw new AppError('Either a video file or a video_url (YouTube link) is required', 400);
  }

  const durationSeconds = duration_minutes ? parseInt(duration_minutes) * 60 : null;

  const { rows } = await db.query(
    `INSERT INTO public.lectures
       (title, description, course_id, class_id, subject_id, chapter_id, uploaded_by, video_url, order_index, duration_seconds, is_free)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
    [title, description || null, course_id || null, class_id || null,
     subject_id || null, chapter_id || null, uploadedBy, videoUrl,
     parseInt(order_index) || 0, durationSeconds, is_free_preview === 'true' || is_free_preview === true || false]
  );
  return rows[0];
}

async function updateLecture(id, updates) {
  const { title, description, order_index, duration_minutes, is_free_preview } = updates;
  const fields = [];
  const vals = [];
  const map = {
    title,
    description,
    order_index: order_index !== undefined ? parseInt(order_index) : undefined,
    duration_seconds: duration_minutes !== undefined ? parseInt(duration_minutes) * 60 : undefined,
    is_free: is_free_preview,
  };
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) { vals.push(v); fields.push(`${k} = $${vals.length}`); }
  }
  if (!fields.length) throw new AppError('Nothing to update', 400);
  vals.push(id);
  const { rows } = await db.query(
    `UPDATE public.lectures SET ${fields.join(', ')} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) throw new AppError('Lecture not found', 404);
  return rows[0];
}

async function deleteLecture(id) {
  const { rows } = await db.query('DELETE FROM public.lectures WHERE id = $1 RETURNING id', [id]);
  if (!rows[0]) throw new AppError('Lecture not found', 404);
  return { message: 'Lecture deleted' };
}

async function getSignedUrl(id) {
  const { rows } = await db.query('SELECT video_url FROM public.lectures WHERE id = $1', [id]);
  if (!rows[0]) throw new AppError('Lecture not found', 404);
  return { url: rows[0].video_url };
}

module.exports = { listLectures, getLecture, createLecture, updateLecture, deleteLecture, getSignedUrl };
