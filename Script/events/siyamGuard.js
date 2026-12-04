const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

const SETTINGS = {
  EXEMPT_GROUP_ADMINS: true,
  EXEMPT_BOT_ADMINS: true,
  KICK_ON_NAME: true,
  KICK_ON_PHOTO: true,
  SNAPSHOT_ON_LOAD: true,
  SNAPSHOT_DELAY_MS: 20000,
  FULL_SNAPSHOT_START_MS: 3 * 60 * 1000,
  MAX_GROUPS_ON_LOAD: 30,
  RESTORE_RETRIES: 3
};

const CACHE_DIR = path.join(__dirname, "..", "..", "cache", "siyamGuard");
fs.ensureDirSync(CACHE_DIR);

const jsonFile = (tid) => path.join(CACHE_DIR, `${tid}.json`);
const imgFile = (tid) => path.join(CACHE_DIR, `${tid}.jpg`);

function readSnap(tid) {
  try {
    if (!fs.existsSync(jsonFile(tid))) return null;
    return JSON.parse(fs.readFileSync(jsonFile(tid), "utf8"));
  } catch (_) {
    return null;
  }
}

function writeSnap(tid, snap) {
  try {
    fs.writeFileSync(jsonFile(tid), JSON.stringify(snap, null, 2));
  } catch (_) {}
}

const restoring = new Map();
const lock = (tid, field) => restoring.set(`${tid}:${field}`, Date.now() + 20000);
const isLocked = (tid, field) => {
  const exp = restoring.get(`${tid}:${field}`);
  if (!exp) return false;
  if (Date.now() > exp) {
    restoring.delete(`${tid}:${field}`);
    return false;
  }
  return true;
};

function cachedThread(tid) {
  try {
    const m = global.data && global.data.threadInfo;
    const v = m && m.get ? m.get(String(tid)) : null;
    return v && typeof v === "object" ? v : {};
  } catch (_) {
    return {};
  }
}

const idsOf = (arr) => (Array.isArray(arr) ? arr : []).map((a) => String((a && a.id) || a));
const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));

const call = (fn, ...args) =>
  new Promise((resolve, reject) => {
    try {
      const ret = fn(...args, (err, res) => (err ? reject(err) : resolve(res)));
      if (ret && typeof ret.then === "function") ret.then(resolve, reject);
    } catch (e) {
      reject(e);
    }
  });

const getThreadInfo = (api, tid) => call(api.getThreadInfo.bind(api), tid);

async function downloadImage(url, tid) {
  if (!url) return false;
  try {
    const res = await axios.get(url, { responseType: "arraybuffer", timeout: 20000 });
    fs.writeFileSync(imgFile(tid), Buffer.from(res.data));
    return true;
  } catch (_) {
    return false;
  }
}

async function takeFullSnapshot(api, tid, info) {
  info = info || (await getThreadInfo(api, tid));
  if (!info) return null;
  const snap = {
    name: info.threadName || "",
    emoji: info.emoji || null,
    color: info.threadColor || info.color || null,
    hasImage: false,
    savedAt: Date.now()
  };
  snap.hasImage = await downloadImage(info.imageSrc, tid);
  if (!snap.hasImage && fs.existsSync(imgFile(tid))) snap.hasImage = true;
  writeSnap(tid, snap);
  return snap;
}

function isExemptUser(api, uid, adminIDs) {
  uid = String(uid);
  try {
    if (uid === String(api.getCurrentUserID())) return true;
  } catch (_) {}
  if (SETTINGS.EXEMPT_BOT_ADMINS) {
    const cfg = global.config || {};
    const list = [].concat(cfg.ADMINBOT || [], cfg.DEVELOPER || []).map(String);
    if (list.includes(uid)) return true;
  }
  if (SETTINGS.EXEMPT_GROUP_ADMINS && adminIDs.includes(uid)) return true;
  return false;
}

async function userName(api, uid) {
  try {
    const u = await call(api.getUserInfo.bind(api), [uid]);
    return (u && u[uid] && u[uid].name) || "Unknown User";
  } catch (_) {
    return "Unknown User";
  }
}

const KICK_DELAY_MS = 3000;

