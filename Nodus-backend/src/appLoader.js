const getApp = require('./app.cjs');

let app = null;

module.exports = async () => {
  if (!app) {
    app = await getApp;
  }
  return app;
};
