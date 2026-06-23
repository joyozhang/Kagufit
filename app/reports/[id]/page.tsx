"use client";

import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ActionButton, AppShell, PageSection, StatusPill } from "@/components/ui";
import { getResultImageHistory, type ResultImage } from "@/lib/storage";

const reportItems = [
  {
    name: "ソファ",
    image: "/report-assets/sofa.png",
    reason: "ベージュのファブリックで柔らかく上品な印象に。座り心地も良く、くつろぎの主役となるアイテムです。",
  },
  {
    name: "ラグ",
    image: "/report-assets/rug.png",
    reason: "ベージュのトーンで床と調和させ、空間全体をふんわりとまとめます。",
  },
  {
    name: "ローテーブル",
    image: "/report-assets/low-table.png",
    reason: "丸みのあるデザインで安全性が高く、やさしい印象をプラスします。",
  },
  {
    name: "ダイニングセット",
    image: "/report-assets/dining-set.png",
    reason: "丸型テーブルで圧迫感を抑え、会話が弾むくつろぎやすい雰囲気に。",
  },
  {
    name: "サイドボード",
    image: "/report-assets/sideboard.png",
    reason: "木目の温かみが空間に落ち着きを与え、収納も確保できる一台。",
  },
  {
    name: "アートパネル",
    image: "/report-assets/art-panel.png",
    reason: "ベージュの抽象アートで空間に奥行きと上質感をプラスします。",
  },
  {
    name: "照明",
    image: "/report-assets/lighting.png",
    reason: "間接照明と合わせて、空間に陰影をつけ、ホテルライクな雰囲気を演出します。",
  },
  {
    name: "観葉植物",
    image: "/report-assets/plant.png",
    reason: "グリーンを取り入れて空間に自然な彩りとリラックス感をプラス。",
  },
  {
    name: "カーテン",
    image: "/report-assets/curtain.png",
    reason: "シアーとドレープの組み合わせで、光を柔らかく取り込みます。",
  },
];

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const characters = Array.from(text);
  let line = "";
  let currentY = y;

  for (const character of characters) {
    const testLine = line + character;
    if (context.measureText(testLine).width > maxWidth && line) {
      context.fillText(line, x, currentY);
      line = character;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  if (line) context.fillText(line, x, currentY);
  return currentY + lineHeight;
}

function drawRoundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function drawContainedImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

async function downloadReportImage(result: ResultImage) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 2900;
  const context = canvas.getContext("2d");
  if (!context) return;

  const generatedImage = await loadImage(result.url);
  context.fillStyle = "#fbfaf7";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#2c2621";
  context.font = "700 48px serif";
  context.fillText("AI インテリア提案レポート", 70, 90);
  context.font = "600 24px sans-serif";
  context.fillText("スタイル：ホテルライク", 70, 145);
  context.fillText("重視点：くつろげる空間にしたい", 330, 145);
  context.fillText(`対象提案：${result.label}`, 70, 190);

  context.fillStyle = "#ffffff";
  drawRoundRect(context, 70, 230, 1460, 1080, 28);
  context.fill();
  drawContainedImage(context, generatedImage, 90, 250, 1420, 1040);

  context.fillStyle = "#2c2621";
  context.font = "700 30px sans-serif";
  context.fillText("デザインのポイント", 70, 1390);
  context.font = "400 23px sans-serif";
  let nextY = drawWrappedText(
    context,
    "ホテルライクな上質感をベースに、落ち着いたベージュトーンとやわらかな木目を組み合わせ、くつろぎやすいリビング空間に仕上げました。",
    70,
    1440,
    1380,
    38,
  );
  nextY = drawWrappedText(
    context,
    "丸みのある家具を中心に選び、圧迫感を抑えながら、やさしく包み込まれるような印象を重視しています。",
    70,
    nextY + 8,
    1380,
    38,
  );

  context.font = "700 30px sans-serif";
  context.fillText("アイテムごとの選定理由", 70, nextY + 70);

  const cardY = nextY + 110;
  const cardWidth = 455;
  const cardHeight = 305;
  const gap = 35;
  for (const [index, item] of reportItems.entries()) {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const x = 70 + column * (cardWidth + gap);
    const y = cardY + row * (cardHeight + gap);
    drawRoundRect(context, x, y, cardWidth, cardHeight, 22);
    context.fillStyle = "#ffffff";
    context.fill();
    const image = await loadImage(item.image);
    drawContainedImage(context, image, x + 22, y + 24, 150, 120);
    context.fillStyle = "#2c2621";
    context.font = "700 24px sans-serif";
    context.fillText(item.name, x + 195, y + 58);
    context.font = "400 19px sans-serif";
    drawWrappedText(context, item.reason, x + 195, y + 98, cardWidth - 220, 30);
  }

  const link = document.createElement("a");
  link.download = `harmonia-coordinate-report-${result.id}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export default function CoordinateReportPage() {
  const params = useParams<{ id: string }>();
  const [resultImages, setResultImages] = useState<ResultImage[]>([]);

  useEffect(() => {
    setResultImages(getResultImageHistory());
  }, []);

  const result = useMemo(() => {
    const id = decodeURIComponent(params.id);
    return resultImages.find((image) => image.id === id) ?? resultImages[0];
  }, [params.id, resultImages]);

  if (!result) {
    return (
      <AppShell>
        <PageSection>
          <p className="text-neutral-600">レポート対象の提案を読み込んでいます。</p>
        </PageSection>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageSection>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/results"
            className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-neutral-300"
          >
            <ArrowLeft size={16} />
            Results に戻る
          </Link>
          <ActionButton onClick={() => downloadReportImage(result)} data-testid="download-coordinate-report">
            <Download size={16} />
            画像をダウンロード
          </ActionButton>
        </div>

        <article className="rounded-[32px] border border-line bg-[#fbfaf7] p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-clay">Coordinate Report</p>
              <h1 className="text-4xl font-semibold leading-tight text-ink">AI インテリア提案レポート</h1>
              <div className="mt-5 flex flex-wrap gap-2">
                <StatusPill tone="green">スタイル：ホテルライク</StatusPill>
                <StatusPill>重視点：くつろげる空間にしたい</StatusPill>
                <StatusPill tone="dark">{result.label}</StatusPill>
              </div>
            </div>
            <div className="text-right text-sm leading-6 text-neutral-500">
              <p>提案日：2026.06.23</p>
              <p>レポートID：HMA-20260623</p>
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-[26px] border border-line bg-white">
            <img src={result.url} alt="Selected generated interior proposal" className="block h-auto w-full" />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <section>
              <h2 className="text-2xl font-semibold text-ink">デザインのポイント</h2>
              <div className="mt-4 space-y-3 text-sm leading-7 text-neutral-700">
                <p>
                  ホテルライクな上質感をベースに、落ち着いたベージュトーンとやわらかな木目を組み合わせ、くつろぎやすいリビング空間に仕上げました。
                </p>
                <p>
                  丸みのある家具を中心に選び、圧迫感を抑えながら、やさしく包み込まれるような印象を重視しています。
                </p>
                <p>
                  間接照明のやわらかな光で、リラックスできる上質な時間を演出します。
                </p>
              </div>
            </section>

            <section className="rounded-[24px] border border-line bg-white p-5">
              <h2 className="text-xl font-semibold text-ink">使用アイテム一覧</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {reportItems.map((item) => (
                  <div key={item.name} className="rounded-[18px] bg-warm p-3 text-center">
                    <img src={item.image} alt={item.name} className="aspect-square w-full rounded-[14px] object-cover" />
                    <p className="mt-2 text-xs font-semibold text-ink">{item.name}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="mt-8">
            <h2 className="text-2xl font-semibold text-ink">アイテムごとの選定理由</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {reportItems.map((item) => (
                <article key={item.name} className="rounded-[24px] border border-line bg-white p-4">
                  <img src={item.image} alt={item.name} className="aspect-[4/3] w-full rounded-[18px] object-cover" />
                  <h3 className="mt-4 text-lg font-semibold text-ink">{item.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">{item.reason}</p>
                </article>
              ))}
            </div>
          </section>
        </article>
      </PageSection>
    </AppShell>
  );
}
