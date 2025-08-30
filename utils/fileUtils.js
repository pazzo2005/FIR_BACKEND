/*const fs = require('fs');
const path = require('path');
function saveFile(dir, fileName, path) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const filePath = path.join(dir, fileName);
  fs.writeFileSync(filePath, path);
  return filePath;
}
function readFile(filePath) {
  if (fs.existsSync(filePath)) {
    returnfs.readFileSync(filePath, 'utf8');
  }
}
function deleteFile(filePath) {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

module.exports = {
  saveFile, deleteFile, readFile
}*/