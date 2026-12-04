const num = 6;
const timee = 60;

module.exports.config = {
  name: "spamban",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: `১ মিনিটে ${num}টি কমান্ড দিলে অটো ব্যান`,
  commandCategory: "System",
  usages: "x",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  const msg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🛡️ 𝐀𝐧𝐭𝐢 𝐒𝐩𝐚𝐦 𝐒𝐲𝐬𝐭𝐞𝐦
» ⏱️ 𝐓𝐈𝐌𝐄: ${timee} সেকেন্ড
» 🚫 𝐋𝐈𝐌𝐈𝐓: ${num}টি কমান্ড
» ⚠️ লিমিট পার হলে অটো ব্যান
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
  return api.sendMessage(msg, event.threadID, event.messageID);
};

module.exports.handleEvent = async function ({ Users, Threads, api, event }) {
  const { senderID, threadID } = event;

  if (!global.client.autoban) global.client.autoban = {};

  const threadSetting = global.data.threadData.get(threadID) || {};
  const prefix = threadSetting.PREFIX || global.config.PREFIX;
  if (!event.body || event.body.indexOf(prefix) != 0) return;

  const now = Date.now();
  let rec = global.client.autoban[senderID];

  if (!rec || rec.timeStart + timee * 1000 <= now) {
    global.client.autoban[senderID] = { timeStart: now, number: 1 };
    return;
  }

  rec.number++;
  if (rec.number < num) return;

  const dataUser = (await Users.getData(senderID)) || {};
  const data = dataUser.data || {};
  if (data.banned == true) return;

  let namethread = "Unknown";
  try {
    const t = (await Threads.getData(threadID)).threadInfo;
    namethread = (t && t.threadName) || "Unknown";
  } catch (e) {}

  const moment = require("moment-timezone");
  const timeDate = moment.tz("Asia/Dhaka").format("DD/MM/YYYY HH:mm:ss");
  const reason = `স্প্যাম: ${timee} সেকেন্ডে ${num}টি কমান্ড`;

  data.banned = true;
  data.reason = reason;
  data.dateAdded = timeDate;
  await Users.setData(senderID, { data });
  global.data.userBanned.set(senderID, { reason, dateAdded: timeDate });

  global.client.autoban[senderID] = { timeStart: now, number: 0 };

  const userMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚫 𝐔𝐬𝐞𝐫 𝐁𝐚𝐧𝐧𝐞𝐝
» 👤 𝐍𝐀𝐌𝐄: ${dataUser.name || "Unknown"}
» 🆔 𝐔𝐒𝐄𝐑 𝐈𝐃: ${senderID}
» 📛 𝐑𝐄𝐀𝐒𝐎𝐍: ${reason}
» 🕒 𝐓𝐈𝐌𝐄: ${timeDate}
» ✅ রিপোর্ট করা হয়েছে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

  api.sendMessage(userMsg, threadID, () => {
    const adminMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚨 𝐒𝐩𝐚𝐦 𝐑𝐞𝐩𝐨𝐫𝐭
» 👤 𝐍𝐀𝐌𝐄: ${dataUser.name || "Unknown"}
» 🆔 𝐔𝐒𝐄𝐑 𝐈𝐃: ${senderID}
» 💬 𝐆𝐑𝐎𝐔𝐏: ${namethread}
» 🆔 𝐆𝐑𝐎𝐔𝐏 𝐈𝐃: ${threadID}
» 📛 𝐑𝐄𝐀𝐒𝐎𝐍: ${reason}
» 🕒 𝐓𝐈𝐌𝐄: ${timeDate}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    for (const ad of global.config.ADMINBOT) api.sendMessage(adminMsg, ad);
  });
};
