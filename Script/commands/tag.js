module.exports.config = {
  name: "tag",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Group এ সবাইকে নির্দিষ্ট সংখ্যায় মেনশন পাঠানো",
  commandCategory: "group",
  usages: "/tag [everyone]",
  cooldowns: 2
};

module.exports.run = async ({ api, event, args }) => {
  const threadID = event.threadID;
  const threadInfo = await api.getThreadInfo(threadID);
  const memberIDs = threadInfo.participantIDs;

  const repeatCount = parseInt(args[0]) || 1;

  const mentions = memberIDs
    .filter(id => id != api.getCurrentUserID())
    .map(id => ({ tag: "@everyone", id }));

  const tagMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 📢 @everyone
» 🐸 সবাই চিপা থেকে বের হও
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

  for (let i = 0; i < repeatCount; i++) {
    await api.sendMessage({
      body: tagMsg,
      mentions
    }, threadID);

    await new Promise(resolve => setTimeout(resolve, 2000));
  }
};
