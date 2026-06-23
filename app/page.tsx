import { Camera, Heart, Leaf, Sparkles } from "lucide-react";
import { AppShell, ButtonLink, PageSection, StatusPill } from "@/components/ui";

export default function Home() {
  return (
    <AppShell>
      <PageSection className="grid items-center gap-12 pb-16 pt-8 lg:grid-cols-[1fr_0.92fr]">
        <div>
          <StatusPill tone="green">AI Interior Companion</StatusPill>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[1.05] text-ink sm:text-7xl">
            暮らしの空気まで整える、AIインテリア提案。
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600">
            部屋の写真から、光・余白・素材感・過ごし方を読み取り、毎日の時間が少し心地よくなる空間づくりを提案します。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/upload">写真からはじめる</ButtonLink>
          </div>
          <div className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ["今の部屋から", "暮らしの背景を残して整える"],
              ["気分を言葉に", "好きな雰囲気を自然に反映"],
              ["提案を育てる", "気に入った方向性を残して再編集"],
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
              alt="Harmonia AI sample room"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="glass absolute bottom-6 left-6 right-6 rounded-[26px] p-5 shadow-soft">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink">Calm Evening</p>
                <p className="mt-1 text-xs text-neutral-500">夕方にくつろげる、静かな余白のある部屋へ</p>
              </div>
              <Sparkles className="shrink-0 text-clay" size={24} />
            </div>
          </div>
        </div>
      </PageSection>
      <PageSection className="grid gap-4 pb-20 md:grid-cols-3">
        {[
          [Camera, "部屋の空気を読み取る", "写真から明るさ、広がり、今ある雰囲気を捉えます。"],
          [Leaf, "暮らしに合わせて整える", "くつろぎ、家族時間、集中時間など、過ごし方に寄り添います。"],
          [Heart, "心地よい方向を残せる", "好きな提案を保存し、少しずつ理想の部屋に近づけます。"],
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
