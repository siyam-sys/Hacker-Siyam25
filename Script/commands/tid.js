module.exports.config = {
  name: "tid",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Get box id",
  commandCategory: "group",
  usages: "tid",
  cooldowns: 5,
  dependencies: ""
};

module.exports.run = async function ({ api, event }) {
  const tidMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🆔 𝐓𝐡𝐫𝐞𝐚𝐝 𝐈𝐃
» 📌 ${event.threadID}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
  return api.sendMessage(tidMsg, event.threadID, event.messageID);
};
