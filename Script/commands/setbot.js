module.exports.config = {
  name: "setbot",
  version: "1.0.3",
  hasPermssion: 2,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Command Prompt",
  commandCategory: "utilities",
  cooldowns: 5,
  dependencies: {
    "axios": ""
  }
};

module.exports.languages = {
  vi: {
    returnResult: "Đây là kết quả phù hợp: \n",
    returnNull: "Không tìm thấy kết quả dựa vào tìm kiếm của bạn!"
  },
  en: {
    returnResult: "This is your result: \n",
    returnNull: "There is no result with your input!"
  }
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

module.exports.handleEvent = async function ({ api, event }) {
  const moment = require("moment-timezone");
  const nowTime = moment.tz("Asia/Dhaka").format("hh:mm:ss");
  const sec = moment.tz("Asia/Dhaka").format("ss");
  const admins = global.config.ADMINBOT || [];

  if (nowTime == "12:00:" + sec && Number(sec) < 6) {
    for (const adminID of admins) {
      setTimeout(() => {
        api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🕒 𝐍𝐨𝐰: ${toBold(nowTime)}
» ❗ বট অটো-রিস্টার্ট হচ্ছে...
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          adminID,
          () => process.exit(1)
        );
      }, 1000);
    }
  }
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;

  if (!args[0]) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🛠️ ${toBold("BOT FULL SETTINGS")}
» 🔹 ${toBold("Manage Settings")}
» [1] ${toBold("Prefix")}
» [2] ${toBold("Bot Name")}
» [3] ${toBold("List of Admins")}
» [4] ${toBold("Language")}
» [5] ${toBold("Auto-restart")}
» 🔹 ${toBold("Operations Management")}
» [6] ${toBold("Check for Updates")}
» [7] ${toBold("Banned Users List")}
» [8] ${toBold("Banned Groups List")}
» [9] ${toBold("Send Notification to All Groups")}
» [10] ${toBold("Search UID by Username")}
» [11] ${toBold("Search Box TID by Name")}
» [12] ${toBold("Change Emoji Box")}
» [13] ${toBold("Rename the Box")}
» [14] ${toBold("View Info Box")}
» 👉 নম্বর লিখে এই মেসেজে রিপ্লাই দিন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      (error, info) => {
        if (error) return;
        global.client.handleReply.push({
          name: this.config.name,
          messageID: info.messageID,
          author: senderID,
          type: "choose"
        });
      },
      messageID
    );
  }
};

module.exports.handleReply = async function ({ api, event, handleReply, Users, Threads }) {
  const { threadID, messageID, senderID, body } = event;
  const { userName } = global.data;
  const list = [];
  let indexNum = 1;

  switch (handleReply.type) {
    case "choose": {
      switch (String(body || "").trim()) {
        case "1": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🌟 ${toBold("Bot Prefix")}: ${toBold(global.config.PREFIX)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        }

        case "2": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🤖 ${toBold("Bot Name")}: ${toBold(global.config.BOTNAME)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        }

        case "3": {
          const adminList = global.config.ADMINBOT || [];
          const formattedAdmins = [];
          for (const id of adminList) {
            if (parseInt(id)) {
              const name = (userName && userName.get(id)) || (await Users.getNameUser(id));
              formattedAdmins.push(`» 👑 ${toBold(name)} - ${toBold(id)}`);
            }
          }
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📋 ${toBold("Bot Admins List")}
${formattedAdmins.join("\n")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        }

        case "4": {
          const langLabel = global.config.language === "vi" ? "Vietnamese" : global.config.language === "en" ? "English" : String(global.config.language || "Default");
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🌐 ${toBold("Language")}: ${toBold(langLabel)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        }

        case "5": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ♻️ ${toBold("Auto-restart")}: প্রতিদিন ${toBold("12:00")} সময়ে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        }

        case "6": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📦 ${toBold("Current Version")}: ${toBold(global.config.version)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        }

        case "7": {
          const bannedUsers = global.data.userBanned.keys();
          for (const uid of bannedUsers) {
            const name = (userName && userName.get(uid)) || (await Users.getNameUser(uid));
            list.push(`» ${toBold(`${indexNum++}.`)} ${toBold(name)}\n» 🆔 ${toBold("UID")}: ${toBold(uid)}`);
          }
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚫 ব্যান হওয়া ইউজার সংখ্যা: ${toBold(list.length)}
${list.length ? list.join("\n") : "» কোনো ব্যান ইউজার নেই"}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID
          );
        }

        case "8": {
          const bannedThreads = global.data.threadBanned.keys();
          for (const tid of bannedThreads) {
            const tInfo = global.data.threadInfo && global.data.threadInfo.get(tid);
            const tName = (tInfo && tInfo.threadName) || "নাম পাওয়া যায়নি";
            list.push(`» ${toBold(`${indexNum++}.`)} ${toBold(tName)}\n» 🆔 ${toBold("TID")}: ${toBold(tid)}`);
          }
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚫 ব্যান হওয়া গ্রুপ সংখ্যা: ${toBold(list.length)}
${list.length ? list.join("\n") : "» কোনো ব্যান গ্রুপ নেই"}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID
          );
        }

        case "9": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📢 সব গ্রুপে পাঠানোর 
» 🤡 নোটিফিকেশন লিখে রিপ্লাই দিন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            (error, info) => {
              if (error) return;
              global.client.handleReply.push({
                name: this.config.name,
                messageID: info.messageID,
                author: senderID,
                type: "sendnoti"
              });
            },
            messageID
          );
        }

        case "10": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🔍 ${toBold("Username")} লিখে এই মেসেজে রিপ্লাই দিন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            (error, info) => {
              if (error) return;
              global.client.handleReply.push({
                name: this.config.name,
                messageID: info.messageID,
                author: senderID,
                type: "getuid"
              });
            },
            messageID
          );
        }

        case "11": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🔍 গ্রুপের নাম লিখে 
