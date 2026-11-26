import React, { useState } from 'react';
import { Leaf, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { UserAccount } from '../types';
import { VkUserBasic } from '../utils/vkBridge';
import { FoodBoxLogo } from './FoodBoxLogo';

interface AuthScreenProps {
  vkUser: VkUserBasic | null;
  onComplete: (user: UserAccount) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ vkUser, onComplete }) => {
  const [name, setName] = useState(
    vkUser ? `${vkUser.first_name} ${vkUser.last_name}`.trim() : ''
  );
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const makeInitials = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return fullName.slice(0, 2).toUpperCase() || 'ФБ';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Введите ваше имя (минимум 2 символа)');
      return;
    }

    onComplete({
      id: `user-${Date.now()}`,
      name: trimmed,
      phone: phone.trim() || '+7 (900) 000-00-00',
      avatarInitials: makeInitials(trimmed),
      isVkDemo: false,
      createdAt: new Date().toISOString(),
    });
  };

  const handleQuickVkLogin = () => {
    const vkName = vkUser ? `${vkUser.first_name} ${vkUser.last_name}`.trim() : 'Алексей Поморцев';
    onComplete({
      id: vkUser ? `vk-${vkUser.id}` : `vk-demo-${Date.now()}`,
      name: vkName,
      phone: 'Привязан к VK ID',
      avatarInitials: makeInitials(vkName),
      isVkDemo: true,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="auth-screen">
      <div className="auth-container">
        <div className="auth-hero">
        <div className="brand-badge">
          <Leaf size={14} />
          <span>VK Mini App • Демо-версия</span>
        </div>
        <div className="brand-logo-wrap">
          <FoodBoxLogo size={68} />
        </div>
        <h1 className="auth-title">СеверБокс</h1>
        <p className="auth-subtitle">
          Спасаем свежую еду из пекарен и кофеен со скидкой до 60%. Без установки лишних приложений!
        </p>

        <div className="auth-perks">
          <div className="perk-pill">🥐 Свежая выпечка дня</div>
          <div className="perk-pill">💸 Экономия до 60%</div>
          <div className="perk-pill">🌍 Забота об экологии</div>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-card-header">
          <UserPlus size={18} className="text-vk" />
          <h2>Создание аккаунта</h2>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="field-label">
            <span>Ваше имя *</span>
            <input
              type="text"
              className="vk-input"
              placeholder="Например, Анна Смирнова"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              maxLength={40}
            />
          </label>

          <label className="field-label">
            <span>Телефон (для уведомлений о заказе)</span>
            <input
              type="tel"
              className="vk-input"
              placeholder="+7 (921) 123-45-67"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={20}
            />
          </label>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" className="btn-primary-vk">
            Создать аккаунт и выбрать город
          </button>
        </form>

        <div className="auth-divider">
          <span>или быстрый вход для теста</span>
        </div>

        <button type="button" className="btn-vk-id" onClick={handleQuickVkLogin}>
          <Sparkles size={16} />
          <span>Войти в 1 клик через VK ID (демо)</span>
        </button>

        <div className="auth-footnote">
          <ShieldCheck size={14} />
          <span>Данные хранятся локально в браузере только для демонстрации прототипа.</span>
        </div>
      </div>
      </div>
    </div>
  );
};
