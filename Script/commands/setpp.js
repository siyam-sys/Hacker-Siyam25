const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

const OWNER_CREDIT = "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍";

function creditOk() {
  return module.exports.config.credits === OWNER_CREDIT;
}

module.exports.config = {
  name: "setpp",
  version: "1.3.0",
  hasPermssion: 2,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "ছবিতে রিপ্লাই দিয়ে বটের প্রোফাইল পিকচার সেট করুন",
  commandCategory: "Admin",
  usages: "setpp (ছবিতে রিপ্লাই দিন)",
  cooldowns: 10,
  dependencies: {
    "fs-extra": "",
    "axios": ""
  }
};

module.exports.onLoad = function () {
  if (!creditOk()) {
    console.log("❌ [setpp] ক্রেডিট বদলানো হয়েছে, কমান্ড বন্ধ।");
  }
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID, senderID, messageReply } = event;

  if (!creditOk()) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⛔ ক্রেডিট বদলানো হয়েছে
» 🔒 কমান্ড বন্ধ আছে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  const adminBot = (global.config && global.config.ADMINBOT) || [];
  if (!adminBot.map(String).includes(String(senderID))) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ শুধু বট 𝐀𝐝𝐦𝐢𝐧 
» 🎀 ব্যবহার করতে পারবে
» 🆔 𝐔𝐈𝐃: ${String(senderID).replace(/[0-9]/g, d => String.fromCodePoint(0x1d7ce + Number(d)))}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  if (!messageReply || !messageReply.attachments || messageReply.attachments.length === 0) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📸 একটি ছবিতে রিপ্লাই দিন
» 📌 𝐔𝐬𝐚𝐠𝐞: 𝐬𝐞𝐭𝐩𝐩
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  const attachment = messageReply.attachments[0];
  if (attachment.type !== "photo") {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ এটা ছবি নয়
» 🖼️ 𝐓𝐲𝐩𝐞: 𝐏𝐡𝐨𝐭𝐨 প্রয়োজন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  const imgPath = path.join(cacheDir, `setpp_${Date.now()}.jpg`);

  try {
    fs.ensureDirSync(cacheDir);

    const res = await axios.get(attachment.url, { responseType: "arraybuffer" });
    fs.writeFileSync(imgPath, Buffer.from(res.data));

    api.changeAvatar(fs.createReadStream(imgPath), "", null, (err) => {
      fs.removeSync(imgPath);

      if (err) {
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ পিকচার সেট হয়নি
» 🔁 আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID
        );
      }

      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ 𝐍𝐄𝐖 𝐏𝐈𝐂 𝐒𝐄𝐓
» 🖼️ নতুন পিক সেট হয়েছে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID
      );
    });
  } catch (e) {
    if (fs.existsSync(imgPath)) fs.removeSync(imgPath);
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ কিছু সমস্যা হয়েছে
» ⚠️ 𝐄𝐫𝐫𝐨𝐫:প্রোফাইল আপডেট ব্যর্থ
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }
};
