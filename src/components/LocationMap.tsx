import React, { useMemo } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface LocationMapProps {
  latStr: string;
  lngStr: string;
  label: string;
  address: string;
}

export function LocationMap({ latStr, lngStr, label, address }: LocationMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const position = useMemo(() => {
    const parsedLat = Number.parseFloat(latStr);
    const parsedLng = Number.parseFloat(lngStr);
    return {
      lat: Number.isFinite(parsedLat) ? parsedLat : 34.0837,
      lng: Number.isFinite(parsedLng) ? parsedLng : 74.7973,
    };
  }, [latStr, lngStr]);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${position.lat},${position.lng}`
  )}`;

  if (apiKey && apiKey.trim().length > 0) {
    return (
      <div className="w-full h-[380px] border border-[#C8A45D]/30 bg-[#EFE9DA] overflow-hidden relative">
        <APIProvider apiKey={apiKey.trim()} libraries={['marker']}>
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={position}
            center={position}
            defaultZoom={13}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <AdvancedMarker position={position} title={label}>
              <Pin background="#641E2B" borderColor="#C8A45D" glyphColor="#F8F4EA" />
            </AdvancedMarker>
          </GoogleMap>
        </APIProvider>
      </div>
    );
  }

  return (
    <div className="w-full h-[380px] border border-[#C8A45D]/30 bg-[#EFE9DA] flex flex-col justify-between p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#641E2B] tracking-wider mb-2">
            Configured Business Location
          </p>
          <h3 className="font-serif text-2xl text-[#171717]">{label}</h3>
          <p className="text-sm text-[#171717]/75 mt-1">{address}</p>
        </div>
        <div className="w-11 h-11 flex items-center justify-center bg-[#641E2B] text-[#F8F4EA] shrink-0">
          <MapPin className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div className="border-t border-[#171717]/10 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-[#171717]/70 tabular-nums">
          Coordinates: {position.lat.toFixed(4)}° N, {position.lng.toFixed(4)}° E
          <span className="block mt-1 text-[#171717]/60">
            Coordinates &amp; location label can be updated anytime in Admin Settings.
          </span>
        </div>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#641E2B] text-[#F8F4EA] text-sm font-medium hover:bg-[#4B141E] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
