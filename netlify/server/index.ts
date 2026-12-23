// Set production mode before loading the Express application.
process.env.NODE_ENV = 'production';

// Netlify Server hosts the exported Express app directly.
const {default: app} = await import('../../server.ts');

export default app;
