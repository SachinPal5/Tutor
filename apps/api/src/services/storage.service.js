const supabase = require('../lib/supabase');
const { AppError } = require('../middleware/errorHandler');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

async function uploadFile(bucket, folder, file) {
  const ext = path.extname(file.originalname);
  const fileName = `${folder}/${uuidv4()}${ext}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) throw new AppError(`File upload failed: ${error.message}`, 500);

  if (bucket === 'public-materials' || bucket === 'avatars') {
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return { path: fileName, url: urlData.publicUrl };
  }

  return { path: fileName, url: null };
}

async function getSignedUrl(bucket, filePath, expiresInSeconds = 3600) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(filePath, expiresInSeconds);

  if (error) throw new AppError('Failed to generate file access URL', 500);
  return data.signedUrl;
}

async function deleteFile(bucket, filePath) {
  const { error } = await supabase.storage.from(bucket).remove([filePath]);
  if (error) throw new AppError(`Failed to delete file: ${error.message}`, 500);
}

module.exports = { uploadFile, getSignedUrl, deleteFile };
