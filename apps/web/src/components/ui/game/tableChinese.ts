/**
 * The table's fixed sentences in Chinese. A sentence with nothing to fill in is written once, in
 * English, where it is used; on a Chinese table the same sentence is looked up here, whole, just
 * before it is shown. One that is not here is shown in English, so nothing is ever blank.
 *
 * In a Chinese line `{train}`, `{locomotive}`, `{ticket}`, `{station}`, `{tunnel}` and `{ferry}` stand
 * for what the map calls those things, or the usual Chinese word where the map has none of its own.
 */

/** What the map being played calls its pieces. */
export interface ChineseHelpers {
  train: string;
  locomotive: string;
  ticket: string;
  station: string;
  tunnel: string;
  ferry: string;
}

/**
 * Sentences that are always the same, found by the whole English sentence: nothing is taken apart.
 * A sentence with a name, a number or a card in it is not here; it is in tableMessages.ts.
 */
export const chineseLines: Record<string, string> = {
  // The bar along the top
  Menu: "菜单",
  Guide: "规则",
  Score: "计分",
  Scoring: "计分",
  "Leave game": "离开对局",
  "Leave room": "离开房间",
  "Full screen": "全屏",
  "Leave full screen": "退出全屏",
  "Your turn": "轮到你了",
  Players: "玩家",
  " (you)": "（你）",
  "Final round": "最后一轮",
  "Connection lost. Reconnecting…": "连接断了，正在重连…",
  // The board and the trays
  "Whole map": "全图",
  "Zoom in": "放大",
  "Drag the map to look around": "拖动地图查看",
  Show: "显示",
  Cards: "手牌",
  Tickets: "{ticket}",
  Deck: "牌堆",
  "Cards to draw": "可抽的牌",
  // Tickets
  Done: "已连通",
  "Draw tickets": "抽{ticket}",
  Keep: "留",
  Return: "还",
  "Choose starting tickets": "选开局的{ticket}",
  "Keep new tickets": "留下新抽的{ticket}",
  // The turn panel
  "Draw cards, claim a route, build a station, or draw tickets.": "抽牌、占线路、建{station}，或者抽{ticket}。",
  "Draw one more card.": "再抽一张。",
  "A face-up locomotive cannot be your second card.": "明牌里的{locomotive}不能当第二张拿。",
  "Your action is locked in.": "这一步已经定了。",
  "Check your hand, then hand the screen over.": "看一眼手牌，然后把屏幕交给下一位。",
  "Check your hand, then end your turn.": "看一眼手牌，然后结束回合。",
  "End turn": "结束回合",
  // Claiming and building
  "Choose payment color.": "选用哪种牌付。",
  "gray route": "任意一种牌",
  // A route's kind, on a map that has no name of its own for it
  normal: "普通线路",
  tunnel: "隧道",
  ferry: "渡轮",
  Station: "{station}",
  "More about this place": "这个地方",
  "A station is already built in this city.": "这个站上已经有{station}了。",
  "No affordable station payment colors right now.": "现在手里没有够建{station}的牌。",
  "Finish the current draw before building a station.": "先把牌抽完再建{station}。",
  "Wait for your turn to claim a route.": "等轮到你再占线路。",
  "Choose your tickets before claiming a route.": "先选好{ticket}再占线路。",
  "Choose your tickets before building a station.": "先选好{ticket}再建{station}。",
  "Pass the screen to the next player first.": "先把屏幕交给下一位。",
  "Finish drawing before claiming a route.": "先把牌抽完再占线路。",
  "If you cannot pay the extra, the claim fails and your turn is spent. You keep your cards.": "多的付不出，就占不成，这一回合也用掉了。牌还留在手里。",
  "You have no spare cards: any extra cost fails this claim.": "你手里一张富余都没有：只要加价，这次就占不成。",
  "You can cover the most it can cost.": "加到最多你也付得起。",
  "Build here anyway": "还是要在这里建",
  "Build options": "建造选项",
  "Close build panel": "关闭建造面板",
  Close: "关闭",
  // The handoff between players at one screen
  "Next player": "下一位",
  "The board is safe to look at. Your cards and tickets stay hidden until you are ready.": "棋盘可以放心看。你的手牌和{ticket}先盖着，等你准备好再亮出来。",
  "I'm ready": "我准备好了",
  // Leaving, and playing without the browser's bars
  "Leave this game?": "离开这局游戏？",
  Leave: "离开",
  Cancel: "取消",
  "You will return to setup and the saved game will be deleted.": "你会回到开局设置，存档会被删除。",
  "You will return to setup and clear this room from the current browser.": "你会回到开局设置，这个浏览器不再记住这个房间。",
  "Play without the browser bars": "去掉浏览器的边栏",
  "This browser cannot hide its own bars, but an app on your home screen can.": "这个浏览器藏不住自己的边栏，但主屏幕上的应用可以。",
  "Tap the Share button in the browser’s toolbar.": "点浏览器工具栏里的“分享”。",
  "Choose “Add to Home Screen”.": "选“添加到主屏幕”。",
  "Open Hudson Hustle from the new icon and start or rejoin there. A local game saved in the browser does not carry over.":
    "从新图标打开 Hudson Hustle，在那里开局或重新加入。浏览器里存的本地对局不会带过去。",
  "Got it": "知道了",
  // The end of the game
  "Game over": "终局",
  "Final scores are in.": "终局分数出来了。",
  "Play again": "再来一局",
  Replay: "回放",
  // Another map for the room's next game
  "Change map": "换地图",
  "Look at the map": "看看地图",
  "Read more": "看全文",
  "Back to the scores": "回到计分",
  "The game is over.": "这一局已经结束了。",
  "Next game": "下一局",
  Map: "地图",
  " (just played)": "（刚玩过）",
  "Everyone keeps their seat. The new game starts for the whole room as soon as you start it.": "所有人留在原座位。你一开始，整个房间就进入新的一局。",
  "Start on this map": "用这张图开局",
  "New game started with the same room settings.": "新的一局开始了，房间设置不变。",
  "The server could not change the map, so this game is on the same one.": "服务器没能换地图，这一局还是原来那张图。",
  Winner: "胜",
  "1st": "第一",
  "2nd": "第二",
  "3rd": "第三",
  "4th": "第四",
  " points": " 分",
  "Routes claimed": "占的线路",
  " (not connected)": "（未连通）",
  "Longest line": "最长的一条线",
  Total: "合计",
  "Unknown ticket": "未知的{ticket}",
  // The scoring note
  "Final scoring": "终局计分",
  "Route points": "线路分",
  Endgame: "终局",
  "Completed tickets: add printed points.": "连通的{ticket}：加上面的分。",
  "Incomplete tickets: subtract printed points.": "没连通的{ticket}：扣上面的分。",
  "Unused stations: +4 each.": "没用掉的{station}：每个 +4。",
  "Longest continuous network: +10. Ties each get the bonus.": "最长的连续线路：+10。并列的各得一份。",
  // Chat
  Chat: "聊天",
  "Chat messages": "聊天记录",
  You: "你",
  "Message the table": "对全桌说点什么",
  "No messages yet. Say hello to the table.": "还没有人说话，跟大家打个招呼吧。",
  "Local play has no chat.": "同屏对局没有聊天。",
  Send: "发送",
  "Reconnecting…": "正在重连…",
  Message: "消息",
  // Tips
  Tip: "提示",
  "Turn off tips": "关闭提示",
  "Pick your destinations": "选好要去的地方",
  "Connect a ticket’s two stations to score it. A kept ticket you do not finish costs the same points, so keep the ones that share a path.":
    "把一张{ticket}上的两个站连起来就得分。留下却没连通的要扣同样的分，所以留那些顺路的。",
  "One action per turn": "每回合做一件事",
  "Draw two cards, tap a route to claim it, tap a city to build a station, or draw tickets. Then the turn passes.":
    "抽两张牌，点一条线路把它占下，点一个站建{station}，或者抽{ticket}。然后轮到下一位。",
  Drawing: "抽牌",
  "Take one more card": "再拿一张",
  "A face-up locomotive counts as both of your cards, so it cannot be your second one.": "明牌里的{locomotive}算两张，所以不能当第二张拿。",
  Claiming: "占线路",
  "Pay with matching cards": "用同一种牌付",
  "One card per space, all one color. Locomotives stand in for any color, and a gray route takes any one color you choose.":
    "一格一张，全用同一种牌。{locomotive}可以当任何牌，灰色线路用哪一种都行。",
  Trains: "{train}",
  "Trains are the clock": "{train}就是倒计时",
  "Every space you claim uses one of your trains. When any player is nearly out, the final round begins, and tickets you have not connected cost their points.":
    "每占一格用掉一个{train}。有人的{train}快用完时就进入最后一轮，到那时没连通的{ticket}要扣分。",
  "Your hand": "你的手牌",
  "No cards yet. Draw from the deck or the face-up cards.": "还没有牌。从牌堆或明牌里抽。",
  // The tunnel's cards being turned over, on a map with no lines of its own for it
  Tunnel: "{tunnel}",
  "no cost": "不加价",
  "No cards left to turn over.": "没有牌可翻了。",
  "Clear. No extra cost.": "通过，没有加价。",
  "Hover or tap a ticket and its two stations light up on the map.": "指着或点一张{ticket}，它的两个站会在地图上亮起来。",
  Stations: "{station}",
  "A station borrows a rival's route": "{station}能借对手的一条线",
  "It counts one rival route in that city toward your tickets. Stations cost one, two, then three cards; each one left unbuilt scores 4.":
    "它让那个站上对手的一条线路算进你的{ticket}。第一个付一张牌，第二个两张，第三个三张；没建的每个算 4 分。",
  "Every other player gets one last turn": "其他人各走最后一回合",
  "A player is nearly out of trains, or no route is left. After these turns, tickets, stations and the longest network are scored.":
    "有人的{train}快用完了，或者没有线路可占了。这几回合之后，结算{ticket}、{station}和最长线路。",
  // What the rules say when they refuse a move
  "This route is already claimed.": "这条线路已经被占了。",
  "You cannot afford that route.": "牌不够，占不了这条线路。",
  "You cannot afford that station.": "牌不够，建不了{station}。",
  "You cannot draw cards right now.": "现在不能抽牌。",
  "You cannot draw tickets right now.": "现在不能抽{ticket}。",
  "You cannot claim routes right now.": "现在不能占线路。",
  "You cannot build a station right now.": "现在不能建{station}。",
  "A station already exists in that city.": "这个站上已经有{station}了。",
  "No stations left.": "{station}用完了。",
  "No tickets left to draw.": "没有{ticket}可抽了。",
  "No train cards left to draw.": "没有牌可抽了。",
  "Not enough cards to pay.": "牌不够付。",
  "This route requires a different color.": "这条线路要用另一种牌。",
  "You cannot take a face-up locomotive as your second draw.": "第二张不能拿明牌里的{locomotive}。",
  "You do not have enough trains left for that route.": "{train}不够占这条线路。",
  "Only one of these parallel routes is available in a 2-3 player game.": "两三人局里，这两条并行线路只开放一条。",
  "Keep at least one ticket.": "至少留一张{ticket}。",
  "Keep at least two tickets.": "至少留两张{ticket}。",
  "Finish the current turn first.": "先把这一回合走完。",
  "Something went wrong.": "出了点问题。",
  // Moves the rules or the room refuse
  "It is not your turn.": "还没轮到你。",
  "Claiming a route uses your full turn.": "占线路要用掉整个回合。",
  "Building a station uses your full turn.": "建{station}要用掉整个回合。",
  "The current turn is not ready to advance.": "这个回合还没走完。",
  "Unknown ticket selection.": "选的{ticket}不对，请重选。",
  "You do not have starting tickets to confirm right now.": "你现在没有要选的开局{ticket}。",
  "That move is not allowed.": "这一步不能走。",
  "You are sending too fast. Wait a moment and try again.": "操作太快了，稍等一下再试。",
  "Could not apply that action.": "这一步没有成功，请再试一次。",
  "Could not send chat message.": "消息没发出去。",
  "The game is not finished yet.": "这一局还没结束。",
  "All seats must be filled before restarting.": "每个座位都有人才能再开一局。",
  "Only the host can restart the room.": "只有房主能再开一局。",
  "The game has not started yet.": "这一局还没开始。",
  "Too many requests from this address. Try again in a minute.": "请求太频繁了，过一分钟再试。",
  // The replay
  "Back to results": "回到结果",
  "Previous move": "上一步",
  "Next move": "下一步",
  Pause: "暂停",
  Play: "播放",
  Move: "步数",
  "Routes and stations only": "只看线路和{station}",
  "Points shown are from routes. Tickets, stations and the longest network are scored when the game ends, and cards drawn from the deck stay face down.":
    "这里的分数只算线路。{ticket}、{station}和最长线路到终局才计分，从牌堆抽的牌不公开。",
  "The board before the first move.": "第一步之前的地图。",
  // What a screen reader is told about the board
  "Board map. Arrow keys move between stations and routes; Enter opens one.": "地图。方向键在城和线路之间移动，回车打开。",
  "Board map": "地图",
  "Final scoreboard": "最终计分",
  to: "到",
  "any color": "任意一种牌",
  open: "还没人占",
  "Time is up. The turn was finished for you.": "时间到了，这一回合已替你走完。",
  "A bot could not finish its turn. Leave this game from the menu and start a new one.": "机器人没能走完这一回合。请从菜单离开，再开一局。",
  "Local bot could not complete its turn.": "本地机器人没能走完这一步。"
};

function fill(line: string, helpers: ChineseHelpers): string {
  return line.replace(/\{(train|locomotive|ticket|station|tunnel|ferry)\}/g, (_, name: "train" | "locomotive" | "ticket" | "station" | "tunnel" | "ferry") => helpers[name]);
}

/** The sentence in Chinese, or null when the table has no Chinese for it. */
export function toChinese(text: string, helpers: ChineseHelpers): string | null {
  const line = chineseLines[text];
  return line === undefined ? null : fill(line, helpers);
}
