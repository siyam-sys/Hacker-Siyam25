const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "vip",
  version: "1.0.0",
  hasPermssion: 3,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Manage VIP mode & VIP users",
  commandCategory: "Admin",
  usages: "[on|off|add|remove|list] <userID or reply>",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const vipFilePath = path.join(__dirname, "../../Script/commands/cache/vip.json");
  const vipModePath = path.join(__dirname, "../../Script/commands/cache/vipMode.json");

  const loadVIP = () => {
    if (!fs.existsSync(vipFilePath)) return [];
    return JSON.parse(fs.readFileSync(vipFilePath, "utf-8"));
  };

  const saveVIP = (list) => fs.writeFileSync(vipFilePath, JSON.stringify(list, null, 2), "utf-8");

  const loadVIPMode = () => {
    if (!fs.existsSync(vipModePath)) return false;
    const data = JSON.parse(fs.readFileSync(vipModePath, "utf-8"));
    return data.vipMode || false;
  };

  const saveVIPMode = (mode) => fs.writeFileSync(vipModePath, JSON.stringify({ vipMode: mode }, null, 2), "utf-8");

  const subCommand = args[0]?.toLowerCase();

  let targetID = args[1];
  if (!targetID && event.messageReply) targetID = event.messageReply.senderID;

  if (!subCommand) {
    const usageMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚙️ ব্যবহারের নিয়ম
» 📌 vip [on|off|add|remove|list]
» 💬 UID দিন অথবা মেসেজে রিপ্লাই করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(usageMsg, event.threadID);
  }

  let vipList = loadVIP();
  let vipMode = loadVIPMode();

  switch (subCommand) {
    case "on": {
      saveVIPMode(true);
      const onMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🎀 𝐕𝐈𝐏 𝐌𝐎𝐃𝐄 𝐎𝐍
» 👑 এখন শুধু 𝐕𝐈𝐏 ইউজার কমান্ড চালাতে পারবে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(onMsg, event.threadID);
    }

    case "off": {
      saveVIPMode(false);
      const offMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🎀 𝐕𝐈𝐏 𝐌𝐎𝐃𝐄 𝐎𝐅𝐅
» 🌍 এখন সবাই কমান্ড চালাতে পারবে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(offMsg, event.threadID);
    }

    case "add": {
      if (!targetID) {
        const noAddMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ইউজার 𝐈𝐃 পাওয়া যায়নি
» 📌 𝐔𝐬𝐞𝐫𝐈𝐃 দিন অথবা রিপ্লাই করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
        return api.sendMessage(noAddMsg, event.threadID);
      }
      if (vipList.includes(targetID)) {
        const alreadyMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ আগেই 𝐕𝐈𝐏 লিস্টে আছে
» 🆔 𝐔𝐈𝐃: ${targetID}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
        return api.sendMessage(alreadyMsg, event.threadID);
      }
      vipList.push(targetID);
      saveVIP(vipList);
      const addedMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ 𝐕𝐈𝐏 লিস্টে যুক্ত হয়েছে
» 🆔 𝐔𝐈𝐃: ${targetID}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(addedMsg, event.threadID);
    }

    case "remove": {
      if (!targetID) {
        const noRemoveMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ইউজার 𝐈𝐃 পাওয়া যায়নি
» 📌 𝐔𝐬𝐞𝐫𝐈𝐃 দিন অথবা রিপ্লাই করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
        return api.sendMessage(noRemoveMsg, event.threadID);
      }
      if (!vipList.includes(targetID)) {
        const notFoundMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ইউজার 𝐕𝐈𝐏 লিস্টে নেই
» 🆔 𝐔𝐈𝐃: ${targetID}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
        return api.sendMessage(notFoundMsg, event.threadID);
      }
      vipList = vipList.filter((id) => id !== targetID);
      saveVIP(vipList);
      const removedMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🗑️ 𝐕𝐈𝐏 লিস্ট থেকে সরানো হয়েছে
» 🆔 𝐔𝐈𝐃: ${targetID}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(removedMsg, event.threadID);
    }

    case "list": {
      if (vipList.length === 0) {
        const emptyMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🎀 𝐕𝐈𝐏 লিস্ট খালি আছে
» ℹ️ কোনো 𝐕𝐈𝐏 ইউজার নেই
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
        return api.sendMessage(emptyMsg, event.threadID);
      }
      const listLines = vipList.map((id, idx) => `» 👑 ${idx + 1}. ${id}`).join("\n");
      const listMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📋 𝐕𝐈𝐏 𝐔𝐒𝐄𝐑𝐒 (${vipList.length})
${listLines}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(listMsg, event.threadID);
    }

    default: {
      const unknownMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ভুল সাব-কমান্ড
» 📌 ব্যবহার করুন: 
» 😒 on|off|add|remove|list
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(unknownMsg, event.threadID);
    }
  }
};
