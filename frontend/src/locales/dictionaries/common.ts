import type { LocaleSchema } from "@/locales/locale.schema";
import type { LangType } from "@/stores/appStore";

export const common = {
  kr: {
    open: "열기",
    close: "닫기",
    select: "선택",
    footerNav: "서비스 안내 및 정책",
    notFound: {
      title: "페이지를 찾을 수 없습니다",
      description: "주소가 올바른지 확인하거나 아래 링크로 이동해 주세요.",
      home: "홈",
      card: "명조 스펙카드 만들기",
      guide: "사용법",
    },
  },
  en: {
    open: "Open",
    close: "Close",
    select: "Select",
    footerNav: "Information and policies",
    notFound: {
      title: "Page not found",
      description: "Check that the address is correct, or use one of the links below.",
      home: "Home",
      card: "Create a Wuthering Waves spec card",
      guide: "Guide",
    },
  },
  jp: {
    open: "開く",
    close: "閉じる",
    select: "選択",
    footerNav: "サービス案内とポリシー",
    notFound: {
      title: "ページが見つかりません",
      description: "アドレスが正しいか確認するか、下のリンクから移動してください。",
      home: "ホーム",
      card: "鳴潮スペックカードを作成",
      guide: "使い方",
    },
  },
  zh: {
    open: "打开",
    close: "关闭",
    select: "选择",
    footerNav: "服务说明与政策",
    notFound: {
      title: "找不到页面",
      description: "请确认地址是否正确，或通过下方链接前往。",
      home: "首页",
      card: "制作鸣潮属性卡",
      guide: "使用指南",
    },
  },
} satisfies Record<LangType, LocaleSchema["common"]>;
