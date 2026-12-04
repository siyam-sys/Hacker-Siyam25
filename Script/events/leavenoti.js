const cooldown = new Map();

module.exports.config = {
  name: "leave",
  eventType: ["log:unsubscribe"],
  version: "3.0.0",
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Kick detect with kicker name + frame + cooldown",
  dependencies: {
    "fs-extra": "",
    "path": ""
  }
};

module.exports.run = async function ({ api, event, Users }) {
  try {
    const { createReadStream, existsSync, mkdirSync } = require("fs-extra");
    const { join } = require("path");

    const threadID = event.threadID;
    const leftID = event.logMessageData.leftParticipantFbId;
    const authorID = event.author;

    if (leftID == api.getCurrentUserID()) return;

    if (leftID == authorID) return;

    if (cooldown.has(threadID)) return;
    cooldown.set(threadID, true);
    setTimeout(() => cooldown.delete(threadID), 20000);

    let leftName = global.data.userName.get(leftID);
    if (!leftName) {
      leftName = await Users.getNameUser(leftID);
      global.data.userName.set(leftID, leftName);
    }

    let kickerName = global.data.userName.get(authorID);
    if (!kickerName) {
      kickerName = await Users.getNameUser(authorID);
      global.data.userName.set(authorID, kickerName);
    }

    const msg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚫 গ্রুপ থেকে রিমুভ করা হয়েছে
» 👤 নাম: ${leftName}
» ⚡ লাথি দিছে: ${kickerName}
» 😡 তোমি এই গ্রুপে থাকার 
» 🌚 কোনো যোগ্যাতা নেই ছাগল!
» 🤪 তাই তোমাকে লাথি মেরে গ্রুপ 
» 🐉 থেকে বের করে দেওয়া হলো!
» 🤧 𝐖𝐄𝐋𝐋𝐂𝐎𝐌𝐄 𝐑𝐄𝐌𝐎𝐕𝐄 🫡👋
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

    const folder = join(__dirname, "cache", "leaveGif");
    const gifPath = join(folder, "leave.gif");

    if (!existsSync(folder)) mkdirSync(folder, { recursive: true });

    if (existsSync(gifPath)) {
      return api.sendMessage({
        body: msg,
        attachment: createReadStream(gifPath)
      }, threadID);
    } else {
      return api.sendMessage(msg, threadID);
    }
  } catch (err) {
    console.log("Leave error:", err);
  }
};
