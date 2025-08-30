function info(message) {
  console.log(`[INFO] ${new Date().toIOString()} - ${message}`);
}
function error(message) {
  console.error(`[ERROR] ${new Date().toISOString()} - ${message}`);
}