module.exports.config = {
  name: "spam",
  version: "",
  hasPermssion: 2,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "",
  commandCategory: "spam",
  usages: "[msg] [amount]",
  cooldowns: 5,
  dependencies: ""
};

module.exports.run = function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const adminBot = global.config?.ADMINBOT || [];
  const isAdmin = adminBot.map(id => String(id)).includes(String(senderID));

  if (!isAdmin) {
    const denyMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⛔ শুধু  𝐌𝐑_𝐒𝐈𝐘𝐀𝐌 এই কমান্ড 
» ☺️ ব্যবহার করতে পারবে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(denyMsg, threadID, messageID);
  }

  if (args.length < 2) {
    const usageMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ ব্যবহারের নিয়ম সঠিক নয়
» 📌 ${global.config.PREFIX}spam [msg] [amount]
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(usageMsg, threadID, messageID);
  }

  const msg = args[0];
  const count = parseInt(args[1], 10);

  if (isNaN(count) || count < 1) {
    const countErrMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ সঠিক সংখ্যা দিন
» 🔢 𝐀𝐦𝐨𝐮𝐧𝐭 অবশ্যই ১ 
» 😀 বা তার বেশি হতে হবে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(countErrMsg, threadID, messageID);
  }

  for (let i = 0; i < count; i++) {
    api.sendMessage(msg, threadID);
  }
};
