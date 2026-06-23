export type StyleTemplate = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
};

export const styleTemplates: StyleTemplate[] = [
  {
    id: "soft-lounge",
    title: "Soft Lounge",
    description: "やわらかな光と余白で、長く過ごしたくなる空気へ。",
    imageUrl: "/style-templates/template-01.png",
  },
  {
    id: "compact-calm",
    title: "Compact Calm",
    description: "限られた空間でも、視線が抜ける落ち着いた部屋へ。",
    imageUrl: "/style-templates/template-02.png",
  },
  {
    id: "evening-suite",
    title: "Evening Suite",
    description: "夜の照明が映える、上質で静かなラウンジ感。",
    imageUrl: "/style-templates/template-03.png",
  },
  {
    id: "dining-flow",
    title: "Dining Flow",
    description: "リビングとダイニングが自然につながる開放感。",
    imageUrl: "/style-templates/template-04.png",
  },
  {
    id: "bright-natural",
    title: "Bright Natural",
    description: "自然光と明るい木目を活かした、健やかな印象。",
    imageUrl: "/style-templates/template-05.png",
  },
  {
    id: "warm-nook",
    title: "Warm Nook",
    description: "小さな居場所を心地よく整える、温かい質感。",
    imageUrl: "/style-templates/template-06.png",
  },
  {
    id: "formal-calm",
    title: "Formal Calm",
    description: "左右のバランスと奥行きで、きちんと見える空間。",
    imageUrl: "/style-templates/template-07.png",
  },
  {
    id: "open-modern",
    title: "Open Modern",
    description: "抜け感と素材のコントラストを効かせたモダンな部屋。",
    imageUrl: "/style-templates/template-08.png",
  },
  {
    id: "wood-glow",
    title: "Wood Glow",
    description: "木の温度感と間接照明で、くつろぎを深める提案。",
    imageUrl: "/style-templates/template-09.png",
  },
  {
    id: "round-soft",
    title: "Round Soft",
    description: "丸みのある家具と明るい余白で、やさしい印象へ。",
    imageUrl: "/style-templates/template-10.png",
  },
];

export function getStyleTemplate(templateId?: string) {
  return styleTemplates.find((template) => template.id === templateId);
}
