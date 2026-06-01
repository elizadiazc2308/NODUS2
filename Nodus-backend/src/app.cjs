// Wrapper CommonJS para usar app.js en pruebas
module.exports = (async () => {
  const appModule = await import('./app.js');
  return appModule.default;
})();
