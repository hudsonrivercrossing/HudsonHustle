/**
 * The interface outside the table, in Chinese: the gateway, setup, rooms and the lobby. Every
 * sentence is written once, in English, where it is used, and looked up here just before it is
 * shown. The table itself has its own file, `tableChinese.ts`, because its words change with the map.
 */
const lines: Record<string, string> = {
  // Shared
  Back: "返回",
  Guide: "规则",
  Map: "地图",
  Timer: "计时",
  Untimed: "不计时",
  Seats: "座位",
  Players: "人数",
  "2 players": "2 人",
  "3 players": "3 人",
  "4 players": "4 人",
  Human: "真人",
  Bot: "机器人",
  Open: "空位",
  Host: "房主",
  "Your name": "你的名字",
  Table: "牌桌",
  "Set the table": "布置牌桌",
  Board: "地图",
  Pace: "节奏",
  "Seconds per turn. Leave at 0 for an untimed game.": "每回合的秒数。留 0 就不计时。",
  "Turn timer": "回合计时",
  "Bot difficulty": "机器人难度",
  Easy: "简单",
  Standard: "标准",
  Hard: "困难",
  "Plays a simple game and stays out of your way.": "下得简单，不会来挡你的路。",
  "Builds toward its tickets at a steady pace.": "稳稳地朝自己的车票修过去。",
  "Finishes long tickets and uses stations to get through.": "能连通长车票，路被堵了会用车站借道。",
  // Gateway
  "NYC / NJ transit strategy": "纽约 / 新泽西 · 轨道策略",
  "Collect cards, claim routes, connect the cities on your tickets": "收集牌，占线路，连起车票上的两座城",
  "Pass-and-play": "同屏轮流",
  "One screen. All players welcome.": "一块屏幕，大家轮着玩。",
  "Start Game": "和朋友玩",
  "Create a room, claim a seat.": "开个房间，把链接发给朋友。",
  "Choose Local mode": "选择同屏模式",
  "Choose Online mode": "选择联机模式",
  "First time? Play a game now →": "第一次玩？直接来一局 →",
  "Rulebook →": "规则书 →",
  // Local setup
  "Local table": "同屏牌桌",
  "Seat the rivals, pass the screen, and keep every private hand off-screen.": "安排好座位，轮流传屏幕，各人的手牌不让别人看到。",
  "Seat 1 is you. Every other seat is a person at this screen or a bot.": "1 号座是你。其余座位要么是同屏的朋友，要么是机器人。",
  "Human seat": "真人座位",
  "Bot seat": "机器人座位",
  "Start local game": "开始这一局",
  "Resume saved game": "继续存档",
  Save: "存档",
  Ready: "就绪",
  "Saved game": "存档",
  "Start a new game?": "开一局新的？",
  "The game you saved will be replaced. This cannot be undone.": "之前存的那一局会被替换，无法恢复。",
  "Keep the saved game": "保留存档",
  "Start a new game": "开新的一局",
  // Online gateway and creating a room
  "Station counter": "售票处",
  Online: "联机",
  "Host a room or board by code.": "开一个房间，或者用房间码加入。",
  // "Start game" starts the game in the lobby; opening a room is "Host a room".
  "Host a room": "开房间",
  "Start game": "开始游戏",
  "Join room": "加入房间",
  "Seat the crew, pick the board, and send the room code.": "安排座位，选好地图，把房间码发出去。",
  "Punch in the code, claim a seat, and board before departure.": "输入房间码，选个座位，开局前入座。",
  "Host flow": "我来开房",
  "Guest flow": "我有房间码",
  "Seat the table, pick the board, then share the code.": "安排座位，选地图，然后把房间码发给朋友。",
  "Preview the table, claim a seat, and board.": "先看看这桌，再选座位入座。",
  "Room board": "房间信息",
  "Code ticket": "房间码",
  "Start an online room": "开一个联机房间",
  "Join an online room": "加入一个联机房间",
  "You take seat 1 and start the game when everyone is ready.": "你坐 1 号座，等大家都准备好就由你开局。",
  "Leave a seat open for a friend to join by code, or fill it with a bot.": "座位留空等朋友用房间码加入，或者让机器人坐。",
  "You, the host": "你，房主",
  "Open for a friend to join": "留给朋友",
  "Create room": "创建房间",
  "Creating room…": "正在创建…",
  "Table preflight": "这一桌",
  "Setup mode": "开房或加入",
  // Joining by code
  Now: "现在",
  "Room code": "房间码",
  "Check the table before choosing a seat": "先看看这一桌，再选座位",
  "6-character code": "6 位房间码",
  Preview: "查看房间",
  Seat: "座位",
  "Preview a room to reveal seats.": "先查看房间，才能看到座位。",
  "Enter table": "入座",
  "No open human seats left in this room.": "这个房间没有空位了。",
  "Enter room": "进入房间",
  "Name the seat and enter": "填个名字就进去",
  "Room ticket": "房间码",
  Room: "房间",
  Status: "状态",
  "Pick one": "选一个",
  "No room preview yet": "还没有查看房间",
  // The invitation
  Invitation: "邀请",
  "You have a seat": "给你留了座位",
  "A friend is holding a place for you at their table.": "朋友在他们那一桌给你留了位置。",
  "Finding your table…": "正在找这一桌…",
  "This table could not be found": "没找到这一桌",
  "The game may have ended, or the link may be incomplete.": "这一局可能已经结束，或者链接不完整。",
  "Enter a room code": "输入房间码",
  "Enter a different code": "换一个房间码",
  "Join the table": "加入这一桌",
  "You are invited to play": "有人邀请你来玩",
  "Hudson Hustle is a board game for two to four. Collect cards, claim routes on the map, and connect the cities on your tickets. Tips appear as you play, so you can learn it at the table.":
    "Hudson Hustle 是一个二到四人的桌游：收集牌，在地图上占线路，把车票上的两座城连起来。玩的时候会有提示，可以边玩边学。",
  // Banners on the online screen
  Problem: "出了问题",
  Rejoining: "正在回到房间",
  "Online play": "联机",
  "That did not work.": "没成功。",
  "Could not get back into your room.": "没能回到你的房间。",
  "Taking you back to your room…": "正在带你回到房间…",
  "Create a room or join a table.": "开一个房间，或者加入一桌。",
  "The room may have ended. Enter its code to try again, or start a new one.": "房间可能已经结束。输入房间码再试一次，或者新开一个。",
  "This browser was seated at a table. Checking that it is still there.": "这个浏览器之前在一桌里，正在确认它还在不在。",
  "Host a table or join one by room code.": "开一桌，或者用房间码加入一桌。",
  // The lobby
  "Room lobby": "房间大厅",
  Boarding: "等人入座",
  "Seats, readiness, and departure stay here until the host starts the table.": "座位和准备情况都在这里，等房主开局。",
  "Leave room": "离开房间",
  "Everyone is ready.": "大家都准备好了。",
  "Start the game when you like.": "想开始就开始。",
  "Waiting for one more player.": "还差一位玩家。",
  "Send the invite link. Anyone who opens it can take an open seat.": "把邀请链接发出去，打开链接的人就能坐进空位。",
  "Mark yourself ready.": "点一下“准备好了”。",
  "The game can start once every seat is ready.": "每个座位都准备好之后就能开局。",
  "Waiting for the host to start.": "等房主开局。",
  "Every seat is ready.": "每个座位都准备好了。",
  "Connection lost.": "连接断了。",
  "Mark ready": "准备好了",
  "Mark not ready": "取消准备",
  "How to play": "怎么玩",
  "Copy invite link": "复制邀请链接",
  "Link copied": "已复制",
  "Invite link": "邀请链接",
  "Open seat": "空位",
  "Waiting for a player": "等人加入",
  "Plays automatically": "自动行动",
  "Host · you": "房主 · 你",
  "Player · you": "玩家 · 你",
  Player: "玩家",
  Offline: "离线",
  Waiting: "未准备",
  "Timer will activate when the next live turn begins.": "下一个回合开始时计时才会启动。",
  "Realtime connection is still being established. Ready and start stay disabled until the live room link is confirmed.": "实时连接还在建立，连上之前不能点准备和开局。",
  "Realtime connection failed. Seat presence and ready/start controls are disabled until the live room link recovers.": "实时连接失败。恢复之前看不到谁在线，也不能点准备和开局。"
};

