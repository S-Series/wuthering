// 패치노트 TSX를 React 없이 읽기 위한 최소 JSX 구현. 생성 스크립트 전용.
// 게이트웨이 tsconfig에는 jsx 설정이 없어서 TSX가 React.createElement 호출로 바뀐다.
export type JsxNode = { type: unknown; props: Record<string, unknown> };

export const Fragment = Symbol.for("discord.fragment");

function createElement(type: unknown, props: Record<string, unknown> | null, ...children: unknown[]): JsxNode {
  const merged: Record<string, unknown> = { ...(props ?? {}) };
  if (children.length === 1) merged.children = children[0];
  else if (children.length > 1) merged.children = children;
  return { type, props: merged };
}

export function installJsxGlobal(): void {
  (globalThis as { React?: unknown }).React = { createElement, Fragment };
}
