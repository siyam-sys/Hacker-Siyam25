module.exports.config = {
  name: "emoji",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Change emoji in group",
  commandCategory: "Group",
  usages: "setemoji [emoji]",
  cooldowns: 3
};

function toBold(str) {
  return String(str ?? "").replace(/[A-Za-z0-9]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
    if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
    return ch;
  });
}

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const emoji = args.join(" ").trim();

  if (!emoji) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ একটি ইমোজি লিখুন
» 📌 𝐔𝐬𝐚𝐠𝐞: ${toBold("setemoji [emoji]")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  return api.changeThreadEmoji(emoji, threadID, (err) => {
    if (err) {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ গ্রুপের 𝐄𝐦𝐨𝐣𝐢 
» 🤧 পরিবর্তন ব্যর্থ হয়েছে
» ⚠️ সঠিক একটি 𝐄𝐦𝐨𝐣𝐢 দিন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ গ্রুপের 𝐄𝐦𝐨𝐣𝐢 
» ☺️ পরিবর্তন হয়েছে
» 😀 𝐍𝐞𝐰 𝐄𝐦𝐨𝐣𝐢: ${emoji}
» 🆔 𝐈𝐃: ${toBold(threadID)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  });
};
