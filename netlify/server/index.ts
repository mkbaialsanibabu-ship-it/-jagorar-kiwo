// Netlify Server entry point.
// The existing Express app starts itself on process.env.PORT in server.ts.
// Keeping that app intact preserves all /api routes and SSE streaming.
import '../../server.ts';
