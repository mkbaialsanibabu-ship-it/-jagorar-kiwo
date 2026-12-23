// Set production mode before loading the Express application.
process.env.NODE_ENV = 'production';

// Import the Express application after production mode is set. Netlify Server
// supplies PORT and waits for this entry point to start listening on it.
const {app} = await import('../../server.ts');
const port = Number(process.env.PORT) || 3000;

const server = app.listen(port, '0.0.0.0', () => {
  console.info('[Jagorar Kiwo] Netlify Server listening on port', port);
});

server.on('error', (error) => {
  console.error('[Jagorar Kiwo] Netlify Server startup error:', error);
  throw error;
});
