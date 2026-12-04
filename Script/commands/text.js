const fs = require("fs");
const path = require("path");

const statusPath = path.join(__dirname, "text_status.json");

if (!fs.existsSync(statusPath)) {
  fs.writeFileSync(statusPath, JSON.stringify({ enabled: true }, null, 2));
}

module.exports.config = {
  name: "text",
  version: "1.0.5",
  hasPermssion: 2,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Send text every 5 seconds, with OFF switch",
  commandCategory: "utility",
  usages: "[off] or [count] [text]",
  cooldowns: 2
};

module.exports.run = async function ({ api, event, args }) {
  const statusData = JSON.parse(fs.readFileSync(statusPath));
  const cmd = args[0]?.toLowerCase();

  if (cmd === "off") {
    statusData.enabled = false;
    fs.writeFileSync(statusPath, JSON.stringify(statusData, null, 2));
    const offMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ Text কমান্ডটি 
» 🎀 বন্ধ করা হয়েছে
» 🔇 Status: OFF
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(offMsg, event.threadID, event.messageID);
  }

  if (!statusData.enabled) {
    const disabledMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚫 এই কমান্ডটি বর্তমানে বন্ধ
» ℹ️ Status: Disabled
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(disabledMsg, event.threadID, event.messageID);
  }

  const count = parseInt(args[0]);
  const text = args.slice(1).join(" ");

  if (isNaN(count) || count < 1) {
    const invalidCountMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ কতবার পাঠাতে হবে 
» 😡 তা ঠিকমতো দিন
» 📌 Example:text 5 Hello
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(invalidCountMsg, event.threadID, event.messageID);
  }

  if (!text) {
    const noTextMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❎ পাঠানোর জন্য 
» 🤧 কোনো Text পাওয়া যায়নি
» 📝 Count এর পর Text লিখুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(noTextMsg, event.threadID, event.messageID);
  }

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      api.sendMessage(text, event.threadID);
    }, i * 15000);
  }
};