» 👏 এই মেসেজে রিপ্লাই দিন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            (error, info) => {
              if (error) return;
              global.client.handleReply.push({
                name: this.config.name,
                messageID: info.messageID,
                author: senderID,
                type: "gettidbox"
              });
            },
            messageID
          );
        }

        case "12": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 😀 নতুন ${toBold("Emoji")} লিখে এই মেসেজে রিপ্লাই দিন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            (error, info) => {
              if (error) return;
              global.client.handleReply.push({
                name: this.config.name,
                messageID: info.messageID,
                author: senderID,
                type: "emojibox"
              });
            },
            messageID
          );
        }

        case "13": {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✏️ গ্রুপের নতুন নাম লিখে 
» 🐸 এই মেসেজে রিপ্লাই দিন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            (error, info) => {
              if (error) return;
              global.client.handleReply.push({
                name: this.config.name,
                messageID: info.messageID,
                author: senderID,
                type: "namebox"
              });
            },
            messageID
          );
        }

        case "14": {
          const info = await api.getThreadInfo(threadID);
          const totalMembers = info.participantIDs.length;
          let maleCount = 0;
          let femaleCount = 0;
          for (const key in info.userInfo) {
            const gender = info.userInfo[key].gender;
            if (gender === "MALE") maleCount++;
            else if (gender === "FEMALE") femaleCount++;
          }
          const adminCount = info.adminIDs.length;
          const msgCount = info.messageCount;
          const emoji = info.emoji || "—";
          const threadName = info.threadName || "Unknown";
          const approval = info.approvalMode === 0 ? "Turn off" : info.approvalMode === 1 ? "Turn on" : "N/A";

          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✨ ${toBold("Name")}: ${toBold(threadName)}
» 🆔 ${toBold("ID Box")}: ${toBold(threadID)}
» 👀 ${toBold("Approve")}: ${toBold(approval)}
» 😀 ${toBold("Emoji")}: ${emoji}
» 👥 ${toBold("Members")}: ${toBold(totalMembers)}
» 👦 ${toBold("Male")}: ${toBold(maleCount)}
» 👩 ${toBold("Female")}: ${toBold(femaleCount)}
» 👮 ${toBold("Admins")}: ${toBold(adminCount)}
» 💬 ${toBold("Messages")}: ${toBold(msgCount)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID
          );
        }

        default:
          return;
      }
    }

    case "sendnoti": {
      const allThreads = global.data.allThreadID || [];
      const senderName = await Users.getNameUser(senderID);
      let sentCount = 0;
      const failedThreads = [];

      for (const tid of allThreads) {
        if (!(isNaN(parseInt(tid)) || tid == threadID)) {
          api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📢 ${toBold("Notice from Admin")}: ${toBold(senderName)}
» 📝 ${body}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            tid,
            (err) => {
              if (err) failedThreads.push(tid);
            }
          );
          sentCount++;
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }

      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ সফলভাবে পাঠানো হয়েছে: ${toBold(sentCount)} গ্রুপে
» ❌ ব্যর্থ হয়েছে: ${toBold(failedThreads.length)} গ্রুপে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    case "getuid": {
      api.getUserID(String(body || ""), (err, res) => {
        if (err || !res || res.length === 0) {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ কোনো ${toBold("UID")} পাওয়া যায়নি
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        }
        const results = res.map((u) => `» 👤 ${toBold("Name")}: ${toBold(u.name)}\n» 🆔 ${toBold("UID")}: ${toBold(u.userID)}`).join("\n");
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
${results}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID
        );
      });
      break;
    }

    case "gettidbox": {
      try {
        const query = String(body || "").toLowerCase();
        const allBoxes = (await Threads.getAll(["threadID", "threadInfo"])).filter((item) => !!item.threadInfo);
        const matched = allBoxes
          .filter((item) => (item.threadInfo.threadName || "").toLowerCase().includes(query))
          .map((item, idx) => `» ${toBold(`${idx + 1}.`)} ${toBold(item.threadInfo.threadName || "Unknown")} - ${toBold(item.threadID)}`);

        if (matched.length > 0) {
          return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🔎 ${toBold("Search Result")}
${matched.join("\n")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID
          );
        }
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ কোনো গ্রুপ পাওয়া যায়নি
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID,
          messageID
        );
      } catch (e) {
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("Error")}: তথ্য খুঁজতে সমস্যা হয়েছে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID
        );
      }
    }

    case "namebox": {
      try {
        const newName = String(body || "");
        api.setTitle(newName, threadID, messageID);
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ গ্রুপের নাম পরিবর্তন হয়েছে
» 📝 ${toBold("New Name")}: ${toBold(newName)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID
        );
      } catch (e) {
        return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ গ্রুপের নাম পরিবর্তন ব্যর্থ হয়েছে
» 🔁 পরে আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID
        );
      }
    }

    case "emojibox": {
      try {
        const newEmoji = String(body || "").trim();
        api.changeThreadEmoji(newEmoji, threadID, () => {
          api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ গ্রুপের ${toBold("Emoji")} পরিবর্তন হয়েছে
» 😀 ${toBold("New Emoji")}: ${newEmoji}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
            threadID,
            messageID
          );
        });
      } catch (e) {
        api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("Emoji")} পরিবর্তন ব্যর্থ হয়েছে
» 🔁 পরে আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          threadID
        );
      }
      break;
    }
  }
};
