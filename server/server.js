import app from './app.js';
import connectDB from './config/db.js';
import { initEscalationCron } from './cron/escalationCron.js';

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(() => {
  // Start server
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    // Start Cron scheduler
    initEscalationCron();
  });
}).catch(err => {
  console.error('Failed to initialize server:', err);
});
