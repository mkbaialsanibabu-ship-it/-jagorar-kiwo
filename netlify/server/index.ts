// Netlify Server hosts the existing Express app as its native request listener.
process.env.NODE_ENV = 'production';

import app from '../../server.ts';

export default app;
