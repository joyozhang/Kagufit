"use client";

import { ChevronDown, FileImage, MousePointer2, RefreshCw } from "lucide-react";
import type { MouseEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ActionButton, AppShell, PageSection, StatusPill } from "@/components/ui";
import {
  getResultImageHistory,
  initialResultImageUrl,
  readResultState,
  type ResultImage,
  writeResultState,
} from "@/lib/storage";

type FurnitureArea = {
  id: string;
  name_ja: string;
  name_zh: string;
  category: string;
  area_type: "polygon";
  points: [number, number][];
  description_ja: string;
  actions: string[];
};

type FurnitureMap = {
  template_id: string;
  style: string;
  priority: string;
  original_width: number;
  original_height: number;
  image_url: string;
  furniture: FurnitureArea[];
};

const mapUrl = "/templates/hotel_relax_curved_sofa_001_furniture_map.json";
const fallbackImageUrl = initialResultImageUrl;
const alternativeCategories = new Set(["rug", "sideboard", "sofa"]);

function getAlternativeImages(category?: string) {
  if (!category || !alternativeCategories.has(category)) return [];
  return Array.from(
    { length: 10 },
    (_, index) => `/furniture-alternatives/${category}/${String(index + 1).padStart(2, "0")}.png`,
  );
}

function isPointInPolygon(point: [number, number], polygon: [number, number][]) {
  const [x, y] = point;
  let inside = false;

  for (let current = 0, previous = polygon.length - 1; current < polygon.length; previous = current++) {
    const [currentX, currentY] = polygon[current];
    const [previousX, previousY] = polygon[previous];
    const intersects =
      currentY > y !== previousY > y &&
      x < ((previousX - currentX) * (y - currentY)) / (previousY - currentY) + currentX;

    if (intersects) inside = !inside;
  }

  return inside;
}

