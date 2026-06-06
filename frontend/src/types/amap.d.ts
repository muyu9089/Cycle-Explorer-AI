declare global {
  interface Window {
    AMap?: AMapNamespace;
    _AMapSecurityConfig?: {
      securityJsCode?: string;
    };
  }
}

export type AMapLngLat = {
  lng: number;
  lat: number;
};

export type AMapPoi = {
  id?: string;
  name: string;
  address?: string;
  location?: AMapLngLat;
};

type AMapEvent = {
  lnglat?: {
    getLng: () => number;
    getLat: () => number;
  };
};

export type AMapMarker = {
  setMap: (map: AMapMap | null) => void;
  setPosition: (position: [number, number]) => void;
};

export type AMapMap = {
  addControl: (control: unknown) => void;
  destroy: () => void;
  on: (event: string, handler: (event: AMapEvent) => void) => void;
  setCenter: (position: [number, number]) => void;
  setZoom: (zoom: number) => void;
};

type AMapNamespace = {
  Map: new (
    container: string | HTMLElement,
    options: {
      center: [number, number];
      resizeEnable?: boolean;
      viewMode?: string;
      zoom: number;
    }
  ) => AMapMap;
  Marker: new (options: { map?: AMapMap; position: [number, number]; title?: string }) => AMapMarker;
  Scale: new () => unknown;
  ToolBar: new (options?: { position?: string }) => unknown;
  Geolocation: new (options?: {
    buttonOffset?: unknown;
    buttonPosition?: string;
    enableHighAccuracy?: boolean;
    timeout?: number;
  }) => {
    getCurrentPosition: (
      callback: (
        status: "complete" | "error",
        result: { position?: AMapLngLat; message?: string }
      ) => void
    ) => void;
  };
  Pixel: new (x: number, y: number) => unknown;
  PlaceSearch: new (options?: { city?: string; pageSize?: number }) => {
    search: (
      keyword: string,
      callback: (
        status: "complete" | "error" | "no_data",
        result: { poiList?: { pois?: AMapPoi[] }; info?: string }
      ) => void
    ) => void;
  };
  plugin: (plugins: string[], callback: () => void) => void;
};

export {};
