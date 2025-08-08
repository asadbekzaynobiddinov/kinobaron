import bot from './bot/index.js'
import connectDB from './database/index.js'

async function bootsrap() {
  await connectDB();
  bot.start()
}

bootsrap().catch((error) => {
  console.error("Error during bot bootstrap:", error);
  process.exit(1);
});