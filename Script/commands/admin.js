module.exports.config = {
  name: "admin",
  version: "2.1.0",
  hasPermssion: 2,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Add temporary or session bot admin with zero syntax, remove admin, and list admins",
  commandCategory: "Admin",
  usages: "admin add 0 [uid/@mention/reply] [10s/33m/1h/1d] | admin remove [uid/@mention/reply] | admin list",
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

function isBotAdmin(uid) {
  const admins = (global.config && global.config.ADMINBOT) || [];
  return admins.map(String).includes(String(uid));
}

function parseDuration(raw) {
  if (!raw) return { type: "session", ms: 0, label: "𝐒𝐞𝐬𝐬𝐢𝐨𝐧 𝐎𝐧𝐥𝐲" };
  const val = String(raw).trim().toLowerCase();
  if (val === "0") return { type: "session", ms: 0, label: "𝐒𝐞𝐬𝐬𝐢𝐨𝐧 𝐎𝐧𝐥𝐲" };
  const match = val.match(/^(\d+)\s*([smhd])$/);
  if (!match) return null;
  const amount = parseInt(match[1], 10);
  const unit = match[2];
  if (!amount || amount <= 0) return { type: "session", ms: 0, label: "𝐒𝐞𝐬𝐬𝐢𝐨𝐧 𝐎𝐧𝐥𝐲" };
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };
  return {
    type: "timed",
    ms: amount * multipliers[unit],
    label: `${amount}${unit}`
  };
}

function extractTargetAndDuration(event, args) {
  const mentions = Object.keys(event.mentions || {});
  const replyID = event.messageReply ? String(event.messageReply.senderID) : null;
  const mentionID = mentions.length > 0 ? String(mentions[0]) : null;
  const restArgs = args.slice(2);

  let targetID = null;
  const durationCandidates = [];

  for (const token of restArgs) {
    const clean = String(token).trim();
    if (!clean) continue;
    if (/^\d{5,}$/.test(clean) && !targetID) {
      targetID = clean;
    } else if (/^0$|^(\d+\s*[smhd])$/i.test(clean)) {
      durationCandidates.push(clean);
    }
  }

  if (!targetID && replyID) targetID = replyID;
  if (!targetID && mentionID) targetID = mentionID;

  const durationRaw = durationCandidates.length > 0 ? durationCandidates[0] : null;
  const duration = parseDuration(durationRaw);

  return { targetID, duration };
}

function ensureStore() {
  if (!Array.isArray(global.config.ADMINBOT)) global.config.ADMINBOT = [];
  if (!global.client.tempAdminTimers) global.client.tempAdminTimers = {};
  if (!global.client.sessionAdmins) global.client.sessionAdmins = {};
  if (!global.client.timedAdmins) global.client.timedAdmins = {};
}

function clearAdminTracking(uid) {
  const id = String(uid);
  if (global.client.tempAdminTimers && global.client.tempAdminTimers[id]) {
    clearTimeout(global.client.tempAdminTimers[id]);
    delete global.client.tempAdminTimers[id];
  }
  if (global.client.sessionAdmins && global.client.sessionAdmins[id]) {
    delete global.client.sessionAdmins[id];
  }
  if (global.client.timedAdmins && global.client.timedAdmins[id]) {
    delete global.client.timedAdmins[id];
  }
}

function removeFromAdminListSilent(uid) {
  const id = String(uid);
  clearAdminTracking(id);
  if (!Array.isArray(global.config.ADMINBOT)) return;
  global.config.ADMINBOT = global.config.ADMINBOT.filter((item) => String(item) !== id);
}

