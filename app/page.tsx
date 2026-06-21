import { Camera, Sparkles, WalletCards } from "lucide-react";
import { AppShell, ButtonLink, PageSection, StatusPill } from "@/components/ui";

export default function Home() {
  return (
    <AppShell>
      <PageSection className="grid items-center gap-12 pb-16 pt-8 lg:grid-cols-[1fr_0.92fr]">
        <div>
          <StatusPill tone="green">Living room MVP</StatusPill>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[1.05] text-ink sm:text-7xl">
            あなたの部屋に合う家具を、AIがその場でコーディネート。
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600">
            部屋の写真をアップロードするだけで、実際に購入できる家具から、スタイルと予算に合ったコーディネートを提案します。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/upload">写真をアップロード</ButtonLink>
            <ButtonLink href="/saved" variant="secondary">
              保存済みを見る
            </ButtonLink>
          </div>
          <div className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ["写真から開始", "今の部屋を前提に提案"],
              ["家具を固定", "残したい家具はそのまま"],
              ["SKUで判断", "購入候補と総額を確認"],
            ].map(([title, body]) => (
              <div key={title} className="rounded-[22px] border border-line bg-white/72 p-4">
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="mt-2 text-xs leading-5 text-neutral-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="overflow-hidden rounded-[36px] bg-white shadow-soft">
            <img
              src="https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=1400&q=80"
              alt="KaguFit AI sample living room"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="glass absolute bottom-6 left-6 right-6 rounded-[26px] p-5 shadow-soft">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink">AI提案サンプル</p>
                <p className="mt-1 text-xs text-neutral-500">既存ソファを活かしたジャパンディ構成</p>
              </div>
              <Sparkles className="shrink-0 text-clay" size={24} />
            </div>
          </div>
        </div>
      </PageSection>
      <PageSection className="grid gap-4 pb-20 md:grid-cols-3">
        {[
          [Camera, "写真をアップロード", "客厅写真を登録し、次の画面でプレビューします。"],
          [Sparkles, "AIおすすめを生成", "スタイル、予算、残す家具をもとに3案を作成します。"],
          [WalletCards, "購入判断をサポート", "SKU清单、総額、推荐理由をまとめて確認できます。"],
        ].map(([Icon, title, body]) => (
          <div key={String(title)} className="rounded-[28px] border border-line bg-white p-7">
            <Icon className="text-clay" size={24} />
            <h2 className="mt-5 text-xl font-semibold text-ink">{String(title)}</h2>
            <p className="mt-3 text-sm leading-6 text-neutral-600">{String(body)}</p>
          </div>
        ))}
      </PageSection>
    </AppShell>
  );
}