function getPolygonArea(polygon: [number, number][]) {
  return Math.abs(
    polygon.reduce((area, point, index) => {
      const nextPoint = polygon[(index + 1) % polygon.length];
      return area + point[0] * nextPoint[1] - nextPoint[0] * point[1];
    }, 0) / 2,
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const [furnitureMap, setFurnitureMap] = useState<FurnitureMap | null>(null);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [openAlternatives, setOpenAlternatives] = useState(true);
  const [selectedAlternatives, setSelectedAlternatives] = useState<Record<string, string>>({});
  const [resultImages, setResultImages] = useState<ResultImage[]>([]);
  const [regeneratedAt, setRegeneratedAt] = useState<string | undefined>();

  useEffect(() => {
    const resultState = readResultState();
    setSelectedAlternatives(resultState.selectedAlternatives);
    setResultImages(getResultImageHistory(resultState));
    setRegeneratedAt(resultState.regeneratedAt);
    fetch(mapUrl)
      .then((response) => response.json())
      .then((data: FurnitureMap) => {
        setFurnitureMap(data);
        setSelectedId(data.furniture[0]?.id);
      })
      .catch(() => {
        setFurnitureMap(null);
      });
  }, []);

  const selectedFurniture = useMemo(
    () => furnitureMap?.furniture.find((item) => item.id === selectedId),
    [furnitureMap, selectedId],
  );
  const alternativeImages = useMemo(
    () => getAlternativeImages(selectedFurniture?.category),
    [selectedFurniture?.category],
  );

  const imageUrl = furnitureMap?.image_url ?? fallbackImageUrl;
  const displayImages = resultImages.length
    ? resultImages
    : [
        {
          id: "fallback-result",
          url: imageUrl,
          label: "最初の提案",
        },
      ];
  const selectedAlternative = selectedFurniture
    ? selectedAlternatives[selectedFurniture.id] ?? selectedAlternatives[selectedFurniture.category]
    : undefined;

  function chooseAlternative(furniture: FurnitureArea, imageUrl: string) {
    const current = readResultState();
    const nextSelections = {
      ...current.selectedAlternatives,
      [furniture.category]: imageUrl,
      [furniture.id]: imageUrl,
    };
    writeResultState({ selectedAlternatives: nextSelections });
    setSelectedAlternatives(nextSelections);
  }

  function regenerateWithSelectedFurniture() {
    writeResultState({
      selectedAlternatives,
      pendingRegeneration: true,
    });
    router.push("/generating");
  }

  function selectFurnitureFromImage(event: MouseEvent<SVGSVGElement>) {
    if (!furnitureMap) return;

    const svg = event.currentTarget;
    const bounds = svg.getBoundingClientRect();
    const point: [number, number] = [
      ((event.clientX - bounds.left) / bounds.width) * furnitureMap.original_width,
      ((event.clientY - bounds.top) / bounds.height) * furnitureMap.original_height,
    ];
    const matchedFurniture = furnitureMap.furniture
      .filter((item) => isPointInPolygon(point, item.points))
      .sort((left, right) => getPolygonArea(left.points) - getPolygonArea(right.points));

    if (matchedFurniture[0]) {
      setSelectedId(matchedFurniture[0].id);
    }
  }

  return (
    <AppShell>
      <PageSection>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-clay">Result</p>
            <h1 className="text-4xl font-semibold leading-tight text-ink sm:text-5xl">生成されたコーディネート</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-neutral-600">
              画像内の家具をクリックすると、右側で対象アイテムと差し替え候補を確認できます。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill tone="green">{furnitureMap?.style ?? "ホテルライク"}</StatusPill>
            <StatusPill>{furnitureMap?.priority ?? "くつろげる空間にしたい"}</StatusPill>
            {regeneratedAt ? <StatusPill tone="dark">再生成済み</StatusPill> : null}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="grid gap-5">
            {displayImages.map((result, index) => (
              <div key={result.id} className="overflow-hidden rounded-[32px] border border-line bg-white shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay">
                      {index === 0 ? "Latest Result" : "Previous Result"}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-ink">{result.label}</h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {index === 0 ? <StatusPill tone="dark">最新</StatusPill> : <StatusPill>比較用</StatusPill>}
                    <Link
                      href={`/reports/${encodeURIComponent(result.id)}`}
                      data-testid={`generate-coordinate-report-${result.id}`}
                      className="focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-neutral-300 hover:bg-warm"
                    >
                      <FileImage size={16} />
                      コーディネート提案生成
                    </Link>
                  </div>
                </div>
                <div className="relative bg-warm">
                  <img src={result.url} alt="Generated interior result" className="block h-auto w-full" />
                  {index === 0 && furnitureMap ? (
                    <svg
                      className="absolute inset-0 h-full w-full cursor-pointer"
                      viewBox={`0 0 ${furnitureMap.original_width} ${furnitureMap.original_height}`}
                      preserveAspectRatio="none"
                      aria-label="Clickable furniture map"
                      onClick={selectFurnitureFromImage}
                    >
                      {furnitureMap.furniture.map((item) => (
                        <polygon
                          key={item.id}
                          data-testid={`furniture-area-${item.id}`}
                          data-furniture-category={item.category}
                          points={item.points.map(([x, y]) => `${x},${y}`).join(" ")}
                          className="pointer-events-none"
                          fill="transparent"
                          stroke="transparent"
                          strokeWidth={0}
                        />
                      ))}
                    </svg>
                  ) : null}
                </div>
              </div>
            ))}
          </section>

          <aside className="max-h-[calc(100vh-48px)] overflow-y-auto overscroll-contain rounded-[32px] border border-line bg-white p-6 shadow-sm xl:sticky xl:top-6 xl:self-start">
            <div className="sticky top-0 z-20 -mx-6 -mt-6 flex items-center gap-3 border-b border-line bg-white/95 px-6 py-5 backdrop-blur">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white">
                <MousePointer2 size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay">Selected Item</p>
                <h2 className="text-2xl font-semibold text-ink">{selectedFurniture?.name_ja ?? "家具を選択"}</h2>
              </div>
              <button
                type="button"
                data-testid="regenerate-with-selected-furniture"
                disabled={!Object.keys(selectedAlternatives).length}
                onClick={regenerateWithSelectedFurniture}
                className="focus-ring ml-auto inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RefreshCw size={15} />
                選択した家具で再生成
              </button>
            </div>

            {selectedFurniture ? (
              <div className="mt-6 space-y-5">
                <div className="rounded-[22px] bg-warm p-5">
                  <p className="text-sm font-semibold text-neutral-500">カテゴリ</p>
                  <p className="mt-1 text-lg font-semibold text-ink">{selectedFurniture.category}</p>
                  <p className="mt-3 text-sm leading-6 text-neutral-600">{selectedFurniture.description_ja}</p>
                </div>

                <button
                  onClick={() => setOpenAlternatives((value) => !value)}
                  className="focus-ring flex w-full items-center justify-between rounded-[20px] border border-line px-4 py-4 text-left font-semibold text-ink hover:border-neutral-300"
                >
                  候補画像
                  <ChevronDown className={openAlternatives ? "rotate-180 transition" : "transition"} size={18} />
                </button>

                {openAlternatives ? (
                  alternativeImages.length ? (
                    <div className="grid gap-3">
                      {alternativeImages.map((imageUrl, index) => (
                        <button
                          key={imageUrl}
                          data-testid={`alternative-${selectedFurniture.id}-${index + 1}`}
                          data-selected={selectedAlternative === imageUrl ? "true" : "false"}
                          onClick={() => chooseAlternative(selectedFurniture, imageUrl)}
                          className={`focus-ring overflow-hidden rounded-[20px] border text-left transition hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-white ${
                            selectedAlternative === imageUrl ? "border-ink bg-white ring-2 ring-ink/10" : "border-line bg-warm"
                          }`}
                        >
                          <img
                            src={imageUrl}
                            alt={`${selectedFurniture.name_ja} candidate ${index + 1}`}
                            className="aspect-[4/3] w-full object-cover"
                          />
                          <div className="p-3">
                            <p className="text-sm font-semibold text-ink">
                              候補 {index + 1}
                              {selectedAlternative === imageUrl ? " / 選択中" : ""}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[20px] border border-dashed border-neutral-300 bg-warm p-5">
                      <p className="text-sm font-semibold text-ink">候補画像は未登録です</p>
                      <p className="mt-2 text-xs leading-5 text-neutral-500">
                        現在はソファ、ラグ、サイドボードの候補画像を表示できます。
                      </p>
                    </div>
                  )
                ) : null}

                <ActionButton
                  className="hidden"
                  data-testid="regenerate-with-selected-furniture"
                  disabled={!Object.keys(selectedAlternatives).length}
                  onClick={regenerateWithSelectedFurniture}
                >
                  <RefreshCw size={16} />
                  選択した家具で再生成
                </ActionButton>
              </div>
            ) : (
              <p className="mt-6 text-sm leading-6 text-neutral-500">
                左側の画像内にある家具エリアをクリックしてください。
              </p>
            )}
          </aside>
        </div>
      </PageSection>
    </AppShell>
  );
}
