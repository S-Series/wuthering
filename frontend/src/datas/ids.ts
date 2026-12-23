// Single source of truth for character ids. Every per-character table is
// typed as Record<CharacterId, ...> (or satisfies it), so a missing or extra key is a type error.
export const CHARACTER_IDS = [
  "lucielle",
  "anna",
  "lily",
  "hsin",
  "suoming",
  "jingran",
  "qingxiao",
  "suisui",
  "xuanling",
  "rover_electro",
  "lucilla",
  "rebecca",
  "lucy",
  "denia",
  "hiyuki",
  "sigrika",
  "luuk_herssen",
  "aemeath",
  "mornye",
  "lynae",
  "chisa",
  "buling",
  "qiuyuan",
  "galbrena",
  "iuno",
  "augusta",
  "phrolova",
  "lupa",
  "cartethyia",
  "chiaccona",
  "zani",
  "cantarella",
  "rover_aero",
  "brant",
  "phoebe",
  "roccia",
  "carlotta",
  "lumi",
  "camellya",
  "youhu",
  "shorekeeper",
  "xiangliyao",
  "zhezhi",
  "changli",
  "jinhsi",
  "yinlin",
  "jiyan",
  "rover_havoc",
  "rover_spectro",
  "verina",
  "calcharo",
  "encore",
  "jianxin",
  "lingyang",
  "sanhua",
  "baizhi",
  "chixia",
  "mortefi",
  "yuanwu",
  "yangyang",
  "aalto",
  "taoqi",
  "danjin",
] as const;

export type CharacterId = (typeof CHARACTER_IDS)[number];

// --- 테이블 키와 항목의 id가 같은지 타입으로 검사 (런타임 코드 없음) ---

/** 키 K마다 값의 id가 K인 레코드. 키 목록이 미리 정해진 테이블의 타입 표기에 사용. */
export type KeyedRecord<K extends string, V> = { [P in K]: V & { id: P } };

/** T의 각 키 K에 대해 T[K].id === K */
export type KeyedById<T> = { [K in keyof T]: { id: K } };

/** `as const` 테이블 검사용: 어긋나면 이 별칭을 쓰는 곳에서 타입 오류. */
export type AssertKeyedById<T extends KeyedById<T>> = T;

/** 그룹별 테이블(예: weapon[type][id]) 검사용. */
export type AssertGroupsKeyedById<T extends { [G in keyof T]: KeyedById<T[G]> }> = T;
