module.exports.config = {
  name: "setname",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Change the nickname in your group or the person you tag",
  commandCategory: "Box Chat",
  usages: "[name]",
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
  const { threadID, messageID, senderID, mentions } = event;
  const rawInput = args.join(" ").trim();
  const mention = Object.keys(mentions || {})[0];

  if (!rawInput) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ নতুন 𝐍𝐢𝐜𝐤𝐧𝐚𝐦𝐞 লিখুন
» 📌 𝐔𝐬𝐚𝐠𝐞: ${toBold("setname [name]")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  if (!mention) {
    return api.changeNickname(rawInput, threadID, senderID, (err) => {
      if (err) {
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ 𝐍𝐢𝐜𝐤𝐧𝐚𝐦𝐞 পরিবর্তন ব্যর্থ হয়েছে
» 🆔 𝐔𝐈𝐃: ${toBold(senderID)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID,
          messageID
        );
      }
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ 𝐍𝐢𝐜𝐤𝐧𝐚𝐦𝐞 আপডেট হয়েছে
» 📝 𝐍𝐚𝐦𝐞: ${toBold(rawInput)}
» 🆔 𝐔𝐈𝐃: ${toBold(senderID)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    });
  }

  const targetName = rawInput.replace(mentions[mention], "").trim();
  if (!targetName) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ ইউজারের নতুন নাম দিন
» 🆔 𝐔𝐈𝐃: ${toBold(mention)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  return api.changeNickname(targetName, threadID, mention, (err) => {
    if (err) {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ইউজারের 𝐍𝐢𝐜𝐤𝐧𝐚𝐦𝐞 
» ⭕ বদলানো যায়নি
» 🆔 𝐔𝐈𝐃: ${toBold(mention)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ ট্যাগ করা ইউজারের 
» 🫅 𝐍𝐢𝐜𝐤𝐧𝐚𝐦𝐞 আপডেট হয়েছে
» 📝 𝐍𝐚𝐦𝐞: ${toBold(targetName)}
» 🆔 𝐓𝐚𝐫𝐠𝐞𝐭 𝐔𝐈𝐃: ${toBold(mention)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  });
};
