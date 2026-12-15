import type { Language } from "../../../app/language";

/**
 * The rulebook, written from this game's own rules: every number in it is handed in from the rules
 * engine and the map being played, so the page cannot drift from what the table actually does.
 */
export interface GuideNumbers {
  trains: number;
  stations: number;
  stationValue: number;
  longestBonus: number;
  /** Points for a route of each length, shortest first. */
  routePoints: Array<{ length: number; points: number }>;
}

export interface GuideSection {
  id: string;
  title: string;
  /** One sentence that carries the section for someone who reads nothing else. */
  lead: string;
  points: string[];
  /** Shown as a small table under the points. */
  table?: { caption: string; columns: [string, string]; rows: Array<[string, string]> };
}

export interface GuideContent {
  title: string;
  intro: string;
  contents: string;
  sections: GuideSection[];
  /** Heading of the list that pairs a map's own words with the usual ones. */
  glossaryTitle: string;
  glossaryLead: string;
  back: string;
  showTips: string;
}

const english = (n: GuideNumbers): GuideContent => ({
  title: "How to play",
  intro:
    "Hudson Hustle is a game of building lines across a map. You collect cards, spend them to claim routes, and try to join the pairs of cities on your tickets before the trains run out. The player with the most points wins.",
  contents: "On this page",
  glossaryTitle: "Words on this map",
  glossaryLead: "This map has its own names for some things. The rules below use the usual ones.",
  back: "Back",
  showTips: "Show tips again",
  sections: [
    {
      id: "table",
      title: "What is in front of you",
      lead: "A map, a hand of cards, a few tickets, and a supply of trains.",
      points: [
        "The map shows cities joined by routes. A route is a row of spaces in one color, or in gray.",
        "Your hand is the cards you hold. Each color pays for routes of that color; a wild card stands in for any color.",
        "Cards to draw are a face-down deck and five face-up cards.",
        "Each ticket names two cities and a number of points.",
        `You start with ${n.trains} trains and ${n.stations} stations. The counts sit beside your name.`
      ]
    },
    {
      id: "turn",
      title: "A turn is one action",
      lead: "Do one of these four things, then your turn is over.",
      points: [
        "Draw cards. Take two, from the deck or from the five face-up cards. A face-up wild card counts as both: taking one ends your draw, and you cannot take one as your second card.",
        "Claim a route. Tap it on the map and pay for it.",
        "Build a station. Tap a city.",
        "Draw tickets. Take three and keep at least one."
      ]
    },
    {
      id: "claim",
      title: "Claiming a route",
      lead: "One card for each space, all of one color.",
      points: [
        "Pay with the route's color. A gray route takes any one color you choose.",
        "Wild cards can replace any of the cards.",
        "One of your trains goes on each space, so you cannot claim a route longer than the trains you have left.",
        "The points are yours at once, and a long route is worth far more than two short ones.",
        "A claimed route stays claimed for the rest of the game."
      ],
      table: {
        caption: "What a route is worth",
        columns: ["Spaces", "Points"],
        rows: n.routePoints.map(({ length, points }) => [String(length), String(points)])
      }
    },
    {
      id: "special",
      title: "Tunnels, ferries and double routes",
      lead: "Three kinds of route that change what a claim costs or who may make it.",
      points: [
        "Tunnel: when you claim one, three cards are turned over from the deck. Each one in the color you are paying with, and each wild card, adds one card to the price. Pay the extra and the route is yours.",
        "If you cannot pay the extra, the claim fails. You keep your cards, but the turn is spent. Bring spare cards to a tunnel.",
        "Ferry: some of its price must be paid in wild cards. The route says how many.",
        "Double route: two routes side by side between the same cities. With four players both can be claimed. With two or three, claiming one closes the other."
      ]
    },
    {
      id: "tickets",
      title: "Tickets",
      lead: "A ticket is a private goal: join its two cities.",
      points: [
        "You start with four tickets, one of them a long one, and keep at least two.",
        "A ticket is connected when your routes make an unbroken path between its two cities, by any way round.",
        "At the end each connected ticket adds its points, and each one that is not connected takes them away.",
        "Drawing more tickets costs a turn. Take them while you still have the trains and the turns to finish them.",
        "Point at a ticket, or tap it, to see its two cities on the map."
      ]
    },
    {
      id: "stations",
      title: "Stations",
      lead: "A station borrows one route that someone else claimed.",
      points: [
        "Build it in a city that has no station yet. When tickets are counted, you may use one other player's route that touches that city as if it were yours.",
        "It borrows one route, not a whole network, and it does not let you claim anything. You do not pick the route: the one that helps your tickets most is counted.",
        "The first station costs one card, the second two, the third three. Each payment is in one color; wild cards count.",
        `Every station you never build scores ${n.stationValue} points, so build one only when it saves a ticket worth more than that.`
      ]
    },
    {
      id: "end",
      title: "How the game ends",
      lead: "Trains are the clock.",
      points: [
        "The final round begins when a player ends a turn with two trains or fewer, or when no route on the map can still be claimed.",
        "Every other player then takes one last turn.",
        "Route points have been counted along the way. Then tickets are added or taken away, and each unbuilt station scores.",
        `The player whose routes make the longest unbroken line scores ${n.longestBonus} more. If two players tie for it, both score.`
      ]
    },
    {
      id: "here",
      title: "Playing here",
      lead: "At one screen, or each on your own.",
      points: [
        "One screen: players take turns at the same device. Between turns the cards are covered until the next player says they are ready. Alone against bots, nothing is covered.",
        "Online: one player opens a room and sends the link. Everyone marks ready, and the host starts the game.",
        "With a turn timer, a turn that runs out is finished for you: the fewest tickets are kept, or cards are drawn from the deck. Online, the same is done for a player who has left the table.",
        "Bots follow the same rules and score the same way as people.",
        "Tips appear the first time each thing comes up at the table. In a game, this page has a button that shows them again."
      ]
    }
  ]
});

