const { validateEnv } = require('./config/env');
const app = require('./app');
const connectDB = require('./config/db');

const config = validateEnv({ requireMongo: true });

connectDB(config.mongoUri).then(() => {
  app.listen(config.port, () => {
    console.log(`CreditWise API listening on port ${config.port}`);
  });
});
