// Netlify Server entry point. The existing Express application starts itself
// on process.env.PORT when imported; Netlify keeps its SSE streams and memory
// alive within the server instance.
import "../../server.js";