module.exports.config = {
  name: "siyamGuard",
  version: "1.0.0",
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Auto backup & restore of group name, photo, theme and emoji",
  eventType: [
    "log:thread-name",
    "log:thread-icon",
    "log:thread-color",
    "log:thread-image",
    "change_thread_image",
    "log:subscribe"
  ],
  cooldowns: 0
};

module.exports.onLoad = async function ({ api }) {
  if (!SETTINGS.SNAPSHOT_ON_LOAD) return;

  setTimeout(() => {
    try {
      const map = global.data && global.data.threadInfo;
      let n = 0;
      if (map && map.forEach) {
        map.forEach((info, tid) => {
          tid = String(tid);
          if (tid.length <= 16 || !info || !info.threadName) return;
          if (readSnap(tid)) return;
          writeSnap(tid, {
            name: info.threadName,
            emoji: null,
            color: null,
            hasImage: false,
            full: false,
            savedAt: Date.now()
          });
          n++;
        });
      }
      if (n) console.log(`[siyamGuard] Name backup ready for ${n} group(s).`);
    } catch (e) {
      console.log("[siyamGuard] name backup skipped:", e && e.message);
    }
  }, 5000);

  setTimeout(async () => {
    try {
      const ids = ((global.data && global.data.allThreadID) || [])
        .map(String)
        .filter((t) => t.length > 16);
      let done = 0;
      for (const tid of ids) {
        if (done >= SETTINGS.MAX_GROUPS_ON_LOAD) break;
        const old = readSnap(tid);
        if (old && old.full !== false) continue;
        try {
          const info = await getThreadInfo(api, tid);
          if (info && info.isGroup !== false) {
            const keepName = old && old.name;
            const snap = await takeFullSnapshot(api, tid, info);
            if (snap && keepName) {
              snap.name = keepName;
            }
            if (snap) {
              snap.full = true;
              writeSnap(tid, snap);
            }
            done++;
          }
        } catch (_) {}
        await sleepMs(SETTINGS.SNAPSHOT_DELAY_MS);
      }
      console.log(`[siyamGuard] Full backup ready for ${done} group(s).`);
    } catch (e) {
      console.log("[siyamGuard] onLoad snapshot skipped:", e && e.message);
    }
  }, SETTINGS.FULL_SNAPSHOT_START_MS);
};

