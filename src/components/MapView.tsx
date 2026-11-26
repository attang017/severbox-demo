import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Clock, LocateFixed, MapPin, Navigation } from 'lucide-react';
import { FoodBoxItem } from '../types';

interface MapViewProps {
  boxes: FoodBoxItem[];
  onSelectBox: (box: FoodBoxItem) => void;
}

const SEVERODVINSK_CENTER: [number, number] = [64.563, 39.805];

export const MapView: React.FC<MapViewProps> = ({ boxes, onSelectBox }) => {
  const [activeId, setActiveId] = useState<string>(boxes[0]?.id ?? '');
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  const selectedBox = boxes.find((b) => b.id === activeId) || boxes[0];

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: SEVERODVINSK_CENTER,
      zoom: 12,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    mapRef.current = map;

    if (boxes.length > 0) {
      const bounds = L.latLngBounds(boxes.map((b) => b.coords));
      map.fitBounds(bounds, { padding: [36, 36] });
    }

    const timer = setTimeout(() => map.invalidateSize(), 150);
    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
          })
        : null;
    if (resizeObserver && mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    boxes.forEach((box) => {
      const isActive = box.id === selectedBox?.id;
      const soldOut = box.remaining <= 0;

      const iconHtml = `
        <div class="osm-pin ${isActive ? 'osm-pin-active' : ''} ${soldOut ? 'osm-pin-soldout' : ''}">
          <img src="${box.logoImage}" alt="" class="osm-pin-logo" />
          <span class="osm-pin-price">${soldOut ? '0 шт' : `${box.discountPrice} ₽`}</span>
        </div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: 'osm-pin-wrapper',
        iconSize: [96, 34],
        iconAnchor: [48, 17],
      });

      const marker = L.marker(box.coords, {
        icon,
        zIndexOffset: isActive ? 500 : 100,
      }).addTo(map);

      marker.on('click', () => {
        setActiveId(box.id);
        map.panTo(box.coords, { animate: true });
      });

      markersRef.current[box.id] = marker;
    });
  }, [boxes, selectedBox?.id]);

  const handleFocusVenue = (box: FoodBoxItem) => {
    setActiveId(box.id);
    if (mapRef.current) {
      mapRef.current.setView(box.coords, 14, { animate: true });
    }
  };

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map || boxes.length === 0) return;
    const bounds = L.latLngBounds(boxes.map((b) => b.coords));
    map.fitBounds(bounds, { padding: [36, 36], animate: true });
  };

  return (
    <div className="map-tab">
      <div className="map-header-info">
        <div className="map-header-left">
          <Navigation size={15} className="text-vk" />
          <span>Карта Северодвинска • {boxes.length} заведений</span>
        </div>
        <button type="button" className="map-fit-btn" onClick={handleFitAll}>
          <LocateFixed size={13} />
          <span>Весь город</span>
        </button>
      </div>

      <div className="map-workspace">
        {/* Desktop sidebar list of venues */}
        <div className="map-desktop-sidebar">
          {boxes.map((box) => {
            const isActive = box.id === selectedBox?.id;
            return (
              <div
                key={box.id}
                className={`map-sidebar-item ${isActive ? 'map-sidebar-item-active' : ''}`}
                onClick={() => handleFocusVenue(box)}
              >
                <img src={box.logoImage} alt={box.venueName} className="map-preview-logo" />
                <div className="map-preview-body">
                  <div className="map-preview-top">
                    <span className="map-preview-district">{box.district}</span>
                    <span className="map-preview-left">
                      {box.remaining > 0 ? `Осталось ${box.remaining} шт.` : 'Раскуплено'}
                    </span>
                  </div>
                  <div className="map-preview-venue">{box.venueName}</div>
                  <div className="map-preview-meta">
                    <span>
                      <MapPin size={12} /> {box.address}
                    </span>
                    <span>
                      <Clock size={12} /> {box.pickupWindow}
                    </span>
                  </div>
                </div>
                <div className="map-sidebar-actions">
                  <div className="map-preview-price">
                    <span className="old-p">{box.originalPrice} ₽</span>
                    <span className="new-p">{box.discountPrice} ₽</span>
                  </div>
                  <button
                    type="button"
                    className="map-open-box-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBox(box);
                    }}
                  >
                    Открыть
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Map container */}
        <div className="real-map-wrap">
          <div ref={mapContainerRef} className="leaflet-map-container" />
        </div>
      </div>

      {/* Mobile-only bottom preview card */}
      {selectedBox && (
        <div className="map-preview-card map-mobile-preview" onClick={() => onSelectBox(selectedBox)}>
          <img
            src={selectedBox.logoImage}
            alt={selectedBox.venueName}
            className="map-preview-logo"
          />
          <div className="map-preview-body">
            <div className="map-preview-top">
              <span className="map-preview-district">{selectedBox.district}</span>
              <span className="map-preview-left">
                {selectedBox.remaining > 0
                  ? `Осталось ${selectedBox.remaining} шт.`
                  : 'Раскуплено'}
              </span>
            </div>
            <div className="map-preview-venue">{selectedBox.venueName}</div>
            <div className="map-preview-meta">
              <span>
                <MapPin size={12} /> {selectedBox.address}
              </span>
              <span>
                <Clock size={12} /> {selectedBox.pickupWindow}
              </span>
            </div>
          </div>
          <div className="map-preview-price">
            <span className="old-p">{selectedBox.originalPrice} ₽</span>
            <span className="new-p">{selectedBox.discountPrice} ₽</span>
          </div>
        </div>
      )}
    </div>
  );
};
