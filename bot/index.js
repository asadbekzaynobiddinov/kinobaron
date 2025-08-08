import { Bot } from "grammy";
import { config } from "dotenv";
import Counter from "../models/counter.js";
import Video from '../models/video.js';
config();

const bot = new Bot(process.env.TOKEN);

bot.command("start", (ctx) => {
  ctx.reply(`👋 Assalomu Alaykum <b>${ctx.from?.first_name ? ctx.from.first_name : 'Foydalanuvchi'}</b>! \n<b><a href="https://t.me/KinoBaronBot">KinoBaronBot</a></b> ga hush kelibsiz,\niltimos film kodini kiriting.`, {
    reply_markup: {
      inline_keyboard: [
        [{
          text: '🎥 Filmlar kodlari',
          url: process.env.CHANEL
        }]
      ]
    },
    parse_mode: 'HTML'
  });
});

bot.on(':video', async (ctx) => {
  try {
    if (
      ctx.update.channel_post &&
      ctx.chat.id == process.env.BAZE_ID &&
      ctx.update.channel_post.video &&
      ctx.update.channel_post.video.file_id
    ) {
      const counter = await Counter.findOneAndUpdate(
        { name: "videos" },
        { $inc: { value: 1 } },
        { new: true, upsert: true }
      );
  
      const videoId = ctx.update.channel_post.video.file_id;
      console.log(`Received video with ID: ${videoId}`);
  
      await Video.create({
        id: counter.value,
        file_id: videoId
      });
  
      await ctx.reply(`✅ Video saqlandi!\nID: <code>${counter.value}</code>`, {
        parse_mode: 'HTML',
        reply_to_message_id: ctx.update.channel_post.message_id
      });
  
    } else {
      console.warn("⚠️ Video yoki file_id mavjud emas");
    }
  } catch (error) {
    ctx.reply(`❌ Xatolik yuz berdi: ${error.message}`, {
      reply_to_message_id: ctx.update.channel_post?.message_id || ctx.update.message?.message_id
    });
  }
});

bot.on(':text', async (ctx) => {
  if (ctx.update.message) {
    const id = ctx.update.message.text.trim();
    if (!id || isNaN(id)) {
      return ctx.reply('Iltimos, to\'g\'ri film ID ni kiriting.', {
        reply_to_message_id: ctx.update.message.message_id
      });
    }
    const video = await Video.findOne({ id });

    if (!video) {
      ctx.reply('😔 Afsuski bunday kodli film mavjud emas.\n🔎 Yana qarab ko\'ring', {
        reply_to_message_id: ctx.update.message.message_id,
        reply_markup: {
          inline_keyboard: [
            [{
              text: '🎥 Filmlar kodlari',
              url: process.env.CHANEL
            }]
          ]
        }
      })
      return;
    }
    await ctx.replyWithVideo(video.file_id, {
      caption:
        `🎬 <b>Film ID:</b> <code>${id}</code>\n\n` +
        `📡 <b>Bizni ijtimoiy tarmoqlarda kuzating:</b>\n\n` +
        `🔗 <a href="https://t.me/kinobaronorg">Telegram</a>\n` +
        `📷 <a href="https://www.instagram.com/kino_baron">Instagram</a>\n\n` +
        `👁 <i>Yangi filmlar har kuni!</i>`,
      parse_mode: 'HTML',
      reply_to_message_id: ctx.update.message.message_id
    });

  }
})

export default bot;