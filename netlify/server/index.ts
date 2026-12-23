// Netlify Server entry point.
// Netlify runs this as a production server. Set the mode before importing the
// existing Express app so it does not try to start Vite's development server.
process.env.NODE_ENV ??= 'production';

await import('../../server.ts');
