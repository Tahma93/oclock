import "dotenv/config";
import app from './app.js';
import { createServer } from 'node:http';

const server = createServer(app);
const PORT = process.env.PORT || 3000;

// Start server
server.listen(PORT, () => {
    console.log(`🚀 oKanban app started at http://localhost:${PORT}`);
});
