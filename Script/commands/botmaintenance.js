
const moment = require("moment-timezone");
const maintenance = require("../../runtime/botMaintenance.js");

module.exports = {
  config: {
    name: "botmaintenance",
    aliases: [],
    version: "1.0.0",
    author: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
    countDown: 3,
    role: 2,
    description: "Admin-only bot maintenance switch",
    category: "system",
    guide: { en: "bot on | bot off" }
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;
    const admins = (global.GoatBot.config.adminBot || []).map(String);
    if (!admins.includes(String(senderID))) return;

    const action = String(args[0] || "").toLowerCase();
    const tzNow = moment().tz("Asia/Dhaka");
    const dateStr = tzNow.format("DD MMM YYYY");
    const timeStr = tzNow.format("hh:mm:ss A");

    if (action === "off") {
      if (!maintenance.turnOff()) {
        return api.sendMessage(
          `» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚙️ 𝗕𝗢𝗧 𝗠𝗔𝗜𝗡𝗧𝗘𝗡𝗔𝗡𝗖𝗘
» 🎀 বট ইতিমধ্যেই বন্ধ আছে।
───────────────
» 🧚‍♀️𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID, messageID
        );
      }
      return api.sendMessage(
        `» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ 𝗕𝗢𝗧 𝗢𝗙𝗙
» ⭕ লগ আউট করা হচ্ছে..।
───────────────
» 🧚‍♀️𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID, messageID
      );
    }

    if (action === "on") {
      const result = maintenance.turnOn();
      if (!result.changed) {
        return api.sendMessage(
          `» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚙️ 𝗕𝗢𝗧 𝗠𝗔𝗜𝗡𝗧𝗘𝗡𝗔𝗡𝗖𝗘
» ✅ বট আগে থেকেই চালু আছে।
───────────────
» 🧚‍♀️𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID, messageID
        );
      }
      const seconds = Math.floor(result.duration / 1000);
      const duration = seconds < 60
        ? seconds + " সেকেন্ড"
        : Math.floor(seconds / 60) + " মিনিট " + (seconds % 60) + " সেকেন্ড";
      return api.sendMessage(
        `» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
━━━━━━━━━━━━━━━━
» 🔓 বট আইডি আবার 
» 🎀 লগইন হয়েছে।
» 🍪 কুকি নতুন করে 
» 😣 বসানো হয়েছে।
» 🚀 সবকিছু ঠিকঠাক 
» 😀 বট এখন চালু আছে।
» 🕒 𝐓𝐈𝐌𝐄: ${timeStr}
» 📅 𝐃𝐀𝐓𝐄: ${dateStr}
» ⏱️ 𝐃𝐔𝐑𝐀𝐓𝐈𝐎𝐍: ${duration}
━━━━━━━━━━━━━━━━
» 🧚‍♀️𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID, messageID
      );
    }
  }
};
