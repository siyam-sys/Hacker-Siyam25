module.exports.config = {
  name: "status",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "log",
  commandCategory: "System",
  usages: "",
  cooldowns: 3,
  dependencies: {}
};

module.exports.run = async function ({ api, event, Threads }) {
  const { threadID, messageID } = event;

  const dataThread = await Threads.getData(threadID);
  const data = dataThread.data || {};

  const log = data.log == null ? "true" : `${data.log}`;
  const rankup = data.rankup == null ? "false" : `${data.rankup}`;
  const resend = data.resend == null ? "false" : `${data.resend}`;
  const tagadmin = data.tagadmin == null ? "true" : `${data.tagadmin}`;
  const guard = data.guard == null ? "true" : `${data.guard}`;
  const antiout = data.antiout == null ? "true" : `${data.antiout}`;

  const statusMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📊 গ্রুপ স্ট্যাটাস
» 📝 𝐋𝐨𝐠: ${log}
» 📈 𝐑𝐚𝐧𝐤𝐮𝐩: ${rankup}
» ♻️ 𝐑𝐞𝐬𝐞𝐧𝐝: ${resend}
» 👑 𝐓𝐚𝐠 𝐚𝐝𝐦𝐢𝐧: ${tagadmin}
» 🛡️ 𝐀𝐧𝐭𝐢𝐫𝐨𝐛𝐛𝐞𝐫𝐲: ${guard}
» 🚪 𝐀𝐧𝐭𝐢𝐨𝐮𝐭: ${antiout}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

  return api.sendMessage(statusMsg, threadID, messageID);
};
