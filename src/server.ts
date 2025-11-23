const { createApp } = require('./app');
const { appConfig } = require('./config/env');

const app = createApp();

const server = app.listen(appConfig.port, () => {
  console.log(`🚀 Server running on http://localhost:${appConfig.port}`);
  console.log(`📚 API Docs available at http://localhost:${appConfig.port}/api-docs`);
  console.log(`🏥 Health check at http://localhost:${appConfig.port}/health`);
  console.log(`Environment: ${appConfig.nodeEnv}`);
});

// Handle server errors
server.on('error', (error: any) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${appConfig.port} is already in use`);
  } else {
    console.error('Server error:', error);
  }
  process.exit(1);
});
