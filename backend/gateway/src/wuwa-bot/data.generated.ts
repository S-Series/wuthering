// 자동 생성 파일. 직접 고치지 말고 `npm run discord:generate`를 실행한다.
// 원본: frontend/src/datas, frontend/src/posts/homePosts
import type { CharacterInfo, Localized, PostInfo } from "./types.js";

export const CHARACTERS: CharacterInfo[] = [
  {
    "id": "anna",
    "name": {
      "kr": "안나",
      "en": "Anna",
      "jp": "アンナ",
      "zh": "安娜"
    },
    "element": "fusion",
    "weaponType": "rectifier",
    "version": 4,
    "harmonySets": [
      {
        "kr": "욕망의 핏빛 가시관",
        "en": "Thorns of Ambition",
        "jp": "ソーンズ・アンビション",
        "zh": "血棘权欲之路"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      },
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "악몽의 욕망",
        "en": "Nightmare's Desire",
        "jp": "ナイトメア・デザイアー",
        "zh": "魇欲"
      },
      {
        "kr": "파도의 기록",
        "en": "Cosmic Ripples",
        "jp": "栄枯の湖岸",
        "zh": "漪澜浮录"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "폴레모스",
      "en": "Polemos",
      "jp": "ポレモス",
      "zh": "波莱莫斯"
    },
    "skillOrder": [
      "forte",
      "basic",
      "skill",
      "liberation",
      "outro"
    ]
  },
  {
    "id": "lucielle",
    "name": {
      "kr": "루시엘",
      "en": "Lucielle",
      "jp": "ルシェル",
      "zh": "露希尔"
    },
    "element": "spectro",
    "weaponType": "pistol",
    "version": 4,
    "harmonySets": [
      {
        "kr": "내일을 품은 맹세",
        "en": "Vow for Tomorrow",
        "jp": "トゥモローズ・ヴァウ",
        "zh": "心怀明日之誓"
      },
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "치료 효과 보너스",
        "en": "Heal Bonus",
        "jp": "HP回復効果アップ",
        "zh": "治療效果加成"
      },
      {
        "kr": "HP%",
        "en": "HP%",
        "jp": "HP%",
        "zh": "生命%"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "HP%",
        "en": "HP%",
        "jp": "HP%",
        "zh": "生命%"
      }
    ],
    "energyRegenTarget": 260,
    "weapons": [
      {
        "kr": "미야오",
        "en": "Meow",
        "jp": "ミァウ",
        "zh": "喵呜"
      },
      {
        "kr": "럴러바이",
        "en": "Lullaby",
        "jp": "ララバイ",
        "zh": "安魂"
      },
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 사토리스",
      "en": "Reminiscence: Satoris",
      "jp": "響き渡る共鳴・サトリス",
      "zh": "共鸣回响·沙多里斯"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "lily",
    "name": {
      "kr": "릴리",
      "en": "Lily",
      "jp": "リリー",
      "zh": "莉莉"
    },
    "element": "spectro",
    "weaponType": "pistol",
    "version": 3.8,
    "harmonySets": [
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      },
      {
        "kr": "추억에 붉게 물든 꽃",
        "en": "Flower of Tinged Yearning",
        "jp": "フラワー・レミニセンス",
        "zh": "茜染怀想之花"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "치료 효과 보너스",
        "en": "Heal Bonus",
        "jp": "HP回復効果アップ",
        "zh": "治療效果加成"
      },
      {
        "kr": "HP%",
        "en": "HP%",
        "jp": "HP%",
        "zh": "生命%"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "HP%",
        "en": "HP%",
        "jp": "HP%",
        "zh": "生命%"
      }
    ],
    "energyRegenTarget": 260,
    "weapons": [
      {
        "kr": "럴러바이",
        "en": "Lullaby",
        "jp": "ララバイ",
        "zh": "安魂"
      },
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      },
      {
        "kr": "화려한 악곡",
        "en": "Cadenza",
        "jp": "華麗カテンツァ",
        "zh": "华彩乐段"
      }
    ],
    "mainEcho": {
      "kr": "돌아갈 곳이 없는 오류",
      "en": "Fallacy of No Return",
      "jp": "フェイタルエラー",
      "zh": "无归的谬误"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "outro",
      "skill",
      "basic"
    ]
  },
  {
    "id": "hsin",
    "name": {
      "kr": "여우의 별자리",
      "en": "Hsin",
      "jp": "心",
      "zh": "心"
    },
    "element": "electro",
    "weaponType": "rectifier",
    "version": 3.7,
    "harmonySets": [
      {
        "kr": "꿈으로 세상을 비추는 마음",
        "en": "Heart of Sworn Vigil",
        "jp": "銜夢照世の心",
        "zh": "衔梦照世之心"
      },
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "옥궐에 피는 꽃",
        "en": "Blooming Jadehaven",
        "jp": "玉殿に咲き満ちる玄華",
        "zh": "玉阙玄华"
      },
      {
        "kr": "잊혀진 피안의 슬픈 악장",
        "en": "Lethean Elegy",
        "jp": "幽冥の忘憂曲",
        "zh": "幽冥的忘忧章"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 태초의 여우의 별자리 · 천연",
      "en": "Reminiscence: Suhsin the Inevitable",
      "jp": "響き渡る共鳴・天演溯心",
      "zh": "共鸣回响·天演溯心"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "suoming",
    "name": {
      "kr": "쇄명",
      "en": "Suoming",
      "jp": "鎖暝",
      "zh": "锁暝"
    },
    "element": "electro",
    "weaponType": "sword",
    "version": 3.7,
    "harmonySets": [
      {
        "kr": "꿈으로 세상을 비추는 마음",
        "en": "Heart of Sworn Vigil",
        "jp": "銜夢照世の心",
        "zh": "衔梦照世之心"
      },
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "침명",
        "en": "Unspoken Rue",
        "jp": "沈冥",
        "zh": "沉冥"
      },
      {
        "kr": "날카로운 봄",
        "en": "Red Spring",
        "jp": "春裁ち",
        "zh": "裁春"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 태초의 여우의 별자리 · 천연",
      "en": "Reminiscence: Suhsin the Inevitable",
      "jp": "響き渡る共鳴・天演溯心",
      "zh": "共鸣回响·天演溯心"
    },
    "skillOrder": [
      "forte",
      "basic",
      "skill",
      "liberation",
      "outro"
    ]
  },
  {
    "id": "jingran",
    "name": {
      "kr": "경연",
      "en": "Jingran",
      "jp": "景燃",
      "zh": "景燃"
    },
    "element": "fusion",
    "weaponType": "broadblade",
    "version": 3.6,
    "harmonySets": [
      {
        "kr": "황천길을 밝히는 등불",
        "en": "Lamp of Nether Road",
        "jp": "冥夜を導く灯",
        "zh": "冥途夜行之灯"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "HP%",
        "en": "HP%",
        "jp": "HP%",
        "zh": "生命%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "수많은 인도",
        "en": "Thousandfold Deliverance",
        "jp": "幾千の導き",
        "zh": "千般渡"
      },
      {
        "kr": "천둥벼락을 다스리는 권능",
        "en": "Thunderflare Dominion",
        "jp": "雷霆を統べし王剣",
        "zh": "驭冕铸雷之权"
      },
      {
        "kr": "태평성대",
        "en": "Ages of Harvest",
        "jp": "歳華調和",
        "zh": "时和岁稔"
      }
    ],
    "mainEcho": {
      "kr": "만와뢰 · 잔해",
      "en": "Myriad Snare: Rustfire Chassis",
      "jp": "万囮の檻・朽躯",
      "zh": "万囮牢·朽躯"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "qingxiao",
    "name": {
      "kr": "청초",
      "en": "Qingxiao",
      "jp": "清宵",
      "zh": "清宵"
    },
    "element": "aero",
    "weaponType": "sword",
    "version": 3.6,
    "harmonySets": [
      {
        "kr": "악을 씻어내는 마음",
        "en": "Heart of Evil's Purge",
        "jp": "煞を祓う浄心",
        "zh": "清邪荡煞之心"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "옥빛 구름",
        "en": "Glint of Clouds",
        "jp": "雲琅",
        "zh": "雲琅"
      },
      {
        "kr": "흔들리지 않는 용기",
        "en": "Unflickering Valor",
        "jp": "エンドレスボヤージュ",
        "zh": "不灭航路"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "하늘의 기관 인형 · 겁살",
      "en": "Calamity Effigy",
      "jp": "天傀劫殺",
      "zh": "天傀劫煞"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "outro",
      "basic",
      "skill"
    ]
  },
  {
    "id": "rover_electro",
    "name": {
      "kr": "방랑자 (전도)",
      "en": "Rover: Electro",
      "jp": "漂泊者（電導）",
      "zh": "漂泊者（导电）"
    },
    "element": "electro",
    "weaponType": "sword",
    "version": 3.5,
    "harmonySets": [
      {
        "kr": "거울 그림자에 번개가 스치는 찰나",
        "en": "Flash of Electric Reflection",
        "jp": "鏡影流電の閃",
        "zh": "镜影流电之瞬"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      },
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      },
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "솟아오르는 화염",
        "en": "Blazing Brilliance",
        "jp": "赫く燃ゆる流光",
        "zh": "赫奕流明"
      },
      {
        "kr": "날카로운 봄",
        "en": "Red Spring",
        "jp": "春裁ち",
        "zh": "裁春"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 태초의 여우의 별자리 · 천연",
      "en": "Reminiscence: Suhsin the Inevitable",
      "jp": "響き渡る共鳴・天演溯心",
      "zh": "共鸣回响·天演溯心"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "suisui",
    "name": {
      "kr": "수수",
      "en": "수수",
      "jp": "수수",
      "zh": "수수"
    },
    "element": "glacio",
    "weaponType": "rectifier",
    "version": 3.5,
    "harmonySets": [
      {
        "kr": "내려앉은 깃털의 노래",
        "en": "Song of Feathered Trace",
        "jp": "羽舞う塵世の歌",
        "zh": "羽落空尘之歌"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "치료 효과 보너스",
        "en": "Heal Bonus",
        "jp": "HP回復効果アップ",
        "zh": "治療效果加成"
      },
      {
        "kr": "HP%",
        "en": "HP%",
        "jp": "HP%",
        "zh": "生命%"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "HP%",
        "en": "HP%",
        "jp": "HP%",
        "zh": "生命%"
      }
    ],
    "energyRegenTarget": 260,
    "weapons": [
      {
        "kr": "노을에 깃든 이슬",
        "en": "Firstlight's Herald",
        "jp": "夕霞の飲露",
        "zh": "栖霞饮露"
      },
      {
        "kr": "판타지 변주",
        "en": "Variation",
        "jp": "奇妙バリエーション",
        "zh": "奇幻变奏"
      }
    ],
    "mainEcho": {
      "kr": "만와뢰 · 잔해",
      "en": "Myriad Snare: Rustfire Chassis",
      "jp": "万囮の檻・朽躯",
      "zh": "万囮牢·朽躯"
    },
    "skillOrder": [
      "liberation",
      "skill",
      "forte",
      "outro",
      "basic"
    ]
  },
  {
    "id": "xuanling",
    "name": {
      "kr": "양양 · 현령",
      "en": "Yangyang: Xuanling",
      "jp": "秧秧・玄翎",
      "zh": "秧秧·玄翎"
    },
    "element": "havoc",
    "weaponType": "sword",
    "version": 3.5,
    "harmonySets": [
      {
        "kr": "내려앉은 깃털의 노래",
        "en": "Song of Feathered Trace",
        "jp": "羽舞う塵世の歌",
        "zh": "羽落空尘之歌"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "아득히 푸른 하늘",
        "en": "Azure Oath",
        "jp": "天つ蒼淵",
        "zh": "天之苍苍"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "천괴중루",
      "en": "Thousand-Puppet Pavilion",
      "jp": "千傀の重楼",
      "zh": "千傀重楼"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "lucilla",
    "name": {
      "kr": "루실라",
      "en": "Lucilla",
      "jp": "ルシラー",
      "zh": "洛瑟菈"
    },
    "element": "glacio",
    "weaponType": "rectifier",
    "version": 3.4,
    "harmonySets": [
      {
        "kr": "소리 없이 내려앉은 기도의 눈",
        "en": "Wishes of Quiet Snowfall",
        "jp": "静寂祈念の雪",
        "zh": "雪落无声之愿"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "응결 피해보너스",
        "en": "Glacio DMG Bonus",
        "jp": "凝縮ダメージアップ",
        "zh": "冷凝伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 100,
    "weapons": [
      {
        "kr": "프리즈 프레임",
        "en": "Freeze Frame",
        "jp": "フリーズフレーム",
        "zh": "存帧"
      },
      {
        "kr": "잊혀진 피안의 슬픈 악장",
        "en": "Lethean Elegy",
        "jp": "幽冥の忘憂曲",
        "zh": "幽冥的忘忧章"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 명식 · 허무의 신",
      "en": "Reminiscence: Threnodian - Voidborne Construct",
      "jp": "響き渡る共鳴・鳴式・虚構神機",
      "zh": "共鸣回响·鸣式·虚造神型"
    },
    "skillOrder": [
      "liberation",
      "skill",
      "forte",
      "outro",
      "basic"
    ]
  },
  {
    "id": "lucy",
    "name": {
      "kr": "루시",
      "en": "Lucy",
      "jp": "ルーシー",
      "zh": "露西"
    },
    "element": "spectro",
    "weaponType": "pistol",
    "version": 3.4,
    "harmonySets": [
      {
        "kr": "꿈을 깨뜨리는 망령의 악몽",
        "en": "Shadow of Shattered Dreams",
        "jp": "ナイトメア・スペクター",
        "zh": "碎梦亡鬼之魇"
      },
      {
        "kr": "빛나는 별",
        "en": "Celestial Light",
        "jp": "闇を取り払う浮星",
        "zh": "浮星祛暗"
      },
      {
        "kr": "영원의 광채",
        "en": "Eternal Radiance",
        "jp": "エターナル・ライト",
        "zh": "此间永驻之光"
      },
      {
        "kr": "역광 속 눈부신 서약",
        "en": "Pact of Neonlight Leap",
        "jp": "リフレクト・ブレイズ",
        "zh": "逆光跃彩之约"
      },
      {
        "kr": "흐르는 금빛 속 진리의 답",
        "en": "Rite of Cilded Revelation",
        "jp": "ゴールデン・ヴァリアント",
        "zh": "流金溯真之式"
      },
      {
        "kr": "마음을 엮은 꿈의 그림자",
        "en": "Reel of Spliced Memories",
        "jp": "モンタージュ・シルエット",
        "zh": "剪心辑梦之影"
      },
      {
        "kr": "끊임없는 잔향",
        "en": "Lingering Tunes",
        "jp": "絶えない余韻",
        "zh": "不绝余音"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "회절 피해보너스",
        "en": "Spectro DMG Bonus",
        "jp": "回折ダメージアップ",
        "zh": "衍射傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "스펙트럴 트리거",
        "en": "Spectral Trigger",
        "jp": "スペクトラル・トリガー",
        "zh": "蜃影"
      },
      {
        "kr": "위상의 파동",
        "en": "Phasic Homogenizer",
        "jp": "フェーズのさざ波",
        "zh": "相位涟漪"
      },
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 악몽 아담 · 스매셔",
      "en": "Reminiscence - Nightmare: Adam Smasher",
      "jp": "響き渡る共鳴・ナイトメア・スマッシャー",
      "zh": "共鸣回响·梦魇亚当·重锤"
    },
    "skillOrder": [
      "liberation",
      "basic",
      "forte",
      "skill",
      "outro"
    ]
  },
  {
    "id": "rebecca",
    "name": {
      "kr": "레베카",
      "en": "Rebecca",
      "jp": "レベッカ",
      "zh": "丽贝卡"
    },
    "element": "electro",
    "weaponType": "pistol",
    "version": 3.4,
    "harmonySets": [
      {
        "kr": "꿈을 깨뜨리는 망령의 악몽",
        "en": "Shadow of Shattered Dreams",
        "jp": "ナイトメア・スペクター",
        "zh": "碎梦亡鬼之魇"
      },
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      },
      {
        "kr": "마음을 엮은 꿈의 그림자",
        "en": "Reel of Spliced Memories",
        "jp": "モンタージュ・シルエット",
        "zh": "剪心辑梦之影"
      },
      {
        "kr": "끊임없는 잔향",
        "en": "Lingering Tunes",
        "jp": "絶えない余韻",
        "zh": "不绝余音"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "스컬 스래셔",
        "en": "Skull Thrasher",
        "jp": "スカル・ポッパー",
        "zh": "碎骨"
      },
      {
        "kr": "위상의 파동",
        "en": "Phasic Homogenizer",
        "jp": "フェーズのさざ波",
        "zh": "相位涟漪"
      },
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 악몽 아담 · 스매셔",
      "en": "Reminiscence - Nightmare: Adam Smasher",
      "jp": "響き渡る共鳴・ナイトメア・スマッシャー",
      "zh": "共鸣回响·梦魇亚当·重锤"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "outro",
      "skill"
    ]
  },
  {
    "id": "denia",
    "name": {
      "kr": "데니아",
      "en": "Denia",
      "jp": "stay tune",
      "zh": "达妮娅"
    },
    "element": "fusion",
    "weaponType": "rectifier",
    "version": 3.3,
    "harmonySets": [
      {
        "kr": "오색찬란한 거품",
        "en": "Chromatic Foam",
        "jp": "パティナ・フォーム",
        "zh": "斑駁粉飾之沫"
      },
      {
        "kr": "마음을 엮은 꿈의 그림자",
        "en": "Reel of Spliced Memories",
        "jp": "モンタージュ・シルエット",
        "zh": "剪心辑梦之影"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "위조된 작은별",
        "en": "Forged Dwarf Star",
        "jp": "偽物の矮星",
        "zh": "赝作的矮星"
      },
      {
        "kr": "잊혀진 피안의 슬픈 악장",
        "en": "Lethean Elegy",
        "jp": "幽冥の忘憂曲",
        "zh": "幽冥的忘忧章"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 데니아",
      "en": "Reminiscence: Denia",
      "jp": "響き渡る共鳴・ダーニャ",
      "zh": "共鸣回响·达妮娅"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "hiyuki",
    "name": {
      "kr": "히유키",
      "en": "Hiyuki",
      "jp": "緋雪",
      "zh": "绯雪"
    },
    "element": "glacio",
    "weaponType": "sword",
    "version": 3.3,
    "harmonySets": [
      {
        "kr": "소리 없이 내려앉은 기도의 눈",
        "en": "Wishes of Quiet Snowfall",
        "jp": "静寂祈念の雪",
        "zh": "雪落无声之愿"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "응결 피해보너스",
        "en": "Glacio DMG Bonus",
        "jp": "凝縮ダメージアップ",
        "zh": "冷凝伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "서린 불꽃",
        "en": "Frostburn",
        "jp": "灼霜",
        "zh": "灼霜"
      },
      {
        "kr": "솟아오르는 화염",
        "en": "Blazing Brilliance",
        "jp": "赫く燃ゆる流光",
        "zh": "赫奕流明"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 명식 · 허무의 신",
      "en": "Reminiscence: Threnodian - Voidborne Construct",
      "jp": "響き渡る共鳴・鳴式・虚構神機",
      "zh": "共鸣回响·鸣式·虚造神型"
    },
    "skillOrder": [
      "liberation",
      "basic",
      "forte",
      "skill",
      "outro"
    ]
  },
  {
    "id": "sigrika",
    "name": {
      "kr": "시그리카",
      "en": "Sigrika",
      "jp": "Sigrika",
      "zh": "Sigrika"
    },
    "element": "aero",
    "weaponType": "gauntlet",
    "version": 3.2,
    "harmonySets": [
      {
        "kr": "함의의 소리를 따라",
        "en": "Sound of True Name",
        "jp": "セマンティック・ウィッシュ",
        "zh": "聽喚語義之願"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      },
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      }
    ],
    "energyRegenTarget": 150,
    "weapons": [
      {
        "kr": "솔스원의 해석",
        "en": "Solsworn Ciphers",
        "jp": "ソル・スウォーンの注釈",
        "zh": "昭日譯註"
      },
      {
        "kr": "날카로운 봄",
        "en": "Red Spring",
        "jp": "春裁ち",
        "zh": "裁春"
      },
      {
        "kr": "솟아오르는 화염",
        "en": "Blazing Brilliance",
        "jp": "赫く燃ゆる流光",
        "zh": "赫奕流明"
      }
    ],
    "mainEcho": {
      "kr": "이름없는 탐색자",
      "en": "Nameless Explorer",
      "jp": "名もない探索者",
      "zh": "無銘探索者"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "outro",
      "skill"
    ]
  },
  {
    "id": "aemeath",
    "name": {
      "kr": "에이메스",
      "en": "Aemeath",
      "jp": "エイメス",
      "zh": "爱弥斯"
    },
    "element": "fusion",
    "weaponType": "sword",
    "version": 3.1,
    "harmonySets": [
      {
        "kr": "긴 여정을 떠나는 별",
        "en": "Trailblazing Star",
        "jp": "アストロ・ロード",
        "zh": "長路啟航之星"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "영원한 샛별",
        "en": "Everbright Polestar",
        "jp": "とこしえの明星",
        "zh": "永远的启明星"
      },
      {
        "kr": "솟아오르는 화염",
        "en": "Blazing Brilliance",
        "jp": "赫く燃ゆる流光",
        "zh": "赫奕流明"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "시길룸",
      "en": "Sigillum",
      "jp": "シギルム",
      "zh": "辛吉勒姆"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "luuk_herssen",
    "name": {
      "kr": "루크 헤르센",
      "en": "Luuk Herssen",
      "jp": "エイメス",
      "zh": "爱弥斯"
    },
    "element": "spectro",
    "weaponType": "gauntlet",
    "version": 3.1,
    "harmonySets": [
      {
        "kr": "흐르는 금빛 속 진리의 답",
        "en": "Rite of Cilded Revelation",
        "jp": "ゴールデン・ヴァリアント",
        "zh": "流金溯真之式"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "회절 피해보너스",
        "en": "Spectro DMG Bonus",
        "jp": "回折ダメージアップ",
        "zh": "衍射傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "한낮의 의지",
        "en": "Daybreaker's Spine",
        "jp": "デイブレイカースパイン",
        "zh": "白昼之脊"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "트윈 노바 · 네뷸러스 캐논",
      "en": "Twin Nova: Nebulous Cannon",
      "jp": "バイポーラ・ノヴァライザー",
      "zh": "双极·星升辉铳"
    },
    "skillOrder": [
      "skill",
      "liberation",
      "basic",
      "forte",
      "outro"
    ]
  },
  {
    "id": "lynae",
    "name": {
      "kr": "린네",
      "en": "lynae",
      "jp": "リンネー",
      "zh": "琳奈"
    },
    "element": "spectro",
    "weaponType": "pistol",
    "version": 3,
    "harmonySets": [
      {
        "kr": "역광 속 눈부신 서약",
        "en": "Pact of Neonlight Leap",
        "jp": "リフレクト・ブレイズ",
        "zh": "逆光跃彩之约"
      },
      {
        "kr": "흐르는 금빛 속 진리의 답",
        "en": "Rite of Cilded Revelation",
        "jp": "ゴールデン・ヴァリアント",
        "zh": "流金溯真之式"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "회절 피해보너스",
        "en": "Spectro DMG Bonus",
        "jp": "回折ダメージアップ",
        "zh": "衍射傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "스펙트럼 블래스터",
        "en": "Spectrum Blaster",
        "jp": "スペクトル・ブラスター",
        "zh": "溢彩荧辉"
      },
      {
        "kr": "위상의 파동",
        "en": "Phasic Homogenizer",
        "jp": "フェーズのさざ波",
        "zh": "相位涟漪"
      },
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "하이와티아",
      "en": "Hyvatia",
      "jp": "ハイヴェイシャ",
      "zh": "海維夏"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "mornye",
    "name": {
      "kr": "모니에",
      "en": "mornye",
      "jp": "モーニエ",
      "zh": "莫宁"
    },
    "element": "fusion",
    "weaponType": "broadblade",
    "version": 3,
    "harmonySets": [
      {
        "kr": "빛을 쫓는 별의 고리",
        "en": "Halo of Starry Radiance",
        "jp": "スターブライト・リング",
        "zh": "星构寻辉之环"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "방어력%",
        "en": "Def%",
        "jp": "防御力%",
        "zh": "防御%"
      },
      {
        "kr": "치료 효과 보너스",
        "en": "Heal Bonus",
        "jp": "HP回復効果アップ",
        "zh": "治療效果加成"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "방어력%",
        "en": "Def%",
        "jp": "防御力%",
        "zh": "防御%"
      }
    ],
    "energyRegenTarget": 260,
    "weapons": [
      {
        "kr": "별하늘 연산 측정기",
        "en": "Starfield Calibrator",
        "jp": "スターキャリブレーター",
        "zh": "宙算仪轨"
      },
      {
        "kr": "기묘한 울림",
        "en": "Discord",
        "jp": "霊感ディスコード",
        "zh": "异响空灵"
      }
    ],
    "mainEcho": {
      "kr": "리액터 허스크",
      "en": "Reactor Husk",
      "jp": "ドライブの機骸",
      "zh": "爐芯機骸"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "buling",
    "name": {
      "kr": "복링",
      "en": "buling",
      "jp": "卜霊",
      "zh": "卜灵"
    },
    "element": "electro",
    "weaponType": "rectifier",
    "version": 2.8,
    "harmonySets": [
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      },
      {
        "kr": "치료 효과 보너스",
        "en": "Heal Bonus",
        "jp": "HP回復効果アップ",
        "zh": "治療效果加成"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 160,
    "weapons": [
      {
        "kr": "판타지 변주",
        "en": "Variation",
        "jp": "奇妙バリエーション",
        "zh": "奇幻变奏"
      },
      {
        "kr": "25형 증폭기 · 울림의 멜로디",
        "en": "Rectifier#25",
        "jp": "鳴動機＃25",
        "zh": "鸣动仪-25型"
      }
    ],
    "mainEcho": {
      "kr": "돌아갈 곳이 없는 오류",
      "en": "Fallacy of No Return",
      "jp": "フェイタルエラー",
      "zh": "无归的谬误"
    },
    "skillOrder": [
      "forte",
      "basic",
      "skill",
      "outro",
      "liberation"
    ]
  },
  {
    "id": "chisa",
    "name": {
      "kr": "치사",
      "en": "chisa",
      "jp": "千咲",
      "zh": "千咲"
    },
    "element": "havoc",
    "weaponType": "broadblade",
    "version": 2.8,
    "harmonySets": [
      {
        "kr": "운명을 붕괴시키는 현",
        "en": "Thread of Severed Fate",
        "jp": "命理崩壊の弦",
        "zh": "命理崩毁之弦"
      },
      {
        "kr": "어둠의 장막",
        "en": "Midnight Veil",
        "jp": "ミッドナイト・ベール",
        "zh": "幽夜隐匿之帷"
      },
      {
        "kr": "빛을 삼키는 해",
        "en": "Sun-sinking Eclipse",
        "jp": "二度と輝かない沈日",
        "zh": "沉日劫明"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 135,
    "weapons": [
      {
        "kr": "쿠모키리",
        "en": "Kumokiri",
        "jp": "曇斬",
        "zh": "昙切"
      },
      {
        "kr": "에너지 절단",
        "en": "Radiance Cleaver",
        "jp": "ラディアンスの切っ先",
        "zh": "源能机锋"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 명식 · 레비아탄",
      "en": "Reminiscence: Threnodian - Leviathan",
      "jp": "響き渡る共鳴・鳴式・レビヤタン",
      "zh": "共鸣回响·鸣式·利维亚坦"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "galbrena",
    "name": {
      "kr": "갈브레나",
      "en": "galbrena",
      "jp": "ガルブレーナ",
      "zh": "嘉贝莉娜"
    },
    "element": "fusion",
    "weaponType": "pistol",
    "version": 2.7,
    "harmonySets": [
      {
        "kr": "불타는 깃털을 펼친 사냥꾼의 그림자",
        "en": "Flamewing's Shadow",
        "jp": "インフェルノ・シャドウ",
        "zh": "焚羽猎魔之影"
      },
      {
        "kr": "솟구치는 용암",
        "en": "Molten Rift",
        "jp": "山を轟かせる崩火",
        "zh": "熔山裂谷"
      },
      {
        "kr": "긴 여정을 떠나는 별",
        "en": "Trailblazing Star",
        "jp": "アストロ・ロード",
        "zh": "長路啟航之星"
      },
      {
        "kr": "오색찬란한 거품",
        "en": "Chromatic Foam",
        "jp": "パティナ・フォーム",
        "zh": "斑駁粉飾之沫"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "얽혀진 빛과 그림자",
        "en": "Lux & Umbra",
        "jp": "ルクス＆アンブラ",
        "zh": "光影双生"
      },
      {
        "kr": "위상의 파동",
        "en": "Phasic Homogenizer",
        "jp": "フェーズのさざ波",
        "zh": "相位涟漪"
      },
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "코로사우루스",
      "en": "Corrosaurus",
      "jp": "コロサウルス",
      "zh": "蝕脊龍"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "qiuyuan",
    "name": {
      "kr": "구원",
      "en": "qiuyuan",
      "jp": "仇遠",
      "zh": "仇远"
    },
    "element": "aero",
    "weaponType": "sword",
    "version": 2.7,
    "harmonySets": [
      {
        "kr": "만물의 숨결에 비롯된 울림",
        "en": "Law of Harmony",
        "jp": "エーテル・レゾナンス",
        "zh": "息界同调之律"
      },
      {
        "kr": "스쳐가는 바람",
        "en": "Sierra Gale",
        "jp": "谷を突き抜ける長風",
        "zh": "啸谷长风"
      },
      {
        "kr": "함의의 소리를 따라",
        "en": "Sound of True Name",
        "jp": "セマンティック・ウィッシュ",
        "zh": "聽喚語義之願"
      },
      {
        "kr": "영광이 깃든 바람",
        "en": "Windward Pilgrimage",
        "jp": "グロリアス・ウィンド",
        "zh": "愿戴荣光之旅"
      },
      {
        "kr": "끝없는 하늘",
        "en": "Gusts of Welkin",
        "jp": "バウンドレス・スカイ",
        "zh": "流云逝尽之空"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "푸른 의지",
        "en": "Emerald Sentence",
        "jp": "破敵の鋭竹",
        "zh": "裁竹"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 펜리코",
      "en": "Reminiscence: Fenrico",
      "jp": "響き渡る共鳴・フェンリコ",
      "zh": "共鸣回响·芬莱克"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "outro",
      "skill",
      "basic"
    ]
  },
  {
    "id": "augusta",
    "name": {
      "kr": "아우구스타",
      "en": "augusta",
      "jp": "オーガスタ",
      "zh": "奥古斯塔"
    },
    "element": "electro",
    "weaponType": "broadblade",
    "version": 2.6,
    "harmonySets": [
      {
        "kr": "영광의 칼날로 만들어진 왕관",
        "en": "Crown of Valor",
        "jp": "グローリーフォージ・クラウン",
        "zh": "荣斗铸锋之冠"
      },
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "천둥벼락을 다스리는 권능",
        "en": "Thunderflare Dominion",
        "jp": "雷霆を統べし王剣",
        "zh": "驭冕铸雷之权"
      },
      {
        "kr": "에너지 절단",
        "en": "Radiance Cleaver",
        "jp": "ラディアンスの切っ先",
        "zh": "源能机锋"
      }
    ],
    "mainEcho": {
      "kr": "거짓의 신왕",
      "en": "The False Sovereign",
      "jp": "偽りの神王",
      "zh": "伪作的神王"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "iuno",
    "name": {
      "kr": "유노",
      "en": "iuno",
      "jp": "ユーノ",
      "zh": "尤诺"
    },
    "element": "aero",
    "weaponType": "gauntlet",
    "version": 2.6,
    "harmonySets": [
      {
        "kr": "영광의 칼날로 만들어진 왕관",
        "en": "Crown of Valor",
        "jp": "グローリーフォージ・クラウン",
        "zh": "荣斗铸锋之冠"
      },
      {
        "kr": "스쳐가는 바람",
        "en": "Sierra Gale",
        "jp": "谷を突き抜ける長風",
        "zh": "啸谷长风"
      },
      {
        "kr": "끝없는 하늘",
        "en": "Gusts of Welkin",
        "jp": "バウンドレス・スカイ",
        "zh": "流云逝尽之空"
      },
      {
        "kr": "영광이 깃든 바람",
        "en": "Windward Pilgrimage",
        "jp": "グロリアス・ウィンド",
        "zh": "愿戴荣光之旅"
      },
      {
        "kr": "함의의 소리를 따라",
        "en": "Sound of True Name",
        "jp": "セマンティック・ウィッシュ",
        "zh": "聽喚語義之願"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "세상 만물의 진리",
        "en": "Moongazer's Sigil",
        "jp": "万物持存的注释",
        "zh": "万物持存的注释"
      },
      {
        "kr": "팔방의 천추",
        "en": "Verity's Handle",
        "jp": "万端の枢機",
        "zh": "诸方玄枢"
      },
      {
        "kr": "격동의 조력",
        "en": "Pulsation Bracer",
        "jp": "パルスの機腕",
        "zh": "脉冲协臂"
      }
    ],
    "mainEcho": {
      "kr": "바다의 여인",
      "en": "Lady of the Sea",
      "jp": "海の娘",
      "zh": "海之女"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "outro",
      "skill",
      "basic"
    ]
  },
  {
    "id": "phrolova",
    "name": {
      "kr": "플로로",
      "en": "phrolova",
      "jp": "フローヴァ",
      "zh": "弗洛洛"
    },
    "element": "havoc",
    "weaponType": "rectifier",
    "version": 2.5,
    "harmonySets": [
      {
        "kr": "뒤틀린 피안의 꿈",
        "en": "Dream of the Lost",
        "jp": "ロスト・ドリーム",
        "zh": "失序彼岸之梦"
      },
      {
        "kr": "빛을 삼키는 해",
        "en": "Sun-sinking Eclipse",
        "jp": "二度と輝かない沈日",
        "zh": "沉日劫明"
      },
      {
        "kr": "어둠의 장막",
        "en": "Midnight Veil",
        "jp": "ミッドナイト・ベール",
        "zh": "幽夜隐匿之帷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 100,
    "weapons": [
      {
        "kr": "잊혀진 피안의 슬픈 악장",
        "en": "Lethean Elegy",
        "jp": "幽冥の忘憂曲",
        "zh": "幽冥的忘忧章"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 헤카테",
      "en": "Nightmare: Hecate",
      "jp": "ナイトメア・ヘカテー",
      "zh": "梦魇·赫卡忒"
    },
    "skillOrder": [
      "liberation",
      "basic",
      "forte",
      "outro",
      "skill"
    ]
  },
  {
    "id": "cartethyia",
    "name": {
      "kr": "카르티시아",
      "en": "cartethyia",
      "jp": "カルテジア",
      "zh": "卡提希娅"
    },
    "element": "aero",
    "weaponType": "sword",
    "version": 2.4,
    "harmonySets": [
      {
        "kr": "영광이 깃든 바람",
        "en": "Windward Pilgrimage",
        "jp": "グロリアス・ウィンド",
        "zh": "愿戴荣光之旅"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "숙명에 맞서는 관",
        "en": "Defier's Thorn",
        "jp": "定めを覆す荊冠",
        "zh": "不屈命定之冠"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 플뢰르 드 리스",
      "en": "Reminiscence: Fleurdelys",
      "jp": "響き渡る共鳴・フルールドリス",
      "zh": "共鸣回响·芙露德莉斯"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "lupa",
    "name": {
      "kr": "루파",
      "en": "lupa",
      "jp": "ルパ",
      "zh": "露帕"
    },
    "element": "fusion",
    "weaponType": "broadblade",
    "version": 2.4,
    "harmonySets": [
      {
        "kr": "울부짖는 불꽃",
        "en": "Flaming Clawprint",
        "jp": "ハウリング・フレイム",
        "zh": "奔狼燎原之焰"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "불길",
        "en": "Wildfire Mark",
        "jp": "闘炎の爪痕",
        "zh": "焰痕"
      },
      {
        "kr": "에너지 절단",
        "en": "Radiance Cleaver",
        "jp": "ラディアンスの切っ先",
        "zh": "源能机锋"
      },
      {
        "kr": "푸른 물결의 빛",
        "en": "Lutrous Razor",
        "jp": "仙境の湖光",
        "zh": "浩境粼光"
      }
    ],
    "mainEcho": {
      "kr": "영광의 사자",
      "en": "Lioness of Glory",
      "jp": "誉れのライオネス",
      "zh": "荣耀狮像"
    },
    "skillOrder": [
      "liberation",
      "outro",
      "forte",
      "basic",
      "skill"
    ]
  },
  {
    "id": "chiaccona",
    "name": {
      "kr": "샤콘",
      "en": "chiaccona",
      "jp": "シャコンヌ",
      "zh": "夏空"
    },
    "element": "aero",
    "weaponType": "pistol",
    "version": 2.3,
    "harmonySets": [
      {
        "kr": "끝없는 하늘",
        "en": "Gusts of Welkin",
        "jp": "バウンドレス・スカイ",
        "zh": "流云逝尽之空"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "숲속의 아리아",
        "en": "Woodland Aria",
        "jp": "森のアリア",
        "zh": "林间的咏叹调"
      },
      {
        "kr": "작별의 로맨스",
        "en": "Romance in Farewell",
        "jp": "別れのメロス",
        "zh": "叙别的罗曼史"
      },
      {
        "kr": "화려한 악곡",
        "en": "Cadenza",
        "jp": "華麗カテンツァ",
        "zh": "华彩乐段"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 켈피",
      "en": "Nightmare: Kelpie",
      "jp": "ナイトメア・ケルピー",
      "zh": "梦魇·凯尔匹"
    },
    "skillOrder": [
      "liberation",
      "basic",
      "forte",
      "outro",
      "skill"
    ]
  },
  {
    "id": "zani",
    "name": {
      "kr": "젠니",
      "en": "zani",
      "jp": "ザンニー",
      "zh": "赞妮"
    },
    "element": "spectro",
    "weaponType": "gauntlet",
    "version": 2.3,
    "harmonySets": [
      {
        "kr": "영원의 광채",
        "en": "Eternal Radiance",
        "jp": "エターナル・ライト",
        "zh": "此间永驻之光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "회절 피해보너스",
        "en": "Spectro DMG Bonus",
        "jp": "回折ダメージアップ",
        "zh": "衍射傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 125,
    "weapons": [
      {
        "kr": "불빛의 심판",
        "en": "Blazing Justice",
        "jp": "焔光の裁き",
        "zh": "焰光裁定"
      },
      {
        "kr": "희비극",
        "en": "Tragicomedy",
        "jp": "トラジコメーディア",
        "zh": "悲喜剧"
      },
      {
        "kr": "팔방의 천추",
        "en": "Verity's Handle",
        "jp": "万端の枢機",
        "zh": "诸方玄枢"
      }
    ],
    "mainEcho": {
      "kr": "카피타네우스",
      "en": "Capitaneus",
      "jp": "カピタネウス",
      "zh": "荣光节使"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "cantarella",
    "name": {
      "kr": "칸타렐라",
      "en": "cantarella",
      "jp": "カンタレラ",
      "zh": "坎特蕾拉"
    },
    "element": "havoc",
    "weaponType": "rectifier",
    "version": 2.2,
    "harmonySets": [
      {
        "kr": "어둠의 장막",
        "en": "Midnight Veil",
        "jp": "ミッドナイト・ベール",
        "zh": "幽夜隐匿之帷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "바다의 속삭임",
        "en": "Whispers of Sirens",
        "jp": "深海の囁き",
        "zh": "海的呢喃"
      },
      {
        "kr": "잊혀진 피안의 슬픈 악장",
        "en": "Lethean Elegy",
        "jp": "幽冥の忘憂曲",
        "zh": "幽冥的忘忧章"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "로렐라이",
      "en": "Lorelei",
      "jp": "ローレライ",
      "zh": "罗蕾莱"
    },
    "skillOrder": [
      "forte",
      "skill",
      "liberation",
      "basic",
      "outro"
    ]
  },
  {
    "id": "rover_aero",
    "name": {
      "kr": "방랑자 (기류)",
      "en": "rover : Aero",
      "jp": "漂泊者",
      "zh": "漂泊者"
    },
    "element": "aero",
    "weaponType": "sword",
    "version": 2.2,
    "harmonySets": [
      {
        "kr": "끝없는 하늘",
        "en": "Gusts of Welkin",
        "jp": "バウンドレス・スカイ",
        "zh": "流云逝尽之空"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      },
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "혈맹의 약속",
        "en": "Bloodpact's Pledge",
        "jp": "血の盟約",
        "zh": "血誓盟约"
      }
    ],
    "mainEcho": {
      "kr": "공명의 메아리 · 플뢰르 드 리스",
      "en": "Reminiscence: Fleurdelys",
      "jp": "響き渡る共鳴・フルールドリス",
      "zh": "共鸣回响·芙露德莉斯"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "brant",
    "name": {
      "kr": "브랜트",
      "en": "brant",
      "jp": "ブラント",
      "zh": "布兰特"
    },
    "element": "fusion",
    "weaponType": "sword",
    "version": 2.1,
    "harmonySets": [
      {
        "kr": "파도에 맞선 용기",
        "en": "Tidebreaking Courage",
        "jp": "タイズターニング・ヴァラ",
        "zh": "无惧浪涛之勇"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 260,
    "weapons": [
      {
        "kr": "흔들리지 않는 용기",
        "en": "Unflickering Valor",
        "jp": "エンドレスボヤージュ",
        "zh": "不灭航路"
      },
      {
        "kr": "행진의 서곡",
        "en": "Overture",
        "jp": "行進オーバーチュア",
        "zh": "行进序曲"
      }
    ],
    "mainEcho": {
      "kr": "탄식의 고룡",
      "en": "Dragon of Dirge",
      "jp": "嘆きのドレイク",
      "zh": "叹息古龙"
    },
    "skillOrder": [
      "forte",
      "basic",
      "liberation",
      "outro",
      "skill"
    ]
  },
  {
    "id": "phoebe",
    "name": {
      "kr": "페비",
      "en": "phoebe",
      "jp": "フィービー",
      "zh": "菲比"
    },
    "element": "spectro",
    "weaponType": "rectifier",
    "version": 2.1,
    "harmonySets": [
      {
        "kr": "영원의 광채",
        "en": "Eternal Radiance",
        "jp": "エターナル・ライト",
        "zh": "此间永驻之光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "회절 피해보너스",
        "en": "Spectro DMG Bonus",
        "jp": "回折ダメージアップ",
        "zh": "衍射傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "광휘의 찬송가",
        "en": "Luminous Hymn",
        "jp": "光のハルモニア",
        "zh": "和光回唱"
      },
      {
        "kr": "잊혀진 피안의 슬픈 악장",
        "en": "Lethean Elegy",
        "jp": "幽冥の忘憂曲",
        "zh": "幽冥的忘忧章"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "카피타네우스",
      "en": "Capitaneus",
      "jp": "カピタネウス",
      "zh": "荣光节使"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "carlotta",
    "name": {
      "kr": "카를로타",
      "en": "carlotta",
      "jp": "カルロッタ",
      "zh": "珂莱塔"
    },
    "element": "glacio",
    "weaponType": "pistol",
    "version": 2,
    "harmonySets": [
      {
        "kr": "냉철한 결단",
        "en": "Frosty Resolve",
        "jp": "フロステッド・ハート",
        "zh": "凌冽决断之心"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "응결 피해보너스",
        "en": "Glacio DMG Bonus",
        "jp": "凝縮ダメージアップ",
        "zh": "冷凝伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 110,
    "weapons": [
      {
        "kr": "죽음과 춤",
        "en": "The Last Dance",
        "jp": "ラストダンス",
        "zh": "死与舞"
      },
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      },
      {
        "kr": "위상의 파동",
        "en": "Phasic Homogenizer",
        "jp": "フェーズのさざ波",
        "zh": "相位涟漪"
      }
    ],
    "mainEcho": {
      "kr": "이성(異性) 무장",
      "en": "Sentry Construct",
      "jp": "ゼノコロッサス",
      "zh": "异构武装"
    },
    "skillOrder": [
      "liberation",
      "skill",
      "forte",
      "outro",
      "basic"
    ]
  },
  {
    "id": "roccia",
    "name": {
      "kr": "로코코",
      "en": "roccia",
      "jp": "ロココ",
      "zh": "洛可可"
    },
    "element": "havoc",
    "weaponType": "gauntlet",
    "version": 2,
    "harmonySets": [
      {
        "kr": "어둠의 장막",
        "en": "Midnight Veil",
        "jp": "ミッドナイト・ベール",
        "zh": "幽夜隐匿之帷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "희비극",
        "en": "Tragicomedy",
        "jp": "トラジコメーディア",
        "zh": "悲喜剧"
      },
      {
        "kr": "격동의 조력",
        "en": "Pulsation Bracer",
        "jp": "パルスの機腕",
        "zh": "脉冲协臂"
      },
      {
        "kr": "황금 권갑",
        "en": "Stonard",
        "jp": "黄金の拳",
        "zh": "金掌"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 음험한 백로",
      "en": "Nightmare: Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "camellya",
    "name": {
      "kr": "카멜리아",
      "en": "camellya",
      "jp": "ツバキ",
      "zh": "椿"
    },
    "element": "havoc",
    "weaponType": "sword",
    "version": 1.4,
    "harmonySets": [
      {
        "kr": "빛을 삼키는 해",
        "en": "Sun-sinking Eclipse",
        "jp": "二度と輝かない沈日",
        "zh": "沉日劫明"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "날카로운 봄",
        "en": "Red Spring",
        "jp": "春裁ち",
        "zh": "裁春"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 크라운리스",
      "en": "Nightmare: Crownless",
      "jp": "ナイトメア・無冠者",
      "zh": "梦魇·无冠者"
    },
    "skillOrder": [
      "skill",
      "forte",
      "liberation",
      "outro",
      "basic"
    ]
  },
  {
    "id": "lumi",
    "name": {
      "kr": "루미",
      "en": "lumi",
      "jp": "灯灯",
      "zh": "灯灯"
    },
    "element": "electro",
    "weaponType": "broadblade",
    "version": 1.4,
    "harmonySets": [
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "기묘한 울림",
        "en": "Discord",
        "jp": "霊感ディスコード",
        "zh": "异响空灵"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 천둥의 비늘",
      "en": "Nightmare: Tempest Mephis",
      "jp": "ナイトメア・雷刹のウロコ",
      "zh": "梦魇·朔雷之鳞"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "shorekeeper",
    "name": {
      "kr": "파수인",
      "en": "shorekeeper",
      "jp": "ショアキーパー",
      "zh": "守岸人"
    },
    "element": "spectro",
    "weaponType": "rectifier",
    "version": 1.3,
    "harmonySets": [
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      }
    ],
    "energyRegenTarget": 260,
    "weapons": [
      {
        "kr": "뭇별의 교향곡",
        "en": "Stellar Symphony",
        "jp": "星々のコンチェルト",
        "zh": "星序协响"
      },
      {
        "kr": "판타지 변주",
        "en": "Variation",
        "jp": "奇妙バリエーション",
        "zh": "奇幻变奏"
      }
    ],
    "mainEcho": {
      "kr": "돌아갈 곳이 없는 오류",
      "en": "Fallacy of No Return",
      "jp": "フェイタルエラー",
      "zh": "无归的谬误"
    },
    "skillOrder": [
      "outro",
      "skill",
      "basic",
      "forte",
      "liberation"
    ]
  },
  {
    "id": "youhu",
    "name": {
      "kr": "유호",
      "en": "youhu",
      "jp": "釉瑚",
      "zh": "釉瑚"
    },
    "element": "glacio",
    "weaponType": "gauntlet",
    "version": 1.3,
    "harmonySets": [
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 200,
    "weapons": [
      {
        "kr": "바람의 악센트",
        "en": "Marcato",
        "jp": "狂乱マルカート",
        "zh": "呼啸重音"
      }
    ],
    "mainEcho": {
      "kr": "돌아갈 곳이 없는 오류",
      "en": "Fallacy of No Return",
      "jp": "フェイタルエラー",
      "zh": "无归的谬误"
    },
    "skillOrder": [
      "skill",
      "forte",
      "liberation",
      "basic",
      "outro"
    ]
  },
  {
    "id": "xiangliyao",
    "name": {
      "kr": "상리요",
      "en": "xiangliyao",
      "jp": "相里要",
      "zh": "相里要"
    },
    "element": "electro",
    "weaponType": "gauntlet",
    "version": 1.2,
    "harmonySets": [
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "팔방의 천추",
        "en": "Verity's Handle",
        "jp": "万端の枢機",
        "zh": "诸方玄枢"
      },
      {
        "kr": "격동의 조력",
        "en": "Pulsation Bracer",
        "jp": "パルスの機腕",
        "zh": "脉冲协臂"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 천둥의 비늘",
      "en": "Nightmare: Tempest Mephis",
      "jp": "ナイトメア・雷刹のウロコ",
      "zh": "梦魇·朔雷之鳞"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "outro",
      "skill",
      "basic"
    ]
  },
  {
    "id": "zhezhi",
    "name": {
      "kr": "절지",
      "en": "zhezhi",
      "jp": "折枝",
      "zh": "折枝"
    },
    "element": "glacio",
    "weaponType": "rectifier",
    "version": 1.2,
    "harmonySets": [
      {
        "kr": "하늘의 합주곡",
        "en": "Empyrean Anthem",
        "jp": "セレッシャル・アンサム",
        "zh": "高天共奏之曲"
      },
      {
        "kr": "야밤의 서리",
        "en": "Freezing Frost",
        "jp": "夜にこびり付く白霜",
        "zh": "凝夜白霜"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "응결 피해보너스",
        "en": "Glacio DMG Bonus",
        "jp": "凝縮ダメージアップ",
        "zh": "冷凝伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "옥수 비단",
        "en": "Rime-Draped Sprouts",
        "jp": "氷華の雅印",
        "zh": "琼枝冰绡"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 반디의 군세",
      "en": "Nightmare: Lampylumen Myriad",
      "jp": "ナイトメア・輝き蛍の軍勢",
      "zh": "梦魇·辉萤军势"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "changli",
    "name": {
      "kr": "장리",
      "en": "changli",
      "jp": "長離",
      "zh": "长离"
    },
    "element": "fusion",
    "weaponType": "sword",
    "version": 1.1,
    "harmonySets": [
      {
        "kr": "솟구치는 용암",
        "en": "Molten Rift",
        "jp": "山を轟かせる崩火",
        "zh": "熔山裂谷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "솟아오르는 화염",
        "en": "Blazing Brilliance",
        "jp": "赫く燃ゆる流光",
        "zh": "赫奕流明"
      },
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 지옥불 기사",
      "en": "Nightmare: Inferno Rider",
      "jp": "ナイトメア・燎原の炎騎",
      "zh": "梦魇·燎照之骑"
    },
    "skillOrder": [
      "skill",
      "forte",
      "liberation",
      "basic",
      "outro"
    ]
  },
  {
    "id": "jinhsi",
    "name": {
      "kr": "금희",
      "en": "jinhsi",
      "jp": "今汐",
      "zh": "今汐"
    },
    "element": "spectro",
    "weaponType": "broadblade",
    "version": 1.1,
    "harmonySets": [
      {
        "kr": "빛나는 별",
        "en": "Celestial Light",
        "jp": "闇を取り払う浮星",
        "zh": "浮星祛暗"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "회절 피해보너스",
        "en": "Spectro DMG Bonus",
        "jp": "回折ダメージアップ",
        "zh": "衍射傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 110,
    "weapons": [
      {
        "kr": "태평성대",
        "en": "Ages of Harvest",
        "jp": "歳華調和",
        "zh": "时和岁稔"
      },
      {
        "kr": "에너지 절단",
        "en": "Radiance Cleaver",
        "jp": "ラディアンスの切っ先",
        "zh": "源能机锋"
      },
      {
        "kr": "푸른 물결의 빛",
        "en": "Lutrous Razor",
        "jp": "仙境の湖光",
        "zh": "浩境粼光"
      }
    ],
    "mainEcho": {
      "kr": "용의 별자리",
      "en": "Jué",
      "jp": "角",
      "zh": "角"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "aalto",
    "name": {
      "kr": "알토",
      "en": "aalto",
      "jp": "aalto",
      "zh": "aalto"
    },
    "element": "aero",
    "weaponType": "pistol",
    "version": 1,
    "harmonySets": [
      {
        "kr": "스쳐가는 바람",
        "en": "Sierra Gale",
        "jp": "谷を突き抜ける長風",
        "zh": "啸谷长风"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "음험한 백로",
      "en": "Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "basic",
      "forte",
      "liberation",
      "skill",
      "outro"
    ]
  },
  {
    "id": "baizhi",
    "name": {
      "kr": "설지",
      "en": "baizhi",
      "jp": "baizhi",
      "zh": "baizhi"
    },
    "element": "glacio",
    "weaponType": "rectifier",
    "version": 1,
    "harmonySets": [
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      }
    ],
    "energyRegenTarget": 200,
    "weapons": [
      {
        "kr": "판타지 변주",
        "en": "Variation",
        "jp": "奇妙バリエーション",
        "zh": "奇幻变奏"
      }
    ],
    "mainEcho": {
      "kr": "돌아갈 곳이 없는 오류",
      "en": "Fallacy of No Return",
      "jp": "フェイタルエラー",
      "zh": "无归的谬误"
    },
    "skillOrder": [
      "liberation",
      "skill",
      "forte",
      "outro",
      "basic"
    ]
  },
  {
    "id": "calcharo",
    "name": {
      "kr": "카카루",
      "en": "calcharo",
      "jp": "カカロ",
      "zh": "卡卡罗"
    },
    "element": "electro",
    "weaponType": "broadblade",
    "version": 1,
    "harmonySets": [
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "에너지 절단",
        "en": "Radiance Cleaver",
        "jp": "ラディアンスの切っ先",
        "zh": "源能机锋"
      },
      {
        "kr": "푸른 물결의 빛",
        "en": "Lutrous Razor",
        "jp": "仙境の湖光",
        "zh": "浩境粼光"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 천둥의 비늘",
      "en": "Nightmare: Tempest Mephis",
      "jp": "ナイトメア・雷刹のウロコ",
      "zh": "梦魇·朔雷之鳞"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "chixia",
    "name": {
      "kr": "치샤",
      "en": "chixia",
      "jp": "chixia",
      "zh": "chixia"
    },
    "element": "fusion",
    "weaponType": "pistol",
    "version": 1,
    "harmonySets": [
      {
        "kr": "솟구치는 용암",
        "en": "Molten Rift",
        "jp": "山を轟かせる崩火",
        "zh": "熔山裂谷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 지옥불 기사",
      "en": "Nightmare: Inferno Rider",
      "jp": "ナイトメア・燎原の炎騎",
      "zh": "梦魇·燎照之骑"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "danjin",
    "name": {
      "kr": "단근",
      "en": "danjin",
      "jp": "danjin",
      "zh": "danjin"
    },
    "element": "havoc",
    "weaponType": "sword",
    "version": 1,
    "harmonySets": [
      {
        "kr": "빛을 삼키는 해",
        "en": "Sun-sinking Eclipse",
        "jp": "二度と輝かない沈日",
        "zh": "沉日劫明"
      },
      {
        "kr": "어둠의 장막",
        "en": "Midnight Veil",
        "jp": "ミッドナイト・ベール",
        "zh": "幽夜隐匿之帷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 크라운리스",
      "en": "Nightmare: Crownless",
      "jp": "ナイトメア・無冠者",
      "zh": "梦魇·无冠者"
    },
    "skillOrder": [
      "forte",
      "skill",
      "liberation",
      "basic",
      "outro"
    ]
  },
  {
    "id": "encore",
    "name": {
      "kr": "앙코",
      "en": "encore",
      "jp": "アンコ",
      "zh": "安可"
    },
    "element": "fusion",
    "weaponType": "rectifier",
    "version": 1,
    "harmonySets": [
      {
        "kr": "솟구치는 용암",
        "en": "Molten Rift",
        "jp": "山を轟かせる崩火",
        "zh": "熔山裂谷"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "잊혀진 피안의 슬픈 악장",
        "en": "Lethean Elegy",
        "jp": "幽冥の忘憂曲",
        "zh": "幽冥的忘忧章"
      },
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      },
      {
        "kr": "청음",
        "en": "Augment",
        "jp": "清らかな音",
        "zh": "清音"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 지옥불 기사",
      "en": "Nightmare: Inferno Rider",
      "jp": "ナイトメア・燎原の炎騎",
      "zh": "梦魇·燎照之骑"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "jianxin",
    "name": {
      "kr": "감심",
      "en": "jianxin",
      "jp": "鑑心",
      "zh": "鉴心"
    },
    "element": "aero",
    "weaponType": "gauntlet",
    "version": 1,
    "harmonySets": [
      {
        "kr": "스쳐가는 바람",
        "en": "Sierra Gale",
        "jp": "谷を突き抜ける長風",
        "zh": "啸谷长风"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "바람의 악센트",
        "en": "Marcato",
        "jp": "狂乱マルカート",
        "zh": "呼啸重音"
      }
    ],
    "mainEcho": {
      "kr": "음험한 백로",
      "en": "Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "jiyan",
    "name": {
      "kr": "기염",
      "en": "jiyan",
      "jp": "忌炎",
      "zh": "忌炎"
    },
    "element": "aero",
    "weaponType": "broadblade",
    "version": 1,
    "harmonySets": [
      {
        "kr": "스쳐가는 바람",
        "en": "Sierra Gale",
        "jp": "谷を突き抜ける長風",
        "zh": "啸谷长风"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "청룡의 천장",
        "en": "Verdant Summit",
        "jp": "蒼鱗連峰",
        "zh": "苍鳞千嶂"
      },
      {
        "kr": "푸른 물결의 빛",
        "en": "Lutrous Razor",
        "jp": "仙境の湖光",
        "zh": "浩境粼光"
      },
      {
        "kr": "가을의 무늬",
        "en": "Autumntrace",
        "jp": "秋の名残",
        "zh": "纹秋"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 폭주의 고릴라",
      "en": "Nightmare: Feilian Beringal",
      "jp": "ナイトメア・飛廉の大猿",
      "zh": "梦魇·飞廉之猩"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "lingyang",
    "name": {
      "kr": "능양",
      "en": "lingyang",
      "jp": "凌陽",
      "zh": "凌阳"
    },
    "element": "glacio",
    "weaponType": "gauntlet",
    "version": 1,
    "harmonySets": [
      {
        "kr": "야밤의 서리",
        "en": "Freezing Frost",
        "jp": "夜にこびり付く白霜",
        "zh": "凝夜白霜"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "응결 피해보너스",
        "en": "Glacio DMG Bonus",
        "jp": "凝縮ダメージアップ",
        "zh": "冷凝伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "물결의 파동",
        "en": "Abyss Surges",
        "jp": "怒涛の湖音",
        "zh": "擎渊怒涛"
      }
    ],
    "mainEcho": {
      "kr": "반디의 군세",
      "en": "Lampylumen Myriad",
      "jp": "輝き蛍の軍勢",
      "zh": "辉萤军势"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "outro",
      "skill",
      "basic"
    ]
  },
  {
    "id": "mortefi",
    "name": {
      "kr": "모르테피",
      "en": "mortefi",
      "jp": "mortefi",
      "zh": "mortefi"
    },
    "element": "fusion",
    "weaponType": "pistol",
    "version": 1,
    "harmonySets": [
      {
        "kr": "솟구치는 용암",
        "en": "Molten Rift",
        "jp": "山を轟かせる崩火",
        "zh": "熔山裂谷"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "융용 피해보너스",
        "en": "Fusion DMG Bonus",
        "jp": "焦熱ダメージアップ",
        "zh": "热熔伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "부동의 안개",
        "en": "Static Mist",
        "jp": "不変の湖煙",
        "zh": "停驻之烟"
      }
    ],
    "mainEcho": {
      "kr": "음험한 백로",
      "en": "Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "rover_havoc",
    "name": {
      "kr": "방랑자 (인멸)",
      "en": "rover : Havoc",
      "jp": "漂泊者",
      "zh": "漂泊者"
    },
    "element": "havoc",
    "weaponType": "sword",
    "version": 1,
    "harmonySets": [
      {
        "kr": "빛을 삼키는 해",
        "en": "Sun-sinking Eclipse",
        "jp": "二度と輝かない沈日",
        "zh": "沉日劫明"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "무망자",
      "en": "Dreamless",
      "jp": "無妄者",
      "zh": "无妄者"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "rover_spectro",
    "name": {
      "kr": "방랑자 (회절)",
      "en": "rover : Spectro",
      "jp": "漂泊者",
      "zh": "漂泊者"
    },
    "element": "spectro",
    "weaponType": "sword",
    "version": 1,
    "harmonySets": [
      {
        "kr": "영원의 광채",
        "en": "Eternal Radiance",
        "jp": "エターナル・ライト",
        "zh": "此间永驻之光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "회절 피해보너스",
        "en": "Spectro DMG Bonus",
        "jp": "回折ダメージアップ",
        "zh": "衍射傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 애곡하는 아익스",
      "en": "Nightmare: Mourning Aix",
      "jp": "ナイトメア・哀切の凶鳥",
      "zh": "梦魇·哀声鸷"
    },
    "skillOrder": [
      "liberation",
      "forte",
      "basic",
      "skill",
      "outro"
    ]
  },
  {
    "id": "sanhua",
    "name": {
      "kr": "산화",
      "en": "sanhua",
      "jp": "sanhua",
      "zh": "sanhua"
    },
    "element": "glacio",
    "weaponType": "sword",
    "version": 1,
    "harmonySets": [
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "응결 피해보너스",
        "en": "Glacio DMG Bonus",
        "jp": "凝縮ダメージアップ",
        "zh": "冷凝伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 100,
    "weapons": [
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "음험한 백로",
      "en": "Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "outro",
      "basic"
    ]
  },
  {
    "id": "taoqi",
    "name": {
      "kr": "도기",
      "en": "taoqi",
      "jp": "taoqi",
      "zh": "taoqi"
    },
    "element": "havoc",
    "weaponType": "broadblade",
    "version": 1,
    "harmonySets": [
      {
        "kr": "빛을 삼키는 해",
        "en": "Sun-sinking Eclipse",
        "jp": "二度と輝かない沈日",
        "zh": "沉日劫明"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "인멸 피해보너스",
        "en": "Havoc DMG Bonus",
        "jp": "消滅ダメージアップ",
        "zh": "湮滅傷害加成"
      },
      {
        "kr": "방어력%",
        "en": "Def%",
        "jp": "防御力%",
        "zh": "防御%"
      }
    ],
    "energyRegenTarget": 130,
    "weapons": [
      {
        "kr": "장야의 불빛",
        "en": "Dauntless Evernight",
        "jp": "長夜の灯火",
        "zh": "永夜长明"
      }
    ],
    "mainEcho": {
      "kr": "음험한 백로",
      "en": "Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "forte",
      "skill",
      "liberation",
      "basic",
      "outro"
    ]
  },
  {
    "id": "verina",
    "name": {
      "kr": "벨리나",
      "en": "verina",
      "jp": "ヴェリーナ",
      "zh": "维里奈"
    },
    "element": "spectro",
    "weaponType": "rectifier",
    "version": 1,
    "harmonySets": [
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      }
    ],
    "energyRegenTarget": 200,
    "weapons": [
      {
        "kr": "판타지 변주",
        "en": "Variation",
        "jp": "奇妙バリエーション",
        "zh": "奇幻变奏"
      }
    ],
    "mainEcho": {
      "kr": "돌아갈 곳이 없는 오류",
      "en": "Fallacy of No Return",
      "jp": "フェイタルエラー",
      "zh": "无归的谬误"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "yangyang",
    "name": {
      "kr": "양양",
      "en": "yangyang",
      "jp": "yangyang",
      "zh": "yangyang"
    },
    "element": "aero",
    "weaponType": "sword",
    "version": 1,
    "harmonySets": [
      {
        "kr": "스쳐가는 바람",
        "en": "Sierra Gale",
        "jp": "谷を突き抜ける長風",
        "zh": "啸谷长风"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "기류 피해보너스",
        "en": "Aero DMG Bonus",
        "jp": "気動ダメージアップ",
        "zh": "氣動傷害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 150,
    "weapons": [
      {
        "kr": "천년의 회류",
        "en": "Emerald of Genesis",
        "jp": "千古の湖水",
        "zh": "千古洑流"
      }
    ],
    "mainEcho": {
      "kr": "음험한 백로",
      "en": "Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "liberation",
      "skill",
      "forte",
      "basic",
      "outro"
    ]
  },
  {
    "id": "yinlin",
    "name": {
      "kr": "음림",
      "en": "yinlin",
      "jp": "吟霖",
      "zh": "吟霖"
    },
    "element": "electro",
    "weaponType": "rectifier",
    "version": 1,
    "harmonySets": [
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      },
      {
        "kr": "하늘의 합주곡",
        "en": "Empyrean Anthem",
        "jp": "セレッシャル・アンサム",
        "zh": "高天共奏之曲"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "전도 피해보너스",
        "en": "Electro DMG Bonus",
        "jp": "電導ダメージアップ",
        "zh": "导电伤害加成"
      },
      {
        "kr": "공격력%",
        "en": "Atk%",
        "jp": "攻撃力%",
        "zh": "攻击%"
      }
    ],
    "energyRegenTarget": 120,
    "weapons": [
      {
        "kr": "꼭두각시의 손",
        "en": "Stringmaster",
        "jp": "糸繰りの奇術",
        "zh": "掣傀之手"
      },
      {
        "kr": "파도의 기록",
        "en": "Cosmic Ripples",
        "jp": "栄枯の湖岸",
        "zh": "漪澜浮录"
      },
      {
        "kr": "청음",
        "en": "Augment",
        "jp": "清らかな音",
        "zh": "清音"
      }
    ],
    "mainEcho": {
      "kr": "악몽 · 천둥의 비늘",
      "en": "Nightmare: Tempest Mephis",
      "jp": "ナイトメア・雷刹のウロコ",
      "zh": "梦魇·朔雷之鳞"
    },
    "skillOrder": [
      "forte",
      "liberation",
      "skill",
      "basic",
      "outro"
    ]
  },
  {
    "id": "yuanwu",
    "name": {
      "kr": "연무",
      "en": "yuanwu",
      "jp": "yuanwu",
      "zh": "yuanwu"
    },
    "element": "electro",
    "weaponType": "gauntlet",
    "version": 1,
    "harmonySets": [
      {
        "kr": "찬란한 광휘",
        "en": "Rejuvenating Glow",
        "jp": "喧騒に隠す回光",
        "zh": "隐世回光"
      },
      {
        "kr": "떠오르는 구름",
        "en": "Moonlit Clouds",
        "jp": "月を窺う軽雲",
        "zh": "轻云出月"
      },
      {
        "kr": "울려퍼지는 뇌음",
        "en": "Void Thunder",
        "jp": "空を切り裂く冥雷",
        "zh": "彻空冥雷"
      },
      {
        "kr": "하늘의 합주곡",
        "en": "Empyrean Anthem",
        "jp": "セレッシャル・アンサム",
        "zh": "高天共奏之曲"
      }
    ],
    "cost4MainStats": [
      {
        "kr": "크리티컬",
        "en": "Critical Rate",
        "jp": "クリティカル",
        "zh": "暴击"
      },
      {
        "kr": "크리티컬 피해",
        "en": "Critical Damage",
        "jp": "クリティカルダメージ",
        "zh": "暴击伤害"
      }
    ],
    "cost3MainStats": [
      {
        "kr": "공명 효율",
        "en": "Resonance Bonus",
        "jp": "共鳴効率",
        "zh": "共鳴効率"
      },
      {
        "kr": "방어력%",
        "en": "Def%",
        "jp": "防御力%",
        "zh": "防御%"
      }
    ],
    "energyRegenTarget": 150,
    "weapons": [
      {
        "kr": "전우의 의리",
        "en": "Amity Accord",
        "jp": "金鉄の志",
        "zh": "袍泽之固"
      }
    ],
    "mainEcho": {
      "kr": "음험한 백로",
      "en": "Impermanence Heron",
      "jp": "ナイトメア・無情のサギ",
      "zh": "无常凶鹭"
    },
    "skillOrder": [
      "liberation",
      "skill",
      "forte",
      "outro",
      "basic"
    ]
  }
];

export const POSTS: PostInfo[] = [
  {
    "id": 18,
    "type": "notice",
    "date": "2026-10-31 00:00:00",
    "title": {
      "kr": "Ver 1.4.5 || 추천 장비 기본값 및 크리티컬 환산 상한 적용",
      "en": "Ver 1.4.5 || Recommended Loadout Defaults and Crit Rate Conversion Cap",
      "jp": "Ver 1.4.5 || 推奨装備の初期設定と会心率の換算上限",
      "zh": "Ver 1.4.5 || 推荐装备默认配置与暴击率换算上限"
    },
    "summary": {
      "kr": "추천 무기와 세트 조건을 SCORE에 반영하고 크리티컬 환산 합계 상한을 적용했습니다",
      "en": "Added recommended weapon defaults, conditional set assumptions for SCORE, and a converted Crit Rate cap",
      "jp": "推奨武器の初期設定、SCORE用セット効果の仮定、会心率の換算上限を適用しました",
      "zh": "应用推荐武器默认配置、SCORE套装条件效果及暴击率换算上限"
    },
    "sections": {
      "kr": [
        {
          "title": "추천 무기 기본 장착",
          "lines": [
            "· 모든 캐릭터의 기본 무기를 추천 무기 1순위로 설정했습니다. 저장된 무기가 없거나 장착할 수 없는 무기인 경우에도 같은 기본값을 적용합니다.",
            "· 기존에 선택한 정상적인 무기와 돌파·재련 설정은 유지합니다. 저장 데이터가 없는 캐릭터도 기본 무기로 점수를 재계산합니다."
          ]
        },
        {
          "title": "추천 세트 조건부 효과 반영",
          "lines": [
            "· SCORE 계산에는 실제 장착 세트와 관계없이 추천 1순위 세트의 조건부 효과가 발동한 것으로 가정합니다. 효과 정보는 encore.moe를 참고했습니다.",
            "· 특정 공격에만 적용되는 크리티컬도 SCORE에서는 순수 크리티컬 스탯으로 반영합니다. 실제 스탯에 이미 포함된 효과는 중복 가산하지 않습니다.",
            "· SCORE 도움말에서 세트 이름, 조건부 수치와 출처를 확인할 수 있습니다. 카드의 실제 스탯 표시와 이잘키 비교 기준은 그대로 유지합니다."
          ]
        },
        {
          "title": "크리티컬 환산 합계 상한",
          "lines": [
            "· 유효 크리티컬 부옵 수치를 먼저 환산하되, 장착한 5부위의 점수용 환산 합계는 최대 52.5%로 제한합니다.",
            "· 환산 계수가 1.75이면 부옵 합계 25%는 43.75%, 30% 이상은 최대 52.5%까지만 채점합니다. 크리티컬 100% 초과분은 무효로 처리하고 쌍크리 보너스는 유지합니다.",
            "· 이번 공지를 처음 적용할 때 모든 캐릭터의 저장된 점수를 한 번 재계산합니다."
          ]
        }
      ],
      "en": [
        {
          "title": "Default Recommended Weapons",
          "lines": [
            "· Every character now defaults to their first recommended weapon, including when a saved weapon is missing or incompatible.",
            "· Valid existing weapons, Resonance Chains, and refinement settings are preserved. Characters without saved data also use the default weapon when recalculating scores."
          ]
        },
        {
          "title": "Conditional Set Effects for SCORE",
          "lines": [
            "· SCORE always assumes the first recommended set's conditional effects are active, regardless of equipped sets. Set information is based on encore.moe.",
            "· Attack-specific Crit Rate is treated as plain Crit Rate for scoring. Effects already included in actual stats are not added twice.",
            "· SCORE help shows the set name, conditional values, and source. Displayed actual stats and Yeejalky comparison rules are unchanged."
          ]
        },
        {
          "title": "Converted Crit Rate Cap",
          "lines": [
            "· Useful Crit Rate substats are converted before scoring, with the equipped five-piece converted total capped at 52.5%.",
            "· With a factor of 1.75, a 25% substat total scores as 43.75%; totals of 30% or more score at most 52.5%. Crit Rate above 100% is ineffective, and paired-crit bonuses are retained.",
            "· All saved character scores are recalculated once when this notice is first applied."
          ]
        }
      ],
      "jp": [
        {
          "title": "推奨武器を初期装備に設定",
          "lines": [
            "· 全キャラクターの初期武器を推奨1位の武器に設定しました。保存済み武器がない場合や装備できない場合にも適用します。",
            "· 既存の有効な武器、共鳴チェーン、ランク設定は維持します。保存データのないキャラクターも初期武器でスコアを再計算します。"
          ]
        },
        {
          "title": "SCORE用の条件付きセット効果",
          "lines": [
            "· SCOREでは実際の装備セットに関係なく、推奨1位セットの条件付き効果が発動したと仮定します。セット情報はencore.moeを参照しました。",
            "· 特定の攻撃だけに適用される会心率も、採点時には通常の会心率として扱います。実際のステータスに含まれる効果は重複加算しません。",
            "· SCOREのヘルプでセット名、条件付き数値、出典を確認できます。実際のステータス表示と育成目標の比較基準は維持します。"
          ]
        },
        {
          "title": "会心率の換算合計上限",
          "lines": [
            "· 有効な会心率サブステータスを先に換算し、装備5部位の採点用換算合計を最大52.5%に制限します。",
            "· 換算係数1.75の場合、合計25%は43.75%、30%以上は最大52.5%として採点します。会心率100%超過分は無効となり、会心ペア加点は維持します。",
            "· このお知らせを初めて適用する際、全キャラクターの保存済みスコアを一度再計算します。"
          ]
        }
      ],
      "zh": [
        {
          "title": "默认装备首选推荐武器",
          "lines": [
            "· 所有角色默认装备首选推荐武器。已保存武器缺失或不兼容时，也会应用此默认配置。",
            "· 保留已有的有效武器、共鸣链与谐振设置。没有保存数据的角色也会使用默认武器重新计算评分。"
          ]
        },
        {
          "title": "SCORE套装条件效果",
          "lines": [
            "· 无论实际装备何种套装，SCORE均假定首选推荐套装的条件效果已触发。套装信息参考encore.moe。",
            "· 仅适用于特定攻击的暴击率，在评分时也按普通暴击率属性计入。实际属性中已包含的效果不会重复加算。",
            "· SCORE帮助中可查看套装名称、条件数值与来源。实际属性显示与培养目标比较规则保持不变。"
          ]
        },
        {
          "title": "暴击率换算总和上限",
          "lines": [
            "· 先换算有效暴击率副词条数值，再将已装备5部位的评分用换算总和限制为最高52.5%。",
            "· 换算系数为1.75时，副词条合计25%按43.75%评分，30%及以上最多按52.5%评分。暴击率超过100%的部分无效，双暴加分保留。",
            "· 首次应用本公告时，将重新计算所有角色已保存的评分一次。"
          ]
        }
      ]
    }
  },
  {
    "id": 17,
    "type": "notice",
    "date": "2026-10-31 00:00:00",
    "title": {
      "kr": "Ver 1.4.4 || 크리티컬 관련 점수 오류 수정",
      "en": "Ver 1.4.4 || Critical Rate Scoring Clarification",
      "jp": "Ver 1.4.4 || クリティカル率の採点説明を修正",
      "zh": "Ver 1.4.4 || 暴击率评分说明修正"
    },
    "summary": {
      "kr": "크리티컬 부옵 수치를 먼저 환산한 뒤 점수를 계산하는 과정을 명확히 했습니다",
      "en": "Clarified how useful Crit Rate substats are converted before scoring",
      "jp": "有効なクリティカル率サブステータスを換算してから採点する流れを明確にしました",
      "zh": "明确先换算有效暴击率副词条数值、再计算评分的流程"
    },
    "sections": {
      "kr": [
        {
          "title": "크리티컬 점수 환산 안내 수정",
          "lines": [
            "· 크리티컬 보정이 완성된 점수 전체에 적용되는 것으로 오해할 수 있던 설명을 수정했습니다. 유효한 부옵 크리티컬 수치를 먼저 환산하고, 그 값에 크리티컬 배점과 전체 보정을 적용합니다.",
            "· 예를 들어 크리티컬 100%까지 필요한 부옵이 30%라면 환산 계수는 52.5 ÷ 30 = 1.75입니다. 부옵 크리티컬 6%는 점수 계산에서 10.5%로 환산됩니다.",
            "· 이번 환산 순서 정리는 기존 선형 계산식과 같은 점수를 산출합니다."
          ]
        },
        {
          "title": "환산 과정 확인",
          "lines": [
            "· SCORE 도움말에서 유효 부옵 수치, 환산 계수와 점수용 환산값을 확인할 수 있습니다.",
            "· 100%를 넘기는 부옵 크리티컬은 제외하며, 실제 스탯과 CV는 원래 수치로 표시합니다. 쌍크리 보너스는 유지됩니다."
          ]
        },
        {
          "title": "저장된 점수 갱신",
          "lines": [
            "· 이번 공지 버전을 처음 적용할 때 모든 캐릭터의 저장된 점수를 한 번 재계산합니다."
          ]
        }
      ],
      "en": [
        {
          "title": "Critical Rate Scoring Explanation",
          "lines": [
            "· Corrected wording that could suggest the conversion factor multiplies an entire completed score. Useful Crit Rate substats are converted first, then scored using the Crit Rate weight and whole-score multiplier.",
            "· If 30% substat Crit Rate is needed to reach 100%, the conversion factor is 52.5 ÷ 30 = 1.75. A 6% Crit Rate substat is therefore scored as 10.5%.",
            "· This ordering clarification produces the same scores as the existing linear formula."
          ]
        },
        {
          "title": "View the Conversion",
          "lines": [
            "· SCORE help now shows useful substats, the value conversion factor, and the converted value used for scoring.",
            "· Substat Crit Rate exceeding 100% is excluded. Actual stats and CV display the original values, and paired-crit bonuses are retained."
          ]
        },
        {
          "title": "Saved Score Refresh",
          "lines": [
            "· All saved character scores are recalculated once when this notice version is first applied."
          ]
        }
      ],
      "jp": [
        {
          "title": "クリティカル率の採点説明を修正",
          "lines": [
            "· 換算係数が完成済みスコア全体に掛かると誤解される可能性のある説明を修正しました。有効なサブステータスの数値を先に換算し、その値にクリティカル率の配点と全体補正を適用します。",
            "· 100%までに必要なサブステータスが30%なら、換算係数は52.5 ÷ 30 = 1.75です。6%のクリティカル率は採点時に10.5%として扱います。",
            "· 今回の換算順序の整理によるスコアは、従来の線形計算式と同じです。"
          ]
        },
        {
          "title": "換算過程を確認",
          "lines": [
            "· SCOREのヘルプで有効サブステータス、換算係数、採点用の換算値を確認できます。",
            "· 100%を超える分のクリティカル率サブステータスは除外します。実際のステータスとCVは元の数値で表示し、クリティカル率とダメージのペア加点も維持します。"
          ]
        },
        {
          "title": "保存済みスコアの更新",
          "lines": [
            "· このお知らせのバージョンを初めて適用する際、全キャラクターの保存済みスコアを一度再計算します。"
          ]
        }
      ],
      "zh": [
        {
          "title": "暴击率评分说明修正",
          "lines": [
            "· 修正了可能让人误以为换算系数直接乘以已完成总评分的说明。先换算有效暴击率副词条数值，再对换算值应用暴击率权重与整体系数。",
            "· 如果达到100%暴击率所需的副词条为30%，换算系数为52.5 ÷ 30 = 1.75。因此，6%暴击率副词条在评分时按10.5%计算。",
            "· 本次换算顺序整理与原有线性公式得出的评分相同。"
          ]
        },
        {
          "title": "查看换算过程",
          "lines": [
            "· SCORE帮助中可查看有效副词条、数值换算系数与评分用换算值。",
            "· 暴击率超过100%的副词条部分不计分。实际属性与CV仍显示原始数值，并保留双暴加分。"
          ]
        },
        {
          "title": "已保存评分更新",
          "lines": [
            "· 首次应用本公告版本时，将重新计算所有角色已保存的评分一次。"
          ]
        }
      ]
    }
  },
  {
    "id": 16,
    "type": "notice",
    "date": "2026-10-30 00:00:00",
    "title": {
      "kr": "Ver 1.4.3 || 캐릭터 SCORE 배점 조정",
      "en": "Ver 1.4.3 || Character SCORE Weight Updates",
      "jp": "Ver 1.4.3 || キャラクターSCORE配点の調整",
      "zh": "Ver 1.4.3 || 角色SCORE权重调整"
    },
    "summary": {
      "kr": "캐릭터의 피해 판정과 회전별 피해 비중을 반영해 SCORE 배점을 조정했습니다",
      "en": "Updated SCORE weights to reflect character damage classifications and rotation damage shares",
      "jp": "ダメージ判定とローテーションごとのダメージ比率に合わせてSCORE配点を調整しました",
      "zh": "根据角色伤害判定与循环中的伤害占比调整SCORE权重"
    },
    "sections": {
      "kr": [
        {
          "title": "피해 보너스 배점 조정",
          "lines": [
            "· 데니아: 공명 스킬 피해 0, 공명 해방 피해 1.5.",
            "· 절지: 일반 공격 피해 1.4, 공명 스킬 피해 0.1, 공명 해방 피해 0.",
            "· 산화: 일반 공격 피해 0, 강공격 피해 0.4, 공명 스킬 피해 0.6, 공명 해방 피해 0.5.",
            "· 인멸 방랑자: 일반 공격 피해 0.55, 강공격 피해 0.05, 공명 스킬 피해 0.4, 공명 해방 피해 0.5.",
            "· 능양: 일반 공격 피해 0.75, 강공격 피해 0.05, 공명 스킬 피해 0.6, 공명 해방 피해 0.1."
          ]
        },
        {
          "title": "수수 조건부 배점 정리",
          "lines": [
            "· 수수의 6돌 전용 배점을 제거했습니다. 돌파 단계와 관계없이 기본 배점을 사용합니다."
          ]
        },
        {
          "title": "저장된 점수 자동 갱신",
          "lines": [
            "· 이번 공지 버전을 처음 적용할 때 모든 캐릭터의 저장된 점수를 한 번 재계산합니다.",
            "· 배점 변경으로 같은 장비에서도 SCORE와 에코 랭크가 달라질 수 있습니다."
          ]
        }
      ],
      "en": [
        {
          "title": "Damage Bonus Weight Updates",
          "lines": [
            "· Denia: Resonance Skill DMG 0; Resonance Liberation DMG 1.5.",
            "· Zhezhi: Basic Attack DMG 1.4; Resonance Skill DMG 0.1; Resonance Liberation DMG 0.",
            "· Sanhua: Basic Attack DMG 0; Heavy Attack DMG 0.4; Resonance Skill DMG 0.6; Resonance Liberation DMG 0.5.",
            "· Rover (Havoc): Basic Attack DMG 0.55; Heavy Attack DMG 0.05; Resonance Skill DMG 0.4; Resonance Liberation DMG 0.5.",
            "· Lingyang: Basic Attack DMG 0.75; Heavy Attack DMG 0.05; Resonance Skill DMG 0.6; Resonance Liberation DMG 0.1."
          ]
        },
        {
          "title": "Suisui Conditional Weights",
          "lines": [
            "· Removed Suisui's S6-specific weights. All Resonance Chain levels now use the base weights."
          ]
        },
        {
          "title": "Automatic Saved Score Refresh",
          "lines": [
            "· All saved character scores are recalculated once when this notice version is first applied.",
            "· SCORE values and Echo ranks may change with the same equipment because of the updated weights."
          ]
        }
      ],
      "jp": [
        {
          "title": "ダメージボーナス配点の調整",
          "lines": [
            "· Denia：共鳴スキルダメージ0、共鳴解放ダメージ1.5。",
            "· 折枝：通常攻撃ダメージ1.4、共鳴スキルダメージ0.1、共鳴解放ダメージ0。",
            "· 散華：通常攻撃ダメージ0、重撃ダメージ0.4、共鳴スキルダメージ0.6、共鳴解放ダメージ0.5。",
            "· 漂泊者（消滅）：通常攻撃ダメージ0.55、重撃ダメージ0.05、共鳴スキルダメージ0.4、共鳴解放ダメージ0.5。",
            "· 凌陽：通常攻撃ダメージ0.75、重撃ダメージ0.05、共鳴スキルダメージ0.6、共鳴解放ダメージ0.1。"
          ]
        },
        {
          "title": "Suisuiの条件付き配点",
          "lines": [
            "· Suisuiの6凸専用配点を削除しました。共鳴チェーンの段階にかかわらず基本配点を使用します。"
          ]
        },
        {
          "title": "保存済みスコアの自動更新",
          "lines": [
            "· このお知らせのバージョンを初めて適用する際、全キャラクターの保存済みスコアを一度再計算します。",
            "· 配点変更により、同じ装備でもSCOREや音骸ランクが変わる場合があります。"
          ]
        }
      ],
      "zh": [
        {
          "title": "伤害加成权重调整",
          "lines": [
            "· Denia：共鸣技能伤害0，共鸣解放伤害1.5。",
            "· 折枝：普攻伤害1.4，共鸣技能伤害0.1，共鸣解放伤害0。",
            "· 散华：普攻伤害0，重击伤害0.4，共鸣技能伤害0.6，共鸣解放伤害0.5。",
            "· 漂泊者（湮灭）：普攻伤害0.55，重击伤害0.05，共鸣技能伤害0.4，共鸣解放伤害0.5。",
            "· 凌阳：普攻伤害0.75，重击伤害0.05，共鸣技能伤害0.6，共鸣解放伤害0.1。"
          ]
        },
        {
          "title": "Suisui条件权重整理",
          "lines": [
            "· 移除Suisui的六链专用权重。所有共鸣链阶段均使用基础权重。"
          ]
        },
        {
          "title": "已保存评分自动更新",
          "lines": [
            "· 首次应用本公告版本时，将重新计算所有角色已保存的评分一次。",
            "· 权重调整后，即使装备相同，SCORE与声骸评级也可能发生变化。"
          ]
        }
      ]
    }
  },
  {
    "id": 15,
    "type": "notice",
    "date": "2026-10-06 00:00:00",
    "title": {
      "kr": "Ver 1.4.2 || 다중 에코 OCR 배치 화면 개선",
      "en": "Ver 1.4.2 || Improved Batch Echo OCR Layout",
      "jp": "Ver 1.4.2 || 複数音骸OCRの配置画面を改善",
      "zh": "Ver 1.4.2 || 批量声骸OCR配置界面优化"
    },
    "summary": {
      "kr": "여러 장의 인식 결과를 한 화면에서 확인하고 원하는 슬롯에 배치하세요",
      "en": "Review multiple recognition results together and arrange them in your preferred slots",
      "jp": "複数の認識結果をまとめて確認し、好きなスロットに配置できます",
      "zh": "在同一界面检查多张图片的识别结果，并放入所需槽位"
    },
    "sections": {
      "kr": [
        {
          "title": "기존 에코와 새 결과를 함께 확인",
          "lines": [
            "· 다중 OCR 창에서 현재 입력된 에코 10개를 5×2 슬롯으로 확인할 수 있습니다. 기존 에코는 파란색, 새 OCR 결과는 주황색 테두리로 구분됩니다.",
            "· 슬롯은 번호, 에코 아이콘, 랭크 아이콘만 표시해 더 간결해졌습니다. 랭크는 선택한 캐릭터 기준으로 계산됩니다."
          ]
        },
        {
          "title": "드래그로 배치하고 직접 수정",
          "lines": [
            "· 새 결과를 원하는 슬롯으로 드래그해 넣거나 기존 슬롯끼리 자리를 바꿀 수 있습니다. 교체된 기존 에코는 대기 영역에 남아 다시 배치할 수 있습니다.",
            "· 클릭한 에코의 옵션과 수치를 오른쪽 드롭다운에서 수정할 수 있습니다. 작은 화면에서도 편집 영역은 오른쪽에 유지됩니다."
          ]
        },
        {
          "title": "완료를 누르면 저장",
          "lines": [
            "· 배치와 수정 내용을 확인한 뒤 ‘완료’를 누르면 10개 슬롯에 반영됩니다. 완료 전에 창을 닫으면 변경사항은 저장되지 않습니다.",
            "· 슬롯에 배치하지 않은 대기 결과는 저장되지 않습니다. OCR 결과에 잘못 읽힌 항목이 없는지 확인해 주세요."
          ]
        }
      ],
      "en": [
        {
          "title": "Existing Echoes and New Results Together",
          "lines": [
            "· The batch OCR window shows your 10 existing Echoes in a 5×2 grid. Blue borders indicate existing Echoes; orange borders indicate new OCR results.",
            "· Compact tiles now show only the slot number, Echo icon, and rank icon. Ranks are calculated for the selected character."
          ]
        },
        {
          "title": "Drag to Arrange and Edit",
          "lines": [
            "· Drag a new result into a slot or swap existing slots. Replaced Echoes remain in the unassigned area and can be placed again.",
            "· Select an Echo to edit its stats and values using the dropdowns on the right. The editor stays on the right on smaller screens too."
          ]
        },
        {
          "title": "Save with Done",
          "lines": [
            "· Review your changes and select Done to update the 10 slots. Closing the window before selecting Done discards your changes.",
            "· Unassigned results are not saved. Check for incorrectly recognized fields before finishing."
          ]
        }
      ],
      "jp": [
        {
          "title": "既存の音骸と新しい結果を一覧表示",
          "lines": [
            "· 複数画像のOCR画面に、入力済みの音骸10個を5×2のスロットで表示します。既存の音骸は青、新しいOCR結果はオレンジの枠で区別します。",
            "· スロットは番号、音骸アイコン、ランクアイコンのみのコンパクトな表示になりました。ランクは選択中のキャラクターを基準に計算します。"
          ]
        },
        {
          "title": "ドラッグで配置して編集",
          "lines": [
            "· 新しい結果をスロットへドラッグしたり、既存スロット同士を入れ替えたりできます。置き換えた音骸は未配置エリアに残り、再配置できます。",
            "· 音骸を選択すると、右側のドロップダウンでステータスと数値を編集できます。小さい画面でも編集欄は右側に表示されます。"
          ]
        },
        {
          "title": "完了ボタンで保存",
          "lines": [
            "· 配置と編集内容を確認して「完了」を押すと、10個のスロットに反映されます。完了前に画面を閉じると変更は保存されません。",
            "· 未配置の結果は保存されません。誤認識された項目がないか確認してください。"
          ]
        }
      ],
      "zh": [
        {
          "title": "同时查看已有声骸与新结果",
          "lines": [
            "· 批量OCR窗口以5×2布局显示已录入的10个声骸。蓝色边框表示已有声骸，橙色边框表示新OCR结果。",
            "· 槽位仅显示编号、声骸图标和评级图标，更加简洁。评级根据当前选择的角色计算。"
          ]
        },
        {
          "title": "拖动配置并编辑",
          "lines": [
            "· 可将新结果拖入槽位，也可交换已有槽位。被替换的声骸会保留在待配置区域，可再次放入槽位。",
            "· 点击声骸后，可通过右侧下拉框修改属性与数值。小屏幕上编辑区域也保持在右侧。"
          ]
        },
        {
          "title": "点击完成后保存",
          "lines": [
            "· 检查配置与修改内容后，点击“完成”即可更新10个槽位。完成前关闭窗口不会保存修改。",
            "· 未放入槽位的结果不会保存。请检查是否存在识别错误后再完成。"
          ]
        }
      ]
    }
  },
  {
    "id": 14,
    "type": "notice",
    "date": "2026-10-06 00:00:00",
    "title": {
      "kr": "Ver 1.4.1 || 에코 OCR 인식 정확도 개선",
      "en": "Ver 1.4.1 || Improved Echo OCR Accuracy",
      "jp": "Ver 1.4.1 || 音骸OCRの認識精度を改善",
      "zh": "Ver 1.4.1 || 声骸OCR识别准确度优化"
    },
    "summary": {
      "kr": "스크린샷 속 에코 옵션을 더 안정적으로 읽어옵니다",
      "en": "More reliable recognition of Echo stats from screenshots",
      "jp": "スクリーンショットの音骸ステータスをより安定して読み取ります",
      "zh": "更稳定地识别截图中的声骸属性"
    },
    "sections": {
      "kr": [
        {
          "title": "에코 옵션 인식 개선",
          "lines": [
            "· 공격력, 크리티컬, 공명 스킬 피해 보너스 등 옵션 종류를 더 안정적으로 구분하도록 인식 방식을 개선했습니다.",
            "· 여러 인식 결과를 함께 확인해 더 많이 일치하는 옵션을 우선 선택하고, 결과가 엇갈릴 때는 인식 신뢰도를 참고합니다."
          ]
        },
        {
          "title": "일부 인식이 실패해도 결과 유지",
          "lines": [
            "· 한 가지 인식 방식에서 옵션을 읽지 못해도 다른 방식에서 확인된 결과를 활용합니다.",
            "· 숫자를 읽지 못했더라도 확인된 옵션 종류는 유지되어, 미리보기에서 필요한 수치를 직접 채울 수 있습니다.",
            "· 한 장 입력과 여러 이미지 순차 입력에 모두 적용됩니다."
          ]
        },
        {
          "title": "적용 전 확인해 주세요",
          "lines": [
            "· 이미지 상태에 따라 이름, 옵션 종류나 수치가 잘못 인식될 수 있습니다. 인식 결과를 확인하고 필요한 항목을 수정한 뒤 적용해 주세요.",
            "· 처음 이용할 때는 인식 준비로 시간이 조금 더 걸릴 수 있습니다. 옵션 글자와 수치가 선명하게 보이는 스크린샷을 사용해 주세요."
          ]
        }
      ],
      "en": [
        {
          "title": "Improved Stat Recognition",
          "lines": [
            "· Improved identification of stat types such as ATK, Critical Rate, and Resonance Skill DMG Bonus.",
            "· Recognition results are compared to favor the most frequently identified stat, with confidence used to resolve ties."
          ]
        },
        {
          "title": "Keep Results When Some Recognition Fails",
          "lines": [
            "· If one recognition method cannot read a stat, results from other methods can still be used.",
            "· Recognized stat types are retained even when their values cannot be read, so you can fill in missing values in the preview.",
            "· Available for both single-image input and sequential processing of multiple images."
          ]
        },
        {
          "title": "Review Before Applying",
          "lines": [
            "· Image quality can still affect names, stat types, and values. Review the results and correct any necessary fields before applying them.",
            "· The first use may take longer while recognition is prepared. Use screenshots with clearly visible stat labels and values."
          ]
        }
      ],
      "jp": [
        {
          "title": "ステータス認識を改善",
          "lines": [
            "· 攻撃力、クリティカル、共鳴スキルダメージアップなど、ステータスの種類をより安定して判別できるよう改善しました。",
            "· 複数の認識結果を比較して一致する数が多い項目を優先し、同数の場合は認識の信頼度を参考にします。"
          ]
        },
        {
          "title": "一部の認識が失敗しても結果を保持",
          "lines": [
            "· ある認識方法で読み取れなくても、ほかの方法で確認できた結果を利用します。",
            "· 数値を読み取れなくても判別できた種類は保持されるため、プレビューで不足する数値を入力できます。",
            "· 1枚の入力と複数画像の順次入力の両方に適用されます。"
          ]
        },
        {
          "title": "適用前にご確認ください",
          "lines": [
            "· 画像の状態によっては名前、ステータスの種類、数値を誤認識する場合があります。結果を確認し、必要な項目を修正してから適用してください。",
            "· 初回は認識の準備に時間がかかる場合があります。文字と数値が鮮明に見えるスクリーンショットをご利用ください。"
          ]
        }
      ],
      "zh": [
        {
          "title": "属性识别优化",
          "lines": [
            "· 优化了攻击、暴击、共鸣技能伤害加成等属性类型的识别方式。",
            "· 综合比较多个识别结果，优先采用一致结果较多的属性；数量相同时参考识别置信度。"
          ]
        },
        {
          "title": "部分识别失败时保留可用结果",
          "lines": [
            "· 即使一种识别方式未能读取属性，也可使用其他方式识别出的结果。",
            "· 即使数值未能读取，已识别的属性类型仍会保留，您可在预览中手动补充数值。",
            "· 单张图片录入和多张图片顺序识别均支持此改进。"
          ]
        },
        {
          "title": "应用前请确认",
          "lines": [
            "· 图片质量仍可能导致名称、属性类型或数值识别错误。请检查结果并修正必要项目后再应用。",
            "· 首次使用可能需要额外时间准备识别。建议使用属性文字和数值清晰可见的截图。"
          ]
        }
      ]
    }
  }
];

export const SKILL_LABELS: Record<string, Localized> = {
  "basic": {
    "kr": "일반 공격",
    "en": "Basic",
    "jp": "通常攻撃",
    "zh": "普攻"
  },
  "skill": {
    "kr": "공명 스킬",
    "en": "Skill",
    "jp": "共鳴スキル",
    "zh": "共鸣技能"
  },
  "liberation": {
    "kr": "공명 해방",
    "en": "Liberation",
    "jp": "共鳴解放",
    "zh": "共鸣解放"
  },
  "forte": {
    "kr": "공명 회로",
    "en": "Forte",
    "jp": "共鳴回路",
    "zh": "共鸣回路"
  },
  "outro": {
    "kr": "변주 스킬",
    "en": "Outro",
    "jp": "終奏スキル",
    "zh": "延奏技能"
  }
};
