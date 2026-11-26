import React from 'react';
import { CheckCircle2, Lock, MapPin, X } from 'lucide-react';
import { CITIES } from '../data/mockData';
import { CityInfo } from '../types';

interface CityModalProps {
  selectedCityId: string | null;
  isOnboarding?: boolean;
  onSelectCity: (city: CityInfo) => void;
  onClose?: () => void;
  onToast: (msg: string) => void;
}

export const CityModal: React.FC<CityModalProps> = ({
  selectedCityId,
  isOnboarding = false,
  onSelectCity,
  onClose,
  onToast,
}) => {
  return (
    <div className={isOnboarding ? 'city-onboarding' : 'modal-backdrop'} onClick={!isOnboarding ? onClose : undefined}>
      <div
        className={isOnboarding ? 'city-onboarding-card' : 'bottom-sheet'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <div>
            <h2 className="sheet-title">Выберите город</h2>
          </div>
          {!isOnboarding && onClose && (
            <button className="icon-close-btn" onClick={onClose} aria-label="Закрыть">
              <X size={20} />
            </button>
          )}
        </div>

        <div className="city-list" style={{ marginTop: 14 }}>
          {CITIES.map((city) => {
            const isSelected = city.id === selectedCityId;

            return (
              <div
                key={city.id}
                className={`city-item ${city.available ? 'city-available' : 'city-disabled'} ${
                  isSelected ? 'city-selected' : ''
                }`}
                onClick={() => {
                  if (city.available) {
                    onSelectCity(city);
                  } else {
                    onToast(`${city.name} пока недоступен в демо-версии`);
                  }
                }}
              >
                <div className="city-item-left">
                  <div className={`city-icon ${city.available ? 'city-icon-active' : ''}`}>
                    {city.available ? <MapPin size={18} /> : <Lock size={16} />}
                  </div>
                  <div>
                    <div className="city-name-row">
                      <span className="city-name">{city.name}</span>
                    </div>
                    <div className="city-meta">{city.region}</div>
                  </div>
                </div>

                <div className="city-item-right">
                  {city.available && isSelected && (
                    <CheckCircle2 size={22} className="text-eco" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
