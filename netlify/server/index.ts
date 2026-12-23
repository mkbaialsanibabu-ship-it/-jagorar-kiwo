// Netlify Server entry point.
// The existing Express backend expects production mode on hosted deployments.
process.env.NODE_ENV = 'production';

await import('../../server.ts');