type Pattern = [RegExp, (match: RegExpExecArray) => string];

const difficulty: Record<string, string> = { Easy: "简单", Standard: "标准", Hard: "困难" };

const patterns: Pattern[] = [
  [/^(\d+) human · (\d+) bot · (.+)$/, (m) => `${m[1]} 位真人 · ${m[2]} 个机器人 · ${m[3]}`],
  [/^(\d+) bot · (\d+) human open · (.+)$/, (m) => `${m[1]} 个机器人 · ${m[2]} 个空位 · ${m[3]}`],
  [/^(\d+) stations · (\d+) routes · about (\d+) min$/, (m) => `${m[1]} 座城 · ${m[2]} 条线路 · 约 ${m[3]} 分钟`],
  [/^(.+) · (\d+) stops · about (\d+) min( · good first map)?$/, (m) => `${m[1]} · ${m[2]} 座城 · 约 ${m[3]} 分钟${m[4] ? " · 适合第一局" : ""}`],
  [/^(\d+) stops · about (\d+) min$/, (m) => `${m[1]} 座城 · 约 ${m[2]} 分钟`],
  [/^(\d+) human$/, (m) => `${m[1]} 位真人`],
  [/^(\d+) bot$/, (m) => `${m[1]} 个机器人`],
  [/^(\d+) open$/, (m) => `${m[1]} 个空位`],
  [/^(\d+) ready$/, (m) => `${m[1]} 人已准备`],
  [/^(\d+)\/(\d+) occupied · (\d+)\/(\d+) ready$/, (m) => `已入座 ${m[1]}/${m[2]} · 已准备 ${m[3]}/${m[4]}`],
  [/^(\d+)s$/, (m) => `${m[1]} 秒`],
  [/^(\d+)s a turn$/, (m) => `每回合 ${m[1]} 秒`],
  [/^(\d+) players$/, (m) => `${m[1]} 人`],
  [/^about (\d+) min$/, (m) => `约 ${m[1]} 分钟`],
  [/^Room (.+)$/, (m) => `房间 ${m[1]}`],
  [/^Seat (\d+)$/, (m) => `${m[1]} 号座`],
  [/^Seat (\d+) is played by$/, (m) => `${m[1]} 号座由谁来坐`],
  [/^Player (\d+)$/, (m) => `玩家 ${m[1]}`],
  [/^Player (\d+) name$/, (m) => `玩家 ${m[1]} 的名字`],
  [/^(Easy|Standard|Hard) bot$/, (m) => `${difficulty[m[1]]}机器人`],
  [/^(.+) · (Easy|Standard|Hard) bot$/, (m) => `${m[1]} · ${difficulty[m[2]]}机器人`],
  [/^Waiting for (\d+) more players\.$/, (m) => `还差 ${m[1]} 位玩家。`],
  [/^Waiting for (.+)\.$/, (m) => `等 ${m[1].split(" and ").join("、")} 准备。`],
  [/^(.+) invited you to play$/, (m) => `${m[1]} 邀请你来玩`],
  [/^This game has already started\. Ask (.+) for a link to the next one\.$/, (m) => `这一局已经开始了。请${m[1] === "the host" ? "房主" : ` ${m[1]} `}发下一局的链接给你。`],
  [/^Every seat at this table is taken\. Ask (.+) to open one\.$/, (m) => `这一桌坐满了。请${m[1] === "the host" ? "房主" : ` ${m[1]} `}空出一个座位。`]
];

/** The sentence in Chinese, or null when there is no Chinese for it yet. */
export function siteChinese(text: string): string | null {
  const line = lines[text];
  if (line !== undefined) {
    return line;
  }
  for (const [pattern, say] of patterns) {
    const match = pattern.exec(text);
    if (match) {
      return say(match);
    }
  }
  return null;
}
