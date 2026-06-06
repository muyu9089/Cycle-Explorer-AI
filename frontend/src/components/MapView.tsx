"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import type { AMapMap, AMapMarker, AMapPoi } from "@/types/amap";

type SelectedPoint = {
  address?: string;
  lat: number;
  lng: number;
  name: string;
  source: "定位" | "搜索" | "地图点击" | "示例";
};

type LoadState = "idle" | "loading" | "ready" | "mock" | "error";

const DEFAULT_CENTER: [number, number] = [121.4737, 31.2304];
const AMAP_SCRIPT_ID = "amap-js-api";
const MOCK_POINTS: SelectedPoint[] = [
  {
    name: "世纪公园",
    address: "上海市浦东新区锦绣路",
    lng: 121.5506,
    lat: 31.2166,
    source: "示例"
  },
  {
    name: "滨江骑行起点",
    address: "上海市徐汇区龙腾大道",
    lng: 121.4581,
    lat: 31.179,
    source: "示例"
  },
  {
    name: "共青森林公园",
    address: "上海市杨浦区军工路",
    lng: 121.5502,
    lat: 31.3215,
    source: "示例"
  }
];

function formatCoordinate(value: number) {
  return value.toFixed(6);
}

function mapPoiToPoint(poi: AMapPoi): SelectedPoint | null {
  if (!poi.location) {
    return null;
  }

  return {
    address: poi.address,
    lat: poi.location.lat,
    lng: poi.location.lng,
    name: poi.name,
    source: "搜索"
  };
}

