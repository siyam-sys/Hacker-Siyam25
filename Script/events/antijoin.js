module.exports.config = {
  name: "antijoin",
  eventType: ["log:subscribe"],
  version: "1.0.0",
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Welcome new members to the group"
};

module.exports.run = async function ({ event, api, Threads, Users }) {
  let data = (await Threads.getData(event.threadID)).data;
  if (!data || data.newMember == false) return;
  if (event.logMessageData.addedParticipants.some(i => i.userFbId == api.getCurrentUserID())) return;
  else if (data.newMember == true) {
    var memJoin = event.logMessageData.addedParticipants.map(info => info.userFbId);
    for (let idUser of memJoin) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      api.removeUserFromGroup(idUser, event.threadID, async function (err) {
        if (err) {
          data["newMember"] = false;
          await Threads.setData(event.threadID, { data });
          global.data.threadData.set(event.threadID, data);
        }
      });
    }
    const antiJoinMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🚫 এই গ্রুপে Anti Join চালু আছে
» 👻 নতুন মেম্বার অ্যাড করার আগে
» ⚙️ দয়া করে Anti Join অফ করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(antiJoinMsg, event.threadID);
  }
};
