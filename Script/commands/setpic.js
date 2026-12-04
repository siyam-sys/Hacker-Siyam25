module.exports.config = {
  name: "setpic",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Reply to a photo to set it as bot's profile picture",
  commandCategory: "Admin",
  usages: "[reply to image]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  try {
    if (!event.messageReply || !event.messageReply.attachments || event.messageReply.attachments.length === 0) {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ একটি ছবিতে রিপ্লাই 
» 🐇 করে কমান্ড দিন
» 📌 𝐔𝐬𝐚𝐠𝐞: [𝐫𝐞𝐩𝐥𝐲 𝐭𝐨 𝐢𝐦𝐚𝐠𝐞]
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        event.threadID,
        event.messageID
      );
    }

    const attachment = event.messageReply.attachments[0];
    if (attachment.type !== "photo") {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ শুধুমাত্র ছবিতে রিপ্লাই করুন
» 🖼️ 𝐓𝐲𝐩𝐞: 𝐏𝐡𝐨𝐭𝐨 প্রয়োজন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        event.threadID,
        event.messageID
      );
    }

    const imageUrl = attachment.url;

    api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⏳ 𝐏𝐫𝐨𝐟𝐢𝐥𝐞 ছবি সেট করা হচ্ছে..
» ⏱️ একটু অপেক্ষা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      event.threadID,
      event.messageID
    );

    api.changeAvatarV2(imageUrl, "Updated by 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍", (err) => {
      if (err) {
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ 𝐏𝐫𝐨𝐟𝐢𝐥𝐞 ছবি পরিবর্তন 
» ⭕ ব্যর্থ হয়েছে
» 🔁 পরে আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          event.threadID,
          event.messageID
        );
      }

      api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ 𝐏𝐫𝐨𝐟𝐢𝐥𝐞 ছবি আপডেট 
» 🎀 সম্পন্ন হয়েছে
» 📊 𝐒𝐭𝐚𝐭𝐮𝐬: 𝐔𝐏𝐃𝐀𝐓𝐄𝐃
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        event.threadID,
        event.messageID
      );
    });
  } catch (error) {
    api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ 𝐄𝐫𝐫𝐨𝐫: একটি সমস্যা ঘটেছে
» 🔁 আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      event.threadID,
      event.messageID
    );
  }
};