export function MapView() {
  const apiKey = process.env.NEXT_PUBLIC_AMAP_JS_API_KEY;
  const securityJsCode = process.env.NEXT_PUBLIC_AMAP_SECURITY_JS_CODE;
  const containerId = useMemo(() => "cycle-map-view", []);
  const mapRef = useRef<AMapMap | null>(null);
  const markerRef = useRef<AMapMarker | null>(null);

  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [message, setMessage] = useState("等待地图初始化");
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SelectedPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<SelectedPoint>({
    name: "上海市中心",
    address: "默认演示中心点",
    lng: DEFAULT_CENTER[0],
    lat: DEFAULT_CENTER[1],
    source: "示例"
  });

  useEffect(() => {
    if (!apiKey) {
      setLoadState("mock");
      setMessage("未配置高德 JS API Key，当前使用 mock 地图演示选点流程");
      setSearchResults(MOCK_POINTS);
      return;
    }

    let isMounted = true;
    setLoadState("loading");
    setMessage("正在加载高德地图");

    if (securityJsCode) {
      window._AMapSecurityConfig = { securityJsCode };
    }

    const existingScript = document.getElementById(AMAP_SCRIPT_ID) as HTMLScriptElement | null;

    const bootMap = () => {
      if (!isMounted || !window.AMap) {
        return;
      }

      const map = new window.AMap.Map(containerId, {
        center: DEFAULT_CENTER,
        resizeEnable: true,
        viewMode: "2D",
        zoom: 12
      });

      map.addControl(new window.AMap.Scale());
      map.addControl(new window.AMap.ToolBar({ position: "RB" }));
      map.on("click", (event) => {
        if (!event.lnglat) {
          return;
        }

        updatePoint({
          lat: event.lnglat.getLat(),
          lng: event.lnglat.getLng(),
          name: "地图选点",
          source: "地图点击"
        });
      });

      mapRef.current = map;
      setLoadState("ready");
      setMessage("地图已就绪，可定位、搜索或点击地图选点");
    };

    if (window.AMap) {
      bootMap();
    } else if (existingScript) {
      existingScript.addEventListener("load", bootMap, { once: true });
    } else {
      const script = document.createElement("script");
      script.id = AMAP_SCRIPT_ID;
      script.src = `https://webapi.amap.com/maps?v=2.0&key=${apiKey}&plugin=AMap.Scale,AMap.ToolBar,AMap.Geolocation,AMap.PlaceSearch`;
      script.async = true;
      script.onload = bootMap;
      script.onerror = () => {
        if (!isMounted) {
          return;
        }
        setLoadState("error");
        setMessage("高德地图加载失败，请检查 Key、网络或安全密钥配置");
      };
      document.head.appendChild(script);
    }

    return () => {
      isMounted = false;
      markerRef.current?.setMap(null);
      mapRef.current?.destroy();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [apiKey, containerId, securityJsCode]);

  function updatePoint(point: SelectedPoint) {
    setSelectedPoint(point);
    setMessage(`${point.source}已更新起点：${point.name}`);

    if (!mapRef.current || !window.AMap) {
      return;
    }

    const position: [number, number] = [point.lng, point.lat];
    mapRef.current.setCenter(position);
    mapRef.current.setZoom(14);

    if (!markerRef.current) {
      markerRef.current = new window.AMap.Marker({
        map: mapRef.current,
        position,
        title: point.name
      });
    } else {
      markerRef.current.setPosition(position);
    }
  }

  function handleLocate() {
    if (!window.AMap || !mapRef.current) {
      setMessage("mock 模式下无法调用高德定位，请通过搜索示例或地图区域选点");
      return;
    }

    setMessage("正在请求定位权限");
    window.AMap.plugin(["AMap.Geolocation"], () => {
      const currentAMap = window.AMap;
      if (!currentAMap) {
        return;
      }

      const geolocation = new currentAMap.Geolocation({
        buttonOffset: new currentAMap.Pixel(12, 12),
        buttonPosition: "RB",
        enableHighAccuracy: true,
        timeout: 8000
      });
      mapRef.current?.addControl(geolocation);
      geolocation.getCurrentPosition((status, result) => {
        if (status === "complete" && result.position) {
          updatePoint({
            lat: result.position.lat,
            lng: result.position.lng,
            name: "当前位置",
            source: "定位"
          });
          return;
        }

        setMessage(result.message ?? "定位失败，请搜索地点或点击地图手动选点");
      });
    });
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = query.trim();
    if (!keyword) {
      setMessage("请输入地点关键词");
      return;
    }

    if (!window.AMap || loadState !== "ready") {
      const results = MOCK_POINTS.filter((point) =>
        `${point.name}${point.address ?? ""}`.toLowerCase().includes(keyword.toLowerCase())
      );
      setSearchResults(results.length > 0 ? results : MOCK_POINTS);
      setMessage(results.length > 0 ? "已返回 mock 搜索结果" : "未找到匹配示例，显示可选示例点");
      return;
    }

    setMessage("正在搜索地点");
    window.AMap.plugin(["AMap.PlaceSearch"], () => {
      const currentAMap = window.AMap;
      if (!currentAMap) {
        return;
      }

      const placeSearch = new currentAMap.PlaceSearch({ city: "全国", pageSize: 5 });
      placeSearch.search(keyword, (status, result) => {
        if (status !== "complete" || !result.poiList?.pois?.length) {
          setSearchResults([]);
          setMessage(result.info ?? "未找到地点，请换一个关键词");
          return;
        }

        const points = result.poiList.pois.map(mapPoiToPoint).filter((point): point is SelectedPoint => Boolean(point));
        setSearchResults(points);
        setMessage(`找到 ${points.length} 个候选地点`);
      });
    });
  }

  function handleMockMapClick(event: MouseEvent<HTMLButtonElement>) {
    if (loadState !== "mock") {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    updatePoint({
      lat: DEFAULT_CENTER[1] + (0.5 - y) * 0.18,
      lng: DEFAULT_CENTER[0] + (x - 0.5) * 0.22,
      name: "mock 地图选点",
      source: "地图点击"
    });
  }

  return (
    <section className="grid min-h-[calc(100vh-88px)] gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="relative min-h-[520px] overflow-hidden rounded border border-stone-300 bg-stone-200">
        <div id={containerId} className="absolute inset-0" aria-label="高德地图视图" />
        {loadState === "mock" ? (
          <button
            type="button"
            onClick={handleMockMapClick}
            className="absolute inset-0 h-full w-full cursor-crosshair overflow-hidden bg-[#dbe7dc] text-left"
            aria-label="mock 地图，点击选择起点"
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,32,27,0.08)_1px,transparent_1px),linear-gradient(0deg,rgba(23,32,27,0.08)_1px,transparent_1px)] bg-[size:48px_48px]" />
            <div className="absolute left-[18%] top-[30%] h-24 w-[70%] -rotate-12 rounded-full border-8 border-[#9fb7aa]" />
            <div className="absolute left-[8%] top-[62%] h-20 w-[78%] rotate-6 rounded-full border-8 border-[#91a99c]" />
            <div
              className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-emerald-700 shadow-lg"
              style={{
                left: `${50 + ((selectedPoint.lng - DEFAULT_CENTER[0]) / 0.22) * 100}%`,
                top: `${50 - ((selectedPoint.lat - DEFAULT_CENTER[1]) / 0.18) * 100}%`
              }}
            />
          </button>
        ) : null}
        <div className="absolute left-4 top-4 rounded border border-white/70 bg-white/90 px-3 py-2 text-sm font-medium text-stone-800 shadow-sm">
          {message}
        </div>
      </div>

      <aside className="flex flex-col gap-4 rounded border border-stone-300 bg-white p-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase text-emerald-700">REQ-002</p>
          <h1 className="mt-1 text-2xl font-semibold text-stone-950">地图起点选择</h1>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            使用高德地图展示、定位、搜索和点击选点。内部坐标以 GCJ-02 保存。
          </p>
        </div>

        <button
          type="button"
          onClick={handleLocate}
          className="h-11 rounded bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          自动定位
        </button>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 rounded border border-stone-300 px-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
            placeholder="搜索城市、公园或道路"
            type="search"
          />
          <button
            type="submit"
            className="h-11 rounded border border-stone-900 px-4 text-sm font-semibold text-stone-950 transition hover:bg-stone-950 hover:text-white"
          >
            搜索
          </button>
        </form>

        <div className="rounded border border-stone-200 bg-stone-50 p-3">
          <p className="text-xs font-semibold text-stone-500">当前起点</p>
          <h2 className="mt-2 text-lg font-semibold text-stone-950">{selectedPoint.name}</h2>
          {selectedPoint.address ? <p className="mt-1 text-sm text-stone-600">{selectedPoint.address}</p> : null}
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-stone-500">经度</dt>
              <dd className="font-mono text-stone-900">{formatCoordinate(selectedPoint.lng)}</dd>
            </div>
            <div>
              <dt className="text-stone-500">纬度</dt>
              <dd className="font-mono text-stone-900">{formatCoordinate(selectedPoint.lat)}</dd>
            </div>
          </dl>
        </div>

        <div className="min-h-0">
          <p className="mb-2 text-sm font-semibold text-stone-900">搜索结果</p>
          <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
            {searchResults.length > 0 ? (
              searchResults.map((point) => (
                <button
                  key={`${point.name}-${point.lng}-${point.lat}`}
                  type="button"
                  onClick={() => updatePoint(point)}
                  className="rounded border border-stone-200 px-3 py-2 text-left transition hover:border-emerald-700 hover:bg-emerald-50"
                >
                  <span className="block text-sm font-semibold text-stone-950">{point.name}</span>
                  <span className="mt-1 block text-xs text-stone-500">{point.address ?? "无详细地址"}</span>
                </button>
              ))
            ) : (
              <p className="rounded border border-dashed border-stone-300 p-3 text-sm text-stone-500">
                暂无搜索结果，可输入关键词或直接点击地图。
              </p>
            )}
          </div>
        </div>
      </aside>
    </section>
  );
}
