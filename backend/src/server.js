const { validateEnv } = require('./config/env');
const app = require('./app');
const connectDB = require('./config/db');
const { shutdownMlWorker } = require('./services/mlServiceClient');

const config = validateEnv({ requireMongo: true });

connectDB(config.mongoUri).then(() => {
  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`CreditWise API listening on 0.0.0.0:${config.port} (ML mode: ${config.mlServiceUrl === 'embedded' ? 'embedded' : 'http'})`);
  });

  const gracefulShutdown = () => {
    shutdownMlWorker();
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);
});