module.exports.run = async function ({ api, event, args, Users }) {
  ensureStore();
  const { threadID, messageID, senderID } = event;

  if (!isBotAdmin(senderID)) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ শুধু বট 𝐀𝐝𝐦𝐢𝐧 এই কমান্ড ব্যবহার করতে পারবেন
» 🆔 𝐔𝐈𝐃: ${toBold(senderID)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  const sub = String(args[0] || "").toLowerCase();

  if (sub === "add") {
    if (String(args[1] || "").trim() !== "0") {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ কমান্ডে ${toBold("0")} থাকা আবশ্যক
» 📌 ${toBold("admin add 0 [uid/@mention/reply] [10s/33m/1h/1d]")}
» 📌 ${toBold("admin add 0 [uid/@mention/reply]")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    const { targetID, duration } = extractTargetAndDuration(event, args);

    if (!targetID) {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ 𝐔𝐈𝐃, 𝐌𝐞𝐧𝐭𝐢𝐨𝐧 অথবা 𝐑𝐞𝐩𝐥𝐲 দিন
» 📌 ${toBold("admin add 0 [uid/@mention/reply] [10s/33m/1h/1d]")}
» 📌 ${toBold("admin add 0 [uid/@mention/reply]")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    if (!duration) {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ভুল সময় ফরম্যাট দিয়েছেন
» ⏱️ ব্যবহার করুন: ${toBold("10s")}, ${toBold("33m")}, ${toBold("1h")}, ${toBold("1d")} অথবা ${toBold("0")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    clearAdminTracking(targetID);
    if (!global.config.ADMINBOT.map(String).includes(String(targetID))) {
      global.config.ADMINBOT.push(String(targetID));
    }

    let targetName = "Unknown";
    try {
      targetName = (await Users.getNameUser(targetID)) || "Unknown";
    } catch (e) {}

    if (duration.type === "session") {
      global.client.sessionAdmins[String(targetID)] = true;
    } else {
      const expiresAt = Date.now() + duration.ms;
      global.client.timedAdmins[String(targetID)] = expiresAt;
      global.client.tempAdminTimers[String(targetID)] = setTimeout(() => {
        removeFromAdminListSilent(targetID);
      }, duration.ms);
    }

    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ✅ নতুন 𝐀𝐝𝐦𝐢𝐧 যুক্ত হয়েছে
» 👤 𝐍𝐚𝐦𝐞: ${toBold(targetName)}
» 🆔 𝐔𝐈𝐃: ${toBold(targetID)}
» ⏳ 𝐃𝐮𝐫𝐚𝐭𝐢𝐨𝐧: ${toBold(duration.label)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  if (sub === "remove" || sub === "rm" || sub === "del") {
    const mentions = Object.keys(event.mentions || {});
    const replyID = event.messageReply ? String(event.messageReply.senderID) : null;
    const mentionID = mentions.length > 0 ? String(mentions[0]) : null;
    const uidArg = args.slice(1).find((t) => /^\d{5,}$/.test(String(t).trim()));
    const targetID = uidArg ? String(uidArg).trim() : (replyID || mentionID);

    if (!targetID) {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ যার 𝐀𝐝𝐦𝐢𝐧 সরাতে চান 
» 😣 তার 𝐔𝐈𝐃 𝐌𝐞𝐧𝐭𝐢𝐨𝐧 বা 𝐑𝐞𝐩𝐥𝐲 দিন
» 📌 ${toBold("admin remove [uid/@mention/reply]")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    const exists = global.config.ADMINBOT.map(String).includes(String(targetID));
    if (!exists) {
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ℹ️ এই ইউজার 𝐀𝐝𝐦𝐢𝐧
» 🎀 তালিকায় নেই
» 🆔 𝐔𝐈𝐃: ${toBold(targetID)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }

    removeFromAdminListSilent(targetID);

    let targetName = "Unknown";
    try {
      targetName = (await Users.getNameUser(targetID)) || "Unknown";
    } catch (e) {}

    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🗑️ 𝐀𝐝𝐦𝐢𝐧 তালিকা থেকে
» 😀 সরানো হয়েছে
» 👤 𝐍𝐚𝐦𝐞: ${toBold(targetName)}
» 🆔 𝐔𝐈𝐃: ${toBold(targetID)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  if (sub === "list" || sub === "all") {
    const admins = global.config.ADMINBOT.map(String);
    const lines = [];
    let idx = 1;

    for (const id of admins) {
      let name = "Unknown";
      try {
        name = (await Users.getNameUser(id)) || "Unknown";
      } catch (e) {}

      let modeText = "𝐏𝐞𝐫𝐦𝐚𝐧𝐞𝐧𝐭";
      if (global.client.sessionAdmins[id]) {
        modeText = "𝐒𝐞𝐬𝐬𝐢𝐨𝐧 𝐎𝐧𝐥𝐲";
      } else if (global.client.timedAdmins[id]) {
        const remSec = Math.max(0, Math.ceil((global.client.timedAdmins[id] - Date.now()) / 1000));
        const mins = Math.floor(remSec / 60);
        const hrs = Math.floor(mins / 60);
        const days = Math.floor(hrs / 24);
        if (days > 0) modeText = `${days}d ${hrs % 24}h left`;
        else if (hrs > 0) modeText = `${hrs}h ${mins % 60}m left`;
        else if (mins > 0) modeText = `${mins}m ${remSec % 60}s left`;
        else modeText = `${remSec}s left`;
      }

      lines.push(`» ${toBold(`${idx++}.`)} ${toBold(name)}`);
      lines.push(`» 🆔 𝐔𝐈𝐃: ${toBold(id)}`);
      lines.push(`» ⏳ 𝐒𝐭𝐚𝐭𝐮𝐬: ${toBold(modeText)}`);
    }

    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📋 𝐀𝐝𝐦𝐢𝐧 𝐋𝐢𝐬𝐭 (${toBold(admins.length)})
${lines.length ? lines.join("\n") : "» কোনো 𝐀𝐝𝐦𝐢𝐧 নেই"}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚙️ 𝐀𝐝𝐦𝐢𝐧 𝐂𝐨𝐦𝐦𝐚𝐧𝐝 𝐆𝐮𝐢𝐝𝐞
» 📌 ${toBold("admin add 0 [uid/@mention/reply] [10s/33m/1h/1d]")}
» 📌 ${toBold("admin add 0 [uid/@mention/reply]")}
» 📌 ${toBold("admin remove [uid/@mention/reply]")}
» 📌 ${toBold("admin list")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
    threadID,
    messageID
  );
};
