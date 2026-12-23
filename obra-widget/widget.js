const GROUND = { light: "#F5C400", dark: "#201C08" };
const INK = { light: "#1A1600", dark: "#FFEBA6" };
const GRAY = { light: "#1A1600D9", dark: "#FFEBA6C0" };
const TRACK = { color: INK, opacity: 0.2 };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });

const itemsOf = s => (s.items || []);
const leftOf = s => itemsOf(s).filter(x => !s.done[x.id]).length;
const word = n => (n === 0 ? "Tudo feito" : "a fazer");

// trena: faixa que enche com o que foi feito, com uma marca por item
const tape = (s, w, h) => {
  const total = Math.max(itemsOf(s).length, 1);
  const done = itemsOf(s).length - leftOf(s);
  const marks = [];
  for (let i = 0; i <= total; i++) {
    const x = 0.01 + 0.98 * i / total;
    marks.push(["M", x, 0], ["L", x, 1]);
  }
  return VStack({ align: "leading", spacing: 1, width: w },
    ZStack({ align: "leading", width: w, height: h, clip: "capsule" },
      Rectangle({ fill: TRACK, width: w, height: h }),
      done > 0 ? Rectangle({ fill: INK, width: w * done / total, height: h }) : null),
    Path({ d: marks, width: w, height: 3, stroke: INK, lineWidth: 1 }));
};

const row = (s, x, h, font, mode) => {
  const on = !!s.done[x.id];
  const title = o => t(x.t, font, on ? "regular" : "semibold", { color: on ? GRAY : INK, privacy: true, ...o });
  const tag = o => t(on ? "Feito" : x.k, font, "regular", { color: GRAY, ...o });
  return Button({ action: "toggle", args: { id: x.id }, style: "plain" },
    HStack({ spacing: 8, height: h, ...LEFT },
      Icon(on ? "check-circle" : "circle", { font: 17, color: INK, style: on ? "fill" : "bold", label: on ? "Feito" : "Marcar" }),
      mode === "tight" ? title({ lineLimit: 2, ...LEFT })
        : mode === "wide" ? HStack({ spacing: 8, ...LEFT }, title(LEFT), tag({ fixedSize: true }))
        : VStack({ align: "leading", spacing: 0, ...LEFT }, title(LEFT), tag(LEFT))));
};

const reset = (h, font) => Button({ action: "reset", style: "plain" },
  HStack({ spacing: 8, height: h, ...LEFT },
    Icon("arrow-counter-clockwise", { font: 17, color: INK }),
    t("Desmarcar", font, "semibold", LEFT)));

const rows = (s, h, font, mode) => [...itemsOf(s).map(x => row(s, x, h, font, mode)), reset(h, font)];

const hero = (s, w) => {
  const n = leftOf(s);
  return VStack({ align: "leading", spacing: 4, width: w },
    t("Obra", 15, "semibold", { color: GRAY }),
    t(n === 0 ? "Feito" : n, n === 0 ? 28 : 34, "bold", { accentable: true, contentTransition: "numericText", height: 41, width: w, frameAlign: "leading" }),
    t(n === 0 ? "tudo pronto" : "a fazer", 15, "regular", { color: GRAY }),
    tape(s, w, 10));
};

widget = {
  layout: 2,
  refreshMinutes: 60,
  initialState: { items: [], done: {} },
  async load(ctx) {
    const data = storage.get("data", null);
    if (data && Array.isArray(data.items)) ctx.state.items = data.items.slice(0, 30);
  },
  actions: {
    async toggle(ctx, args) { ctx.state.done[args.id] = !ctx.state.done[args.id]; },
    async reset(ctx) { ctx.state.done = {}; },
  },
  render(ctx) {
    const s = ctx.state, f = ctx.family, n = leftOf(s);
    const root = { containerBackground: { linear: [GROUND, GROUND] }, color: INK, tint: INK, design: "rounded", padding: 4 };
    if (!itemsOf(s).length) {
      return VStack({ ...root, spacing: 6, maxWidth: "infinity", maxHeight: "infinity" },
        Icon("list-checks", { font: 28, color: INK }),
        t("Lista da obra", 15, "semibold"),
        t("Sem itens ainda", 13, "regular", { color: GRAY }));
    }
    const title = n === 0 ? "Tudo feito" : n + " a fazer";
    if (f === "small") {
      return List({ ...root, id: "obra", spacing: 0 },
        Header({ height: 32 }, VStack({ align: "leading", spacing: 2, ...LEFT },
          t(n === 0 ? "Feito" : "Obra " + n, 17, "bold", { accentable: true, minScale: 0.8, ...LEFT }),
          tape(s, 60, 6))),
        rows(s, 44, 13, "tight"));
    }
    if (f === "medium") {
      return HStack({ ...root, spacing: 16, align: "top", maxWidth: "infinity", maxHeight: "infinity" },
        hero(s, 84),
        List({ id: "obra", spacing: 0 },
          Header({ height: 32 }, t("Lista", 15, "semibold", LEFT)), rows(s, 45, 13)));
    }
    const list = (h, mode) => List({ id: "obra", spacing: 0 },
      Header({ height: 40 }, t("Lista", 17, "semibold", LEFT)), rows(s, h, 15, mode));
    if (f === "extraWide") {
      return HStack({ ...root, spacing: 32, align: "top", maxWidth: "infinity", maxHeight: "infinity" },
        VStack({ align: "leading", spacing: 16, width: 335, maxHeight: "infinity", frameAlign: "topLeading" },
          t("Obra", 20, "semibold"),
          t(n, 48, "bold", { accentable: true, contentTransition: "numericText" }),
          t(word(n), 17, "regular", { color: GRAY }),
          tape(s, 320, 40)),
        list(46));
    }
    const w = ctx.width - 40;
    return VStack({ ...root, spacing: 12, align: "leading", maxWidth: "infinity", maxHeight: "infinity" },
      VStack({ align: "leading", spacing: 6 },
        t(title, 28, "bold", { accentable: true, contentTransition: "numericText" }),
        t("Checklist da obra", 15, "regular", { color: GRAY }),
        tape(s, w, f === "extraLarge" ? 24 : 14)),
      f === "extraLarge" ? list(40, "wide") : list(44));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => {
      const s = ctx.state, total = itemsOf(s).length;
      return Gauge({ value: total - leftOf(s), min: 0, max: Math.max(total, 1), valueLabel: String(leftOf(s)), label: "Obra", style: "circularCapacity" });
    },
    rectangular: ctx => {
      const s = ctx.state, total = itemsOf(s).length;
      return VStack({ align: "leading", spacing: 3, ...LEFT },
        Text("Obra", { font: 15, weight: "semibold" }),
        Text(leftOf(s) + " a fazer", { font: 15, lineLimit: 1 }),
        Progress({ value: total - leftOf(s), total: Math.max(total, 1) }));
    },
    inline: ctx => Text("Obra: " + leftOf(ctx.state) + " a fazer"),
  },
};
