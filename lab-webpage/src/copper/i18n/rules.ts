// 숫자·이름·번호가 끼어 있어 한 줄 사전으로 못 찾는 글. 정규식으로 찾아 바꾼다.
// tr(x): x 를 같은 말 사전으로 번역 (없으면 그대로)
type Rule = [RegExp, (m: RegExpMatchArray, tr: (s: string) => string) => string];

const COLOR: Record<string, [string, string, string]> = {
  파란: ["blue", "青い", "blauen"],
  빨간: ["red", "赤い", "roten"],
  검은: ["black", "黒い", "schwarzen"],
  흰: ["white", "白い", "weißen"],
};
const col = (k: string, i: number) => (COLOR[k] ? COLOR[k][i] : k);

// 특허 번호 뒤 괄호: "국제단계" 만 번역하고 나라 기호(CN, EP …)는 그대로
const paren = (s: string, tr: (s: string) => string) => (/[가-힣]/.test(s) ? tr(s) : s);

export const RULES: Record<"en" | "ja" | "de", Rule[]> = {
  en: [
    [/^(\d+)번째 소식: (.+)$/, (m, tr) => `News ${m[1]}: ${tr(m[2])}`],
    [/^(\d+)회$/, (m) => `${m[1]} runs`],
    [/^(JCR .+) (\d+)\/(\d+)위 · JIF Percentile (\S+)$/, (m) => `${m[1]} ${m[2]}/${m[3]} · JIF percentile ${m[4]}`],
    [/^(.+) 첫 페이지$/, (m, tr) => `First page of ${tr(m[1])}`],
    [/^(.+) 입체 모형\. 끌어서 돌려 볼 수 있습니다\.$/, (m, tr) => `3D model of the ${tr(m[1])}. Drag to rotate.`],
    [/^(.+) · 등록 (10-\d+) \((\d{4})\)$/, (m, tr) => `${tr(m[1])} · KR ${m[2]} (${m[3]})`],
    [/^(.+) · (PCT\/\S+) \((.+)\)$/, (m, tr) => `${tr(m[1])} · ${m[2]} (${paren(m[3], tr)})`],
    [/^국내 등록 · 대표 (\d+)$/, (m) => `Korean registrations · ${m[1]} as lead inventor`],
    [/^PCT 출원 · 대표 (\d+)$/, (m) => `PCT applications · ${m[1]} as lead inventor`],
    [/^평균 (.+)$/, (m) => `Mean ${m[1]}`],
    [/^중앙값 (.+)$/, (m) => `Median ${m[1]}`],
    [/^스케일: (\S+) 스케일바 자동 인식: (.+?)(?: \(입력값\))?( → .+)?$/, (m) => `Scale: ${col(m[1], 0)} scale bar detected: ${m[2]}${m[3] || ""}`],
    [/^(\S+) 스케일바 자동 인식: (.+?)(?: \(입력값\))?$/, (m) => `${col(m[1], 0)} scale bar detected: ${m[2]}`],
    [/^두 방법의 G 차이가 (\S+) 로 0\.5 이내입니다\. 결정립 크기가 비교적 고릅니다\.$/, (m) => `The two methods differ in G by ${m[1]}, within 0.5. Grain size is fairly uniform.`],
    [/^D90\/D50 = (\S+)\. 크기 분포가 고른 편입니다 \(1\.5 안팎이면 균일\)\.$/, (m) => `D90/D50 = ${m[1]}. The size distribution is fairly even (around 1.5 means uniform).`],
  ],
  ja: [
    [/^(\d+)번째 소식: (.+)$/, (m, tr) => `${m[1]}件目のニュース: ${tr(m[2])}`],
    [/^(\d+)회$/, (m) => `${m[1]}回`],
    [/^(JCR .+) (\d+)\/(\d+)위 · JIF Percentile (\S+)$/, (m) => `${m[1]} ${m[2]}/${m[3]}位 · JIF Percentile ${m[4]}`],
    [/^(.+) 첫 페이지$/, (m, tr) => `${tr(m[1])} の1ページ目`],
    [/^(.+) 입체 모형\. 끌어서 돌려 볼 수 있습니다\.$/, (m, tr) => `${tr(m[1])}の立体モデル。ドラッグして回せます。`],
    [/^(.+) · 등록 (10-\d+) \((\d{4})\)$/, (m, tr) => `${tr(m[1])} · 登録 ${m[2]} (${m[3]})`],
    [/^(.+) · (PCT\/\S+) \((.+)\)$/, (m, tr) => `${tr(m[1])} · ${m[2]} (${paren(m[3], tr)})`],
    [/^국내 등록 · 대표 (\d+)$/, (m) => `国内登録 · 筆頭${m[1]}件`],
    [/^PCT 출원 · 대표 (\d+)$/, (m) => `PCT出願 · 筆頭${m[1]}件`],
    [/^평균 (.+)$/, (m) => `平均 ${m[1]}`],
    [/^중앙값 (.+)$/, (m) => `中央値 ${m[1]}`],
    [/^스케일: (\S+) 스케일바 자동 인식: (.+?)(?: \(입력값\))?( → .+)?$/, (m) => `スケール: ${col(m[1], 1)}スケールバーを自動認識: ${m[2]} (入力値)${m[3] || ""}`],
    [/^(\S+) 스케일바 자동 인식: (.+?)(?: \(입력값\))?$/, (m) => `${col(m[1], 1)}スケールバーを自動認識: ${m[2]} (入力値)`],
    [/^두 방법의 G 차이가 (\S+) 로 0\.5 이내입니다\. 결정립 크기가 비교적 고릅니다\.$/, (m) => `2つの方法のGの差が${m[1]}で0.5以内です。結晶粒径は比較的そろっています。`],
    [/^D90\/D50 = (\S+)\. 크기 분포가 고른 편입니다 \(1\.5 안팎이면 균일\)\.$/, (m) => `D90/D50 = ${m[1]}。サイズ分布はそろっている方です (1.5前後なら均一)。`],
  ],
  de: [
    [/^(\d+)번째 소식: (.+)$/, (m, tr) => `Meldung ${m[1]}: ${tr(m[2])}`],
    [/^(\d+)회$/, (m) => `${m[1]} Versuchen`],
    [/^(JCR .+) (\d+)\/(\d+)위 · JIF Percentile (\S+)$/, (m) => `${m[1]} Rang ${m[2]}/${m[3]} · JIF-Perzentil ${m[4]}`],
    [/^(.+) 첫 페이지$/, (m, tr) => `Erste Seite von ${tr(m[1])}`],
    [/^(.+) 입체 모형\. 끌어서 돌려 볼 수 있습니다\.$/, (m, tr) => `3D-Modell: ${tr(m[1])}. Zum Drehen ziehen.`],
    [/^(.+) · 등록 (10-\d+) \((\d{4})\)$/, (m, tr) => `${tr(m[1])} · KR ${m[2]} (${m[3]})`],
    [/^(.+) · (PCT\/\S+) \((.+)\)$/, (m, tr) => `${tr(m[1])} · ${m[2]} (${paren(m[3], tr)})`],
    [/^국내 등록 · 대표 (\d+)$/, (m) => `Koreanische Erteilungen · ${m[1]} als Haupterfinder`],
    [/^PCT 출원 · 대표 (\d+)$/, (m) => `PCT-Anmeldungen · ${m[1]} als Haupterfinder`],
    [/^평균 (.+)$/, (m) => `Mittel ${m[1]}`],
    [/^중앙값 (.+)$/, (m) => `Median ${m[1]}`],
    [/^스케일: (\S+) 스케일바 자동 인식: (.+?)(?: \(입력값\))?( → .+)?$/, (m) => `Maßstab: ${col(m[1], 2)} Maßstabsbalken erkannt: ${m[2]}${m[3] || ""}`],
    [/^(\S+) 스케일바 자동 인식: (.+?)(?: \(입력값\))?$/, (m) => `${col(m[1], 2)} Maßstabsbalken erkannt: ${m[2]}`],
    [/^두 방법의 G 차이가 (\S+) 로 0\.5 이내입니다\. 결정립 크기가 비교적 고릅니다\.$/, (m) => `Die beiden Verfahren unterscheiden sich in G um ${m[1]}, also weniger als 0,5. Die Korngröße ist recht einheitlich.`],
    [/^D90\/D50 = (\S+)\. 크기 분포가 고른 편입니다 \(1\.5 안팎이면 균일\)\.$/, (m) => `D90/D50 = ${m[1]}. Die Größenverteilung ist recht gleichmäßig (um 1,5 gilt als einheitlich).`],
  ],
};
