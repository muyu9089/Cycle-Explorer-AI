import { MapView } from "@/components/MapView";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f7f4]">
      <header className="flex h-16 items-center justify-between border-b border-stone-300 bg-white px-4">
        <div>
          <p className="text-xs font-semibold uppercase text-emerald-700">Cycle Explorer AI</p>
          <p className="text-sm text-stone-600">AI route exploration from validated map-road segments</p>
        </div>
        <div className="hidden text-sm font-medium text-stone-700 sm:block">REQ-002 地图接入</div>
      </header>
      <MapView />
    </main>
  );
}