const chinese = (n: GuideNumbers): GuideContent => ({
  title: "怎么玩",
  intro: "Hudson Hustle 是一个在地图上修线路的游戏。你收集牌，用牌占下线路，赶在车厢用完之前，把每张车票上的两座城连起来。最后分数最高的人赢。",
  contents: "本页内容",
  glossaryTitle: "这张图上的叫法",
  glossaryLead: "这张图给一些东西起了自己的名字。下面的规则用的是通用的叫法。",
  back: "返回",
  showTips: "重新显示提示",
  sections: [
    {
      id: "table",
      title: "桌上有什么",
      lead: "一张地图，一手牌，几张车票，还有一批车厢。",
      points: [
        "地图上是一座座城，城和城之间由线路连着。一条线路是一排同色的格子，也可能是灰色的。",
        "手牌是你手里的牌。哪种颜色的牌就付哪种颜色的线路；百搭牌可以当任何颜色。",
        "可抽的牌有一个盖着的牌堆和五张明牌。",
        "每张车票写着两座城和一个分数。",
        `开局时你有 ${n.trains} 个车厢和 ${n.stations} 个车站，数量显示在你的名字旁边。`
      ]
    },
    {
      id: "turn",
      title: "一个回合做一件事",
      lead: "下面四件事里做一件，这个回合就结束了。",
      points: [
        "抽牌：拿两张，从牌堆或五张明牌里拿。明牌里的百搭牌算两张：拿了它就不能再拿，第二张也不能拿它。",
        "占线路：在地图上点一条线路，然后付牌。",
        "建车站：点一座城。",
        "抽车票：拿三张，至少留一张。"
      ]
    },
    {
      id: "claim",
      title: "占一条线路",
      lead: "一格一张牌，全用同一种颜色。",
      points: [
        "线路是什么颜色就付什么颜色。灰色线路可以任选一种颜色，但必须全是那一种。",
        "百搭牌可以顶替其中任何一张。",
        "每格还要放上你的一个车厢，所以线路比你剩下的车厢长就占不了。",
        "占下立刻得分，而且一条长线路比两条短线路值得多。",
        "线路一旦被占，到终局都不会变。"
      ],
      table: {
        caption: "一条线路值多少分",
        columns: ["格数", "分数"],
        rows: n.routePoints.map(({ length, points }) => [String(length), String(points)])
      }
    },
    {
      id: "special",
      title: "隧道、渡轮和并行线路",
      lead: "这三种线路会改变价钱，或者改变谁能占。",
      points: [
        "隧道：占的时候从牌堆翻开三张牌。翻出的每一张和你付的颜色相同的牌，以及每一张百搭牌，都让价钱多一张。把多的付上，线路就是你的。",
        "多的付不出，这次就占不成。牌还在你手里，但这个回合用掉了。去占隧道要多带几张牌。",
        "渡轮：价钱里有几张必须用百搭牌付，线路上写着要几张。",
        "并行线路：同样两座城之间并排的两条线路。四人局里两条都能占；两人或三人局里，占了一条，另一条就关闭。"
      ]
    },
    {
      id: "tickets",
      title: "车票",
      lead: "车票是你自己的目标：把上面的两座城连起来。",
      points: [
        "开局拿到四张车票，其中一张是长途票，至少留两张。",
        "你占的线路能从一座城不间断地走到另一座城，这张车票就算连通，怎么绕都行。",
        "终局时，连通的车票加上面的分，没连通的扣上面的分。",
        "再抽车票要花一个回合。车厢和回合都还够的时候再抽。",
        "指着或点一张车票，它的两座城会在地图上亮起来。"
      ]
    },
    {
      id: "stations",
      title: "车站",
      lead: "车站让你借用别人占的一条线路。",
      points: [
        "车站建在还没有车站的城里。计算车票时，经过这座城的一条别人的线路可以当成你的。",
        "它只借一条线路，不是借整张网，也不能帮你占任何线路。借哪一条不用你选：按对你的车票最有利的那条算。",
        "第一个车站付一张牌，第二个两张，第三个三张。每次都要用同一种颜色，百搭牌也算。",
        `没建的车站终局时每个算 ${n.stationValue} 分，所以只有当它能救回一张更值钱的车票时才建。`
      ]
    },
    {
      id: "end",
      title: "怎么结束",
      lead: "车厢就是倒计时。",
      points: [
        "有人结束回合时只剩两个或更少的车厢，或者地图上没有线路可占了，就进入最后一轮。",
        "其他每位玩家各再走一个回合。",
        "线路分一路上已经算过。这时再把车票的分加上或扣掉，没建的车站也各自算分。",
        `谁的线路连成的不间断的一条线最长，谁再加 ${n.longestBonus} 分。并列最长的各得一份。`
      ]
    },
    {
      id: "here",
      title: "在这里怎么玩",
      lead: "可以共用一块屏幕，也可以各用各的。",
      points: [
        "同屏：大家在同一台设备上轮流走。换人时手牌会盖住，等下一位说准备好了再亮出来。一个人对机器人时什么都不盖。",
        "联机：一个人开房间，把链接发出去。每个人点准备，然后房主开局。",
        "开了计时的桌上，时间用完会替你走完这一回合：车票留最少的几张，或者从牌堆抽牌。联机时，离开牌桌的玩家也这样处理。",
        "机器人和人守同样的规则，也一样计分。",
        "每件事第一次出现时桌上会有提示。在对局里，这一页有个按钮可以让提示重新出现。"
      ]
    }
  ]
});

export function guideContent(language: Language, numbers: GuideNumbers): GuideContent {
  return language === "zh" ? chinese(numbers) : english(numbers);
}

/** The usual name of each thing a map may rename, in each language. */
export const usualNames: Record<Language, { train: string; locomotive: string; ticket: string; station: string; tunnel: string; ferry: string }> = {
  en: { train: "train", locomotive: "wild card", ticket: "ticket", station: "station", tunnel: "tunnel", ferry: "ferry" },
  zh: { train: "车厢", locomotive: "百搭牌", ticket: "车票", station: "车站", tunnel: "隧道", ferry: "渡轮" }
};
