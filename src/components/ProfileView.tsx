import React from 'react';
import {
  ChevronRight,
  LogOut,
  MapPin,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { UserAccount } from '../types';

interface ProfileViewProps {
  user: UserAccount;
  cityName: string;
  onOpenCityModal: () => void;
  onResetDemo: () => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  cityName,
  onOpenCityModal,
  onResetDemo,
  onLogout,
}) => {
  return (
    <div className="profile-tab">
      <div className="profile-grid">
        <div className="profile-card">
          <div className="profile-avatar">{user.avatarInitials}</div>
          <div className="profile-info">
            <h3>{user.name}</h3>
            <div className="profile-phone">{user.phone}</div>
            <div className="profile-badge">
              <UserCheck size={13} />
              <span>{user.isVkDemo ? 'Аккаунт VK ID (демо)' : 'Локальный аккаунт (демо)'}</span>
            </div>
          </div>
        </div>

        <div className="profile-actions-col">
          <div className="profile-menu-card">
            <button type="button" className="menu-row" onClick={onOpenCityModal}>
              <div className="menu-row-left">
                <MapPin size={18} className="text-vk" />
                <div>
                  <div className="menu-row-title">Город</div>
                  <div className="menu-row-sub">{cityName}</div>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted" />
            </button>
          </div>

          <div className="profile-menu-card">
            <button type="button" className="menu-row" onClick={onResetDemo}>
              <div className="menu-row-left">
                <RotateCcw size={18} className="text-muted" />
                <div>
                  <div className="menu-row-title">Сбросить остатки и заказы</div>
                  <div className="menu-row-sub">Вернуть исходные данные для нового показа</div>
                </div>
              </div>
            </button>

            <button type="button" className="menu-row danger-row" onClick={onLogout}>
              <div className="menu-row-left">
                <LogOut size={18} />
                <div>
                  <div className="menu-row-title">Выйти из аккаунта</div>
                  <div className="menu-row-sub">Проверить экран создания аккаунта заново</div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="demo-about-footer">
        <strong>СеверБокс • Демо VK Mini App</strong>
        <span>г. Северодвинск</span>
      </div>
    </div>
  );
};
