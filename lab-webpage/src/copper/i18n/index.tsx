// 여러 나라 말 페이지 (/en, /ja, /de). 한국어 원문은 각 파일에 그대로 두고,
// 화면에 그려진 글자를 사전(strings/*.ts: 한국어·영어·일본어·독일어 한 줄씩)에서 찾아 바꾼다.
// 사전에 없는 글은 한국어 그대로 보인다. 새 글을 넣었다면 strings/ 에 같은 한국어 문장으로 한 줄을 더한다.
// 빠진 글 찾기: /en 페이지를 열고 브라우저 콘솔에서 [...window.__i18nMissing]
import { createContext, forwardRef, useContext, useLayoutEffect } from "react";
import { Link as RouterLink, LinkProps, useLocation } from "react-router-dom";
import { ROWS } from "./strings";
import { RULES } from "./rules";

export type Lang = "ko" | "en" | "ja" | "de";
export interface Dict {
  text: Record<string, string>;
  // 숫자나 이름이 끼어 있는 글: 정규식으로 찾아 바꾼다
  rules?: [RegExp, (m: RegExpMatchArray, tr: (s: string) => string) => string][];
}

export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: "ko", label: "한국어", short: "KO" },
  { code: "en", label: "English", short: "EN" },
  { code: "ja", label: "日本語", short: "JA" },
  { code: "de", label: "Deutsch", short: "DE" },
];


// "/en/about/Pi" → { lang: "en", rest: "/about/Pi" }
export function splitLang(pathname: string): { lang: Lang; rest: string } {
  const m = pathname.match(/^\/(en|ja|de)(?=\/|$)/i);
  if (!m) return { lang: "ko", rest: pathname };
  return { lang: m[1].toLowerCase() as Lang, rest: pathname.slice(m[0].length) || "/" };
}

export function withLang(to: string, lang: Lang) {
  if (lang === "ko" || !to.startsWith("/")) return to;
  return to === "/" ? `/${lang}` : `/${lang}${to}`;
}

const LangContext = createContext<Lang>("ko");
export const LangProvider = LangContext.Provider;
export const useLang = () => useContext(LangContext);

// 언어 머리를 뗀 주소 (메뉴의 현재 위치 표시용)
export function usePath() {
  return splitLang(useLocation().pathname).rest;
}

const HANGUL = /[가-힣]/;
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

const DICTS: Record<Exclude<Lang, "ko">, Dict> = {
  en: { text: {}, rules: RULES.en },
  ja: { text: {}, rules: RULES.ja },
  de: { text: {}, rules: RULES.de },
};
for (const [ko, en, ja, de] of ROWS) {
  const k = norm(ko);
  DICTS.en.text[k] = en;
  DICTS.ja.text[k] = ja;
  DICTS.de.text[k] = de;
}

export function translate(s: string, lang: Lang): string {
  if (lang === "ko" || !HANGUL.test(s)) return s;
  const d = DICTS[lang];
  const key = norm(s);
  const hit = d.text[key];
  if (hit !== undefined) return hit;
  for (const [re, fn] of d.rules || []) {
    const m = key.match(re);
    if (m) return fn(m, (x) => translate(x, lang));
  }
  missing.add(key);
  return s;
}

// 사전에 없는 글 모음 (점검용: 브라우저 콘솔에서 window.__i18nMissing)
const missing = new Set<string>();
if (typeof window !== "undefined") (window as unknown as { __i18nMissing: Set<string> }).__i18nMissing = missing;

// t("전체 {n}편 보기 →", { n: 12 }) : 사전에서 찾은 뒤 {n} 자리에 값을 넣는다
export function useT() {
  const lang = useLang();
  return (s: string, vars?: Record<string, string | number>) => {
    let out = translate(s, lang);
    if (vars) for (const k in vars) out = out.split(`{${k}}`).join(String(vars[k]));
    return out;
  };
}

const ATTRS = ["aria-label", "alt", "title", "placeholder"];
const SKIP = "script, style, textarea, [translate='no'], .notr";

export function translateTree(node: Node, lang: Lang) {
  if (node.nodeType === Node.TEXT_NODE) {
    const v = node.nodeValue || "";
    if (!HANGUL.test(v)) return;
    const p = node.parentElement;
    if (p && p.closest(SKIP)) return;
    const out = translate(v, lang);
    if (out !== v) {
      const lead = v.match(/^\s*/)![0],
        trail = v.match(/\s*$/)![0];
      node.nodeValue = out === "" ? "" : lead + out + trail;
    }
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const el = node as Element;
  if (el.matches(SKIP)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v && HANGUL.test(v)) {
      const out = translate(v, lang);
      if (out !== v) el.setAttribute(a, out);
    }
  }
  el.childNodes.forEach((c) => translateTree(c, lang));
}

// 화면 전체의 글자를 사전으로 바꾸고, 새로 그려지는 글자도 계속 바꾼다
export function useDomTranslate(lang: Lang) {
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    if (lang === "ko") return;
    const root = document.querySelector(".cu");
    if (!root) return;
    translateTree(root, lang);
    const mo = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "childList") m.addedNodes.forEach((n) => translateTree(n, lang));
        else if (m.type === "characterData") translateTree(m.target, lang);
        else if (m.type === "attributes") translateTree(m.target, lang);
      }
    });
    mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    // 팝업 등 .cu 밖에 붙는 창
    const mo2 = new MutationObserver((list) =>
      list.forEach((m) => m.addedNodes.forEach((n) => n instanceof Element && n.closest(".cu") === null && translateTree(n, lang)))
    );
    mo2.observe(document.body, { childList: true });
    return () => {
      mo.disconnect();
      mo2.disconnect();
      document.documentElement.lang = "ko";
    };
  }, [lang]);
}

// 제목을 단어 조각으로 나눈다 (공백 포함). 일본어는 띄어쓰기가 없어 Intl.Segmenter 로 낱말을 나눈다
export function splitTokens(text: string, lang: Lang): string[] {
  if (lang === "ja" && /[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) {
    const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: object) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
    if (Seg) return Array.from(new Seg("ja", { granularity: "word" }).segment(text), (x) => x.segment);
    return Array.from(text);
  }
  return text.split(/(\s+)/).filter(Boolean);
}

// 언어 머리(/en 등)를 붙여 주는 Link. 사이트 안 주소("/..")만 바꾼다
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, ...rest }, ref) {
  const lang = useLang();
  return <RouterLink ref={ref} to={typeof to === "string" ? withLang(to, lang) : to} {...rest} />;
});

// 언어 고르기: 지금 보는 페이지를 다른 말로 연다
export function LangSwitch({ className = "lang", full = false }: { className?: string; full?: boolean }) {
  const lang = useLang();
  const { pathname, hash } = useLocation();
  const rest = splitLang(pathname).rest;
  return (
    <ul className={className} aria-label="Language" translate="no">
      {LANGS.map((l) => (
        <li key={l.code}>
          <RouterLink
            to={withLang(rest, l.code) + hash}
            hrefLang={l.code}
            lang={l.code}
            aria-current={l.code === lang ? "true" : undefined}
            className={l.code === lang ? "on" : ""}
            title={l.label}
          >
            {full ? l.label : l.short}
          </RouterLink>
        </li>
      ))}
    </ul>
  );
}
