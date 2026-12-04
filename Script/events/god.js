const logger = require("../../utils/log");

const cooldown = new Map();
const seen = new Map();

function isDuplicate(event) {
  const key = [
    event.threadID,
    event.logMessageType,
    event.messageID || "",
    event.author || "",
    JSON.stringify(event.logMessageData || {})
  ].join("|");
  const now = Date.now();
  for (const [k, t] of seen) {
    if (now - t > 15000) seen.delete(k);
  }
  if (seen.has(key)) return true;
  seen.set(key, now);
  return false;
}

function dhakaTime() {
  return new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    hour12: true,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }) + " BD";
}

function uptime() {
  const u = process.uptime();
  const d = Math.floor(u / 86400);
  const h = Math.floor((u % 86400) / 3600);
  const m = Math.floor((u % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

function ram() {
  return (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1) + " MB";
}

async function safeName(api, uid) {
  try {
    const info = await api.getUserInfo(uid);
    return info[uid]?.name || String(uid);
  } catch {
    return String(uid);
  }
}

async function getThreadName(api, threadID) {
  try {
    const info = await api.getThreadInfo(threadID);
    return info.threadName || info.name || "𝐔𝐧𝐤𝐧𝐨𝐰𝐧";
  } catch {
    return "𝐔𝐧𝐤𝐧𝐨𝐰𝐧";
  }
}

function getBotAdmins() {
  const c = global.config || {};
  const list = c.ADMINBOT || c.adminBot || c.admins || [];
  return Array.isArray(list) ? list.map(String) : [];
}

async function getGroupAdmins(api, threadID) {
  try {
    const info = await api.getThreadInfo(threadID);
    return (info.adminIDs || []).map(a => String(a.id));
  } catch {
    return [];
  }
}

function buildReport(icon, tag, task, rows, extra) {
  const lines = [];
  lines.push(`» ${icon} ${tag} ┃ ${task}`);
  rows.forEach(r => {
    lines.push(`» ${r.label}: ${r.value}`);
  });
  if (extra && extra.length) {
    extra.forEach(l => {
      lines.push(`» ${l}`);
    });
  }
  lines.push(`» ⏰ ${dhakaTime()}`);
  lines.push(`» 📊 ${uptime()} ┃ 💾 ${ram()}`);

  return (
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
${lines.join("\n")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`
  );
}

module.exports.config = {
  name: "god",
  eventType: [
    "log:unsubscribe",
    "log:subscribe",
    "log:thread-name",
    "log:thread-icon",
    "log:thread-color",
    "log:thread-emoji",
    "log:user-nickname",
    "log:thread-admins",
    "log:thread-approval-mode",
    "log:thread-call",
    "log:message-unsend",
    "log:message-edit"
  ],
  version: "5.0.0",
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "👑 GOD Event Logger — Premium UI",
  envConfig: {
    enable: true,
    forwardToGroupAdmins: false,
    forwardToBotAdmins: true,
    notifyBotAddRemove: true,
    rateLimit: 1500
  }
};

module.exports.run = async function ({ api, event, Threads }) {
  const cfg = Object.assign({}, this.config.envConfig, global.configModule?.[this.config.name] || {});
  if (!cfg.enable) return;

  const type = event.logMessageType;
  const botID = String(api.getCurrentUserID());

  if (type === "log:subscribe") {
    const added = event.logMessageData.addedParticipants || [];
    const botAdded = added.some(i => String(i.userFbId) === botID);
    if (!botAdded || !cfg.notifyBotAddRemove) return;
  }
  if (type === "log:unsubscribe") {
    const botLeft = String(event.logMessageData.leftParticipantFbId) === botID;
    if (!botLeft || !cfg.notifyBotAddRemove) return;
  }

  if (isDuplicate(event)) return;

  const limit = cfg.rateLimit || 1500;
  const ck = event.threadID + "|" + type;
  if (cooldown.has(ck) && Date.now() - cooldown.get(ck) < limit) return;
  cooldown.set(ck, Date.now());

  let task = "";
  let icon = "📍";
  let tag = "𝐄𝐕𝐄𝐍𝐓";
  let extra = [];

  try {
    switch (type) {
      case "log:thread-name": {
        const newName = event.logMessageData.name || "𝐔𝐧𝐤𝐧𝐨𝐰𝐧";
        const cached = await Threads.getData(event.threadID);
        const oldName = cached?.name || "(𝐧𝐨𝐭 𝐬𝐚𝐯𝐞𝐝)";
        icon = "📝";
        tag = "𝐆𝐑𝐎𝐔𝐏 𝐍𝐀𝐌𝐄";
        task = "𝐆𝐫𝐨𝐮𝐩 𝐧𝐚𝐦𝐞 𝐮𝐩𝐝𝐚𝐭𝐞𝐝";
        extra.push(`𝐎𝐥𝐝 ➜ ${oldName}`);
        extra.push(`𝐍𝐞𝐰 ➜ ${newName}`);
        await Threads.setData(event.threadID, { name: newName });
        break;
      }

      case "log:thread-icon":
        icon = "🖼️";
        tag = "𝐆𝐑𝐎𝐔𝐏 𝐈𝐂𝐎𝐍";
        task = "𝐆𝐫𝐨𝐮𝐩 𝐢𝐜𝐨𝐧 𝐜𝐡𝐚𝐧𝐠𝐞𝐝";
        break;

      case "log:thread-color":
        icon = "🎨";
        tag = "𝐓𝐇𝐄𝐌𝐄 𝐂𝐎𝐋𝐎𝐑";
        task = "𝐓𝐡𝐞𝐦𝐞 𝐜𝐨𝐥𝐨𝐫 𝐜𝐡𝐚𝐧𝐠𝐞𝐝";
        break;

      case "log:thread-emoji":
        icon = "😀";
        tag = "𝐄𝐌𝐎𝐉𝐈";
        task = "𝐆𝐫𝐨𝐮𝐩 𝐞𝐦𝐨𝐣𝐢 𝐜𝐡𝐚𝐧𝐠𝐞𝐝";
        break;

      case "log:user-nickname": {
        const name = await safeName(api, event.logMessageData.participant_id);
        icon = "🏷️";
        tag = "𝐍𝐈𝐂𝐊𝐍𝐀𝐌𝐄";
        task = "𝐍𝐢𝐜𝐤𝐧𝐚𝐦𝐞 𝐮𝐩𝐝𝐚𝐭𝐞𝐝";
        extra.push(`𝐔𝐬𝐞𝐫 ➜ ${name}`);
        extra.push(`𝐍𝐢𝐜𝐤 ➜ ${event.logMessageData.nickname || "(𝐜𝐥𝐞𝐚𝐫𝐞𝐝)"}`);
        break;
      }

      case "log:thread-admins": {
        const name = await safeName(api, event.logMessageData.TARGET_ID);
        const add = event.logMessageData.ADMIN_EVENT === "add_admin";
        icon = add ? "👑" : "🚫";
        tag = add ? "𝐀𝐃𝐌𝐈𝐍 𝐀𝐃𝐃𝐄𝐃" : "𝐀𝐃𝐌𝐈𝐍 𝐑𝐄𝐌𝐎𝐕𝐄𝐃";
        task = add ? "𝐍𝐞𝐰 𝐚𝐝𝐦𝐢𝐧 𝐚𝐩𝐩𝐨𝐢𝐧𝐭𝐞𝐝" : "𝐀𝐝𝐦𝐢𝐧 𝐫𝐞𝐦𝐨𝐯𝐞𝐝";
        extra.push(`𝐔𝐬𝐞𝐫 ➜ ${name}`);
        break;
      }

      case "log:thread-approval-mode":
        icon = "🔐";
        tag = "𝐀𝐏𝐏𝐑𝐎𝐕𝐀𝐋";
        task = `𝐌𝐨𝐝𝐞: ${event.logMessageData.APPROVAL_MODE}`;
        break;

      case "log:thread-call": {
        const started = event.logMessageData.event === "group_call_started";
        icon = "📞";
        tag = started ? "𝐂𝐀𝐋𝐋 𝐒𝐓𝐀𝐑𝐓" : "𝐂𝐀𝐋𝐋 𝐄𝐍𝐃";
        task = started ? "𝐆𝐫𝐨𝐮𝐩 𝐜𝐚𝐥𝐥 𝐬𝐭𝐚𝐫𝐭𝐞𝐝" : "𝐆𝐫𝐨𝐮𝐩 𝐜𝐚𝐥𝐥 𝐞𝐧𝐝𝐞𝐝";
        break;
      }

      case "log:message-unsend":
        icon = "🗑️";
        tag = "𝐌𝐒𝐆 𝐃𝐄𝐋𝐄𝐓𝐄𝐃";
        task = "𝐌𝐞𝐬𝐬𝐚𝐠𝐞 𝐝𝐞𝐥𝐞𝐭𝐞𝐝";
        break;

      case "log:message-edit":
        icon = "✏️";
        tag = "𝐌𝐒𝐆 𝐄𝐃𝐈𝐓𝐄𝐃";
        task = "𝐌𝐞𝐬𝐬𝐚𝐠𝐞 𝐞𝐝𝐢𝐭𝐞𝐝";
        break;

      case "log:subscribe":
        icon = "🤖";
        tag = "𝐁𝐎𝐓 𝐀𝐃𝐃𝐄𝐃";
        task = "𝐁𝐨𝐭 𝐚𝐝𝐝𝐞𝐝 𝐭𝐨 𝐚 𝐧𝐞𝐰 𝐠𝐫𝐨𝐮𝐩";
        break;

      case "log:unsubscribe":
        icon = "💀";
        tag = "𝐁𝐎𝐓 𝐑𝐄𝐌𝐎𝐕𝐄𝐃";
        task = "𝐁𝐨𝐭 𝐤𝐢𝐜𝐤𝐞𝐝 𝐟𝐫𝐨𝐦 𝐠𝐫𝐨𝐮𝐩";
        break;

      default:
        return;
    }

    if (!task) return;

    const threadName = await getThreadName(api, event.threadID);
    const authorName = await safeName(api, event.author);

    const report = buildReport(
      icon,
      tag,
      task,
      [
        { label: "👥 𝐆𝐫𝐨𝐮𝐩", value: threadName },
        { label: "🆔 𝐓𝐡𝐫𝐞𝐚𝐝", value: event.threadID },
        { label: "👤 𝐁𝐲", value: authorName }
      ],
      extra
    );

    const receivers = new Set();
    if (cfg.forwardToBotAdmins) getBotAdmins().forEach(id => receivers.add(id));
    if (cfg.forwardToGroupAdmins) (await getGroupAdmins(api, event.threadID)).forEach(id => receivers.add(id));
    receivers.delete(botID);

    for (const uid of receivers) {
      try {
        await api.sendMessage(report, uid);
      } catch (err) {
        logger(`Failed to send to ${uid}: ${err.message}`, "[ god ]");
      }
    }

    try {
      api.setMessageReaction("👀", event.messageID, () => {}, true);
    } catch {}
  } catch (err) {
    logger("GOD ERROR: " + err.message, "[ god ]");
  }
};
