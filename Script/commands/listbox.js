module.exports.config = {
  name: "listbox",
  version: "2.0.1",
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  hasPermssion: 2,
  description: "[Ban/Unban/Del/Out] Manage all group threads",
  commandCategory: "Admin",
  usages: "[page/all]",
  cooldowns: 5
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

module.exports.handleReply = async function ({ api, event, Threads, handleReply }) {
  const { threadID, messageID } = event;
  if (String(event.senderID) !== String(handleReply.author)) return;

  const moment = require("moment-timezone");
  const time = moment.tz("Asia/Dhaka").format("HH:mm:ss | DD/MM/YYYY");

  const args = String(event.body || "").trim().split(/\s+/);
  const action = (args[0] || "").toLowerCase();
  const index = parseInt(args[1], 10) - 1;

  if (isNaN(index) || !handleReply.groupid[index]) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("INVALID NUMBER")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  const idgr = handleReply.groupid[index];
  const groupName = handleReply.groupName[index];

  try {
    if (action === "ban") {
      const data = (await Threads.getData(idgr)).data || {};
      data.banned = 1;
      data.dateAdded = time;

      await Threads.setData(idgr, { data });
      if (global.data && global.data.threadBanned) {
        global.data.threadBanned.set(idgr, { dateAdded: time });
      }

      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚫 ${toBold("BAN SUCCESS")}
» 🔷 ${toBold("Name")}: ${toBold(groupName)}
» 🔰 ${toBold("TID")}: ${toBold(idgr)}
» ⏰ ${toBold("Time")}: ${toBold(time)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    if (["unban", "ub"].includes(action)) {
      const data = (await Threads.getData(idgr)).data || {};
      data.banned = 0;
      data.dateAdded = null;

      await Threads.setData(idgr, { data });
      if (global.data && global.data.threadBanned) {
        global.data.threadBanned.delete(idgr);
      }

      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ ${toBold("UNBAN SUCCESS")}
» 🔷 ${toBold("Name")}: ${toBold(groupName)}
» 🔰 ${toBold("TID")}: ${toBold(idgr)}
» ⏰ ${toBold("Time")}: ${toBold(time)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    if (action === "del") {
      await Threads.delData(idgr);

      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🗑️ ${toBold("DELETE SUCCESS")}
» 🔷 ${toBold("Name")}: ${toBold(groupName)}
» 🔰 ${toBold("TID")}: ${toBold(idgr)}
» ✔️ ${toBold("Data Removed Successfully")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    if (action === "out") {
      api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 👋 ${toBold("LEAVING GROUP")}
» 🔷 ${toBold(groupName)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        idgr,
        () => api.removeUserFromGroup(api.getCurrentUserID(), idgr)
      );

      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ ${toBold("OUT SUCCESS")}
» 🔷 ${toBold("Name")}: ${toBold(groupName)}
» 🔰 ${toBold("TID")}: ${toBold(idgr)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ ${toBold("Unknown Action")}
» 📌 ${toBold("ban | unban | del | out")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  } catch (e) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("Error Occurred")}
» 🔁 আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }
};

module.exports.run = async function ({ api, event, args }) {
  let threadList = [];

  try {
    const data = await api.getThreadList(100, null, ["INBOX"]);

    for (const thread of data) {
      if (thread.isGroup) {
        threadList.push({
          name: thread.name || "No Name",
          id: thread.threadID,
          count: thread.messageCount
        });
      }
    }
  } catch (e) {}

  if (!threadList.length) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("No Group Found")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      event.threadID,
      event.messageID
    );
  }

  threadList.sort((a, b) => b.count - a.count);

  let page = 1;
  const limit = 30;

  if (args[0] && args[0].toLowerCase() !== "all") {
    page = parseInt(args[0], 10) || 1;
  }

  const totalPage = Math.ceil(threadList.length / limit);
  const isAll = args[0] && args[0].toLowerCase() === "all";
  const groups = isAll
    ? threadList
    : threadList.slice((page - 1) * limit, page * limit);

  const groupid = [];
  const groupName = [];
  const groupBlocks = [];

  groups.forEach((g, i) => {
    groupBlocks.push(
`» ${toBold(`${i + 1}.`)} ${toBold(g.name)}
» 🔰 ${toBold("TID")}: ${toBold(g.id)}
» 💬 ${toBold("Msg")}: ${toBold(g.count)}`
    );
    groupid.push(g.id);
    groupName.push(g.name);
  });

  const pageLine = !isAll ? `» 📄 ${toBold("Page")}: ${toBold(`${page}/${totalPage}`)}\n` : "";

  const msg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📦 ${toBold("GROUP LIST")}
» 🔢 ${toBold("Total Groups")}: ${toBold(threadList.length)}
───────────────
${groupBlocks.join("\n───────────────\n")}
───────────────
${pageLine}» ⚙️ ${toBold("COMMANDS")}
» 🚫 ${toBold("ban + number")}
» ✅ ${toBold("unban + number")}
» 🗑️ ${toBold("del + number")}
» 👋 ${toBold("out + number")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

  return api.sendMessage(msg, event.threadID, (err, info) => {
    if (err || !info) return;
    global.client.handleReply.push({
      name: this.config.name,
      author: event.senderID,
      messageID: info.messageID,
      groupid,
      groupName,
      type: "reply"
    });
  }, event.messageID);
};
