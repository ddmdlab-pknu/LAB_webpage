// 번역 사전. 한 줄 = [한국어 원문, English, 日本語, Deutsch]
// 한국어 원문은 화면에 보이는 글과 똑같아야 한다 (띄어쓰기·줄바꿈 차이는 무시).
import { COMMON } from "./common";
import { HOME } from "./home";
import { ABOUT } from "./about";
import { RESEARCH } from "./research";
import { NEWS } from "./news";
import { MISC } from "./misc";

export type Row = [ko: string, en: string, ja: string, de: string];

export const ROWS: Row[] = [...COMMON, ...HOME, ...ABOUT, ...RESEARCH, ...NEWS, ...MISC];