module.exports.run = async function ({ api, event }) {
  try {
    const threadID = String(event.threadID);
    const author = String(event.author || event.senderID || "");
    const type = event.logMessageType || event.type;
    const data = event.logMessageData || {};
    const botID = String(api.getCurrentUserID());

    const pre = cachedThread(threadID);
    const preName = pre.threadName || "";
    const preAdmins = idsOf(pre.adminIDs);

    if (type === "log:subscribe") {
      const added = (data.addedParticipants || []).map((p) => String(p.userFbId));
      if (added.includes(botID) && !readSnap(threadID)) {
        setTimeout(() => takeFullSnapshot(api, threadID).catch(() => {}), 5000);
      }
      return;
    }

    let field = null;
    if (type === "log:thread-name") field = "name";
    else if (type === "log:thread-icon") field = "emoji";
    else if (type === "log:thread-color") field = "color";
    else if (type === "log:thread-image" || type === "change_thread_image") field = "image";
    if (!field) return;

    if (isLocked(threadID, field) && author === botID) return;

    let snap = readSnap(threadID);

    if (!snap && field === "name" && preName) {
      snap = {
        name: preName,
        emoji: null,
        color: null,
        hasImage: false,
        full: false,
        savedAt: Date.now()
      };
      writeSnap(threadID, snap);
    }

    if (!snap) {
      await takeFullSnapshot(api, threadID).catch(() => {});
      return;
    }

    const info = await getThreadInfo(api, threadID).catch(() => null);
    const liveAdmins = idsOf(info && info.adminIDs);
    const adminIDs = liveAdmins.length ? liveAdmins : preAdmins;
    const botIsAdmin = adminIDs.includes(botID);
    const exempt = isExemptUser(api, author, adminIDs);

    if (exempt) {
      if (field === "name") snap.name = data.name != null ? data.name : (info && info.threadName) || snap.name;
      if (field === "emoji") snap.emoji = data.thread_icon || (info && info.emoji) || snap.emoji;
      if (field === "color") {
        snap.color =
          data.theme_color ||
          data.thread_color ||
          (info && (info.threadColor || info.color)) ||
          snap.color;
      }
      if (field === "image") {
        snap.hasImage = (await downloadImage(info && info.imageSrc, threadID)) || snap.hasImage;
      }
      snap.savedAt = Date.now();
      writeSnap(threadID, snap);
      return;
    }

    const who = await userName(api, author);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    if (field === "color") {
      if (!snap.color) return;
      lock(threadID, "color");
      await call(api.changeThreadColor.bind(api), snap.color, threadID).catch(() => {});
      const colorMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🎨 থিম লক চালু আছে
» 👤 𝐂𝐡𝐚𝐧𝐠𝐞𝐫: ${who}
» ♻️ আগের থিম ফিরিয়ে আনা হয়েছে
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(colorMsg, threadID);
    }

    if (field === "emoji") {
      lock(threadID, "emoji");
      await call(api.changeThreadEmoji.bind(api), snap.emoji || "👍", threadID).catch(() => {});
      const emojiMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 😀 ইমোজি লক চালু আছে
» 👤 𝐂𝐡𝐚𝐧𝐠𝐞𝐫: ${who}
» ♻️ আগের ইমোজি: ${snap.emoji || "👍"}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(emojiMsg, threadID);
    }

    if (field === "name" || field === "image") {
      const kind = field === "name" ? "name" : "photo";
      const doKick =
        (field === "name" ? SETTINGS.KICK_ON_NAME : SETTINGS.KICK_ON_PHOTO) &&
        botIsAdmin &&
        !!author;
      const oldName = snap.name || preName;

      let restored = false;
      for (let i = 1; i <= SETTINGS.RESTORE_RETRIES && !restored; i++) {
        try {
          if (field === "name") {
            if (!oldName) break;
            lock(threadID, "name");
            await call(api.setTitle.bind(api), oldName, threadID);
            restored = true;
          } else if (snap.hasImage && fs.existsSync(imgFile(threadID))) {
            lock(threadID, "image");
            await call(api.changeGroupImage.bind(api), fs.createReadStream(imgFile(threadID)), threadID);
            restored = true;
          } else {
            break;
          }
        } catch (_) {
          await sleepMs(2000);
        }
      }

      const warnMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ${field === "name" ? "🏷️" : "🖼️"} ${field === "name" ? "গ্রুপ নাম লক" : "গ্রুপ ছবি লক"}
» 👤 𝐂𝐡𝐚𝐧𝐠𝐞𝐫: ${who}
» ${restored ? "♻️" : "⚠️"} ${restored ? (field === "name" ? `আগের নাম: ${oldName || "—"}` : "আগের ছবি ফিরিয়ে আনা হয়েছে") : "আগের তথ্য ফেরানো যায়নি"}
» ${doKick ? "⏳" : "🛡️"} ${doKick ? `${KICK_DELAY_MS / 1000} সেকেন্ড পর কিক হবে` : "অ্যাডমিন ছাড়া পরিবর্তন নিষেধ"}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

      await call(api.sendMessage.bind(api), warnMsg, threadID).catch(() => {});

      let kicked = false;
      if (doKick) {
        await sleep(KICK_DELAY_MS);
        kicked = await call(api.removeUserFromGroup.bind(api), author, threadID)
          .then(() => true)
          .catch(() => false);
      } else {
        return;
      }

      const kickMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ${kicked ? "👢" : "⚠️"} ${kicked ? "ইউজার কিক করা হয়েছে" : "কিক করা যায়নি"}
» 👤 𝐂𝐡𝐚𝐧𝐠𝐞𝐫: ${who}
» ${kicked ? "🚫" : "ℹ️"} ${kicked ? (field === "name" ? "নাম বদলানোর শাস্তি" : "ছবি বদলানোর শাস্তি") : (botIsAdmin ? "কিক এরর হয়েছে" : "বট অ্যাডমিন নয়")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

      return api.sendMessage(kickMsg, threadID);
    }
  } catch (e) {
    console.log("[siyamGuard] Error:", e && e.message ? e.message : e);
  }
};
