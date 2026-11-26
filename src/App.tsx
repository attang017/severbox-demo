import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  Flame,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Monitor,
  MoreHorizontal,
  Search,
  ShoppingBag,
  Smartphone,
  Star,
  User,
  X,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { BoxDetailModal } from './components/BoxDetailModal';
import { CityModal } from './components/CityModal';
import { FoodBoxLogo } from './components/FoodBoxLogo';
import { MapView } from './components/MapView';
import { OrdersView } from './components/OrdersView';
import { ProfileView } from './components/ProfileView';
import { CATEGORIES, CITIES, DISTRICTS, INITIAL_BOXES } from './data/mockData';
import { BoxCategory, CityInfo, District, FoodBoxItem, Order, UserAccount } from './types';
import {
  fetchVkUserInfo,
  initVkBridge,
  isInsideVkEnv,
  triggerHaptic,
  VkUserBasic,
} from './utils/vkBridge';

type TabKey = 'catalog' | 'map' | 'orders' | 'profile';

const STORAGE_KEYS = {
  user: 'foodbox_demo_user_v3',
  city: 'foodbox_demo_city_v3',
  boxes: 'foodbox_demo_boxes_v3',
  orders: 'foodbox_demo_orders_v3',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const App: React.FC = () => {
  const insideVk = useMemo(() => isInsideVkEnv(), []);
  const [vkUser, setVkUser] = useState<VkUserBasic | null>(null);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop'
  );

  const [user, setUser] = useState<UserAccount | null>(() =>
    readStorage<UserAccount | null>(STORAGE_KEYS.user, null)
  );
  const [cityId, setCityId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.city, null)
  );
  const [boxes, setBoxes] = useState<FoodBoxItem[]>(() =>
    readStorage<FoodBoxItem[]>(STORAGE_KEYS.boxes, INITIAL_BOXES)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, [])
  );

  const [activeTab, setActiveTab] = useState<TabKey>('catalog');
  const [districtFilter, setDistrictFilter] = useState<District>('Все');
  const [categoryFilter, setCategoryFilter] = useState<BoxCategory>('Все');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCityModal, setShowCityModal] = useState(false);
  const [selectedBox, setSelectedBox] = useState<FoodBoxItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    initVkBridge().then(async () => {
      const info = await fetchVkUserInfo();
      if (info) setVkUser(info);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.city, JSON.stringify(cityId));
  }, [cityId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.boxes, JSON.stringify(boxes));
  }, [boxes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const selectedCity = useMemo(
    () => CITIES.find((c) => c.id === cityId) || CITIES[0],
    [cityId]
  );

  const filteredBoxes = useMemo(() => {
    return boxes.filter((box) => {
      if (districtFilter !== 'Все' && box.district !== districtFilter) return false;
      if (categoryFilter !== 'Все' && box.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${box.venueName} ${box.boxTitle} ${box.address} ${box.possibleItems.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [boxes, districtFilter, categoryFilter, searchQuery]);

  const activeOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'active').length,
    [orders]
  );

  const handleConfirmOrder = (box: FoodBoxItem, quantity: number): Order => {
    triggerHaptic('medium');
    const pickupCode = String(Math.floor(1000 + Math.random() * 9000));
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      boxId: box.id,
      venueName: box.venueName,
      address: box.address,
      boxTitle: box.boxTitle,
      logoImage: box.logoImage,
      quantity,
      totalPrice: box.discountPrice * quantity,
      originalTotalPrice: box.originalPrice * quantity,
      pickupWindow: box.pickupWindow,
      pickupCode,
      qrPayload: `SEVERBOX:${box.id}:${pickupCode}:${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      weightKg: box.weightKg,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setBoxes((prev) =>
      prev.map((item) =>
        item.id === box.id
          ? { ...item, remaining: Math.max(0, item.remaining - quantity) }
          : item
      )
    );
    return newOrder;
  };

  const handleCompleteOrder = (orderId: string) => {
    triggerHaptic('light');
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'completed' } : o))
    );
    showToast('Выдача подтверждена! Приятного аппетита');
  };

  const handleResetDemo = () => {
    setBoxes(INITIAL_BOXES);
    setOrders([]);
    setDistrictFilter('Все');
    setCategoryFilter('Все');
    setSearchQuery('');
    showToast('Демо-данные восстановлены в исходное состояние');
  };

  const handleLogout = () => {
    setUser(null);
    setCityId(null);
    setActiveTab('catalog');
  };

  const renderAppContent = () => {
    // Step 1: Account creation
    if (!user) {
      return (
        <AuthScreen
          vkUser={vkUser}
          onComplete={(created) => {
            triggerHaptic('light');
            setUser(created);
            showToast(`Добро пожаловать, ${created.name}!`);
          }}
        />
      );
    }

    // Step 2: City selection onboarding
    if (!cityId) {
      return (
        <CityModal
          selectedCityId={null}
          isOnboarding
          onSelectCity={(city: CityInfo) => {
            triggerHaptic('light');
            setCityId(city.id);
            showToast(`Выбран город: ${city.name}`);
          }}
          onToast={showToast}
        />
      );
    }

    // Main App Interface
    return (
      <div className="vk-app-layout">
        {/* Top VK Mini App Header */}
        <header className="vk-header">
          <div className="vk-header-inner">
            <div className="vk-header-left">
              <FoodBoxLogo size={36} className="vk-header-logo-svg" />
              <div>
                <div className="vk-header-title-row">
                  <span className="vk-header-title">СеверБокс</span>
                  <span className="demo-mini-pill">ДЕМО</span>
                </div>
                <button
                  type="button"
                  className="city-switch-btn"
                  onClick={() => setShowCityModal(true)}
                >
                  <MapPin size={12} />
                  <span>{selectedCity.name}</span>
                  <ChevronDown size={13} />
                </button>
              </div>
            </div>

            {/* Desktop / Wide Navigation Bar */}
            <nav className="vk-top-nav" aria-label="Меню разделов">
              <button
                type="button"
                className={`top-nav-btn ${activeTab === 'catalog' ? 'top-nav-active' : ''}`}
                onClick={() => setActiveTab('catalog')}
              >
                <LayoutGrid size={16} />
                <span>Витрина</span>
              </button>
              <button
                type="button"
                className={`top-nav-btn ${activeTab === 'map' ? 'top-nav-active' : ''}`}
                onClick={() => setActiveTab('map')}
              >
                <MapIcon size={16} />
                <span>Карта</span>
              </button>
              <button
                type="button"
                className={`top-nav-btn ${activeTab === 'orders' ? 'top-nav-active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                <ShoppingBag size={16} />
                <span>Заказы</span>
                {activeOrdersCount > 0 && <span className="top-nav-badge">{activeOrdersCount}</span>}
              </button>
              <button
                type="button"
                className={`top-nav-btn ${activeTab === 'profile' ? 'top-nav-active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <User size={16} />
                <span>Профиль</span>
              </button>
            </nav>

            {!insideVk && (
              <div className="vk-capsule" title="Имитация системной панели VK Mini Apps">
                <button
                  type="button"
                  className="vk-capsule-btn"
                  onClick={() => showToast('Меню VK Mini App (демо-оболочка)')}
                  aria-label="Меню VK"
                >
                  <MoreHorizontal size={16} />
                </button>
                <div className="vk-capsule-divider" />
                <button
                  type="button"
                  className="vk-capsule-btn"
                  onClick={() => showToast('Внутри ВКонтакте эта кнопка сворачивает мини-приложение')}
                  aria-label="Закрыть мини-приложение"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="vk-main-scroll">
          <div className="vk-content-container">
            {activeTab === 'catalog' && (
              <div className="catalog-tab">
                <div className="catalog-toolbar">
                  <div className="catalog-toolbar-top">
                    {/* Search */}
                    <div className="search-box">
                      <Search size={16} className="search-icon" />
                      <input
                        type="text"
                        placeholder="Найти пекарню, кофе или выпечку..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          className="search-clear"
                          onClick={() => setSearchQuery('')}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {/* Dynamic pricing banner */}
                    <div className="promo-strip">
                      <Flame size={16} className="promo-flame" />
                      <span>
                        Вечерние скидки до <strong>62%</strong> — забирайте свежие боксы до закрытия!
                      </span>
                    </div>
                  </div>

                  <div className="catalog-filters-row">
                    {/* District Filter */}
                    <div className="chips-scroll" aria-label="Фильтр по району">
                      {DISTRICTS.map((dist) => (
                        <button
                          key={dist}
                          type="button"
                          className={`filter-chip ${districtFilter === dist ? 'chip-active' : ''}`}
                          onClick={() => setDistrictFilter(dist)}
                        >
                          {dist === 'Все' ? 'Весь город' : dist}
                        </button>
                      ))}
                    </div>

                    {/* Category Filter */}
                    <div className="chips-scroll chips-secondary" aria-label="Категории">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`cat-chip ${categoryFilter === cat ? 'cat-chip-active' : ''}`}
                          onClick={() => setCategoryFilter(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              {/* Venue Cards */}
              {filteredBoxes.length === 0 ? (
                <div className="empty-filter-state">
                  <p>По вашему фильтру боксов не найдено.</p>
                  <button
                    type="button"
                    className="btn-secondary-vk"
                    onClick={() => {
                      setDistrictFilter('Все');
                      setCategoryFilter('Все');
                      setSearchQuery('');
                    }}
                  >
                    Сбросить фильтры
                  </button>
                </div>
              ) : (
                <div className="boxes-grid">
                  {filteredBoxes.map((box) => {
                    const discountPct = Math.round(
                      (1 - box.discountPrice / box.originalPrice) * 100
                    );
                    const soldOut = box.remaining <= 0;

                    return (
                      <article
                        key={box.id}
                        className={`box-card ${soldOut ? 'box-card-soldout' : ''}`}
                        onClick={() => {
                          triggerHaptic('light');
                          setSelectedBox(box);
                        }}
                      >
                        <div
                          className="box-card-cover"
                          style={{ background: box.accentGradient }}
                        >
                          <img
                            src={box.bannerImage}
                            alt={box.venueName}
                            className="box-cover-banner"
                          />
                          <div className="box-cover-scrim" />
                          <div className="box-cover-top">
                            <span className="cover-discount">−{discountPct}%</span>
                            <span className="cover-left">
                              {soldOut ? 'Раскуплено' : `Осталось ${box.remaining} шт.`}
                            </span>
                          </div>
                          {box.emergencyDiscountActive && !soldOut && (
                            <div className="cover-dynamic-tag">
                              <Flame size={12} />
                              <span>Аварийная скидка</span>
                            </div>
                          )}
                          <img
                            src={box.logoImage}
                            alt={`Логотип ${box.venueName}`}
                            className="box-cover-logo"
                          />
                        </div>

                        <div className="box-card-body">
                          <div className="box-card-row1">
                            <span className="box-district-tag">{box.district}</span>
                            <span className="box-rating">
                              <Star size={12} fill="#F59E0B" color="#F59E0B" />
                              {box.rating.toFixed(1)}
                            </span>
                          </div>

                          <h3 className="box-venue-name">{box.venueName}</h3>
                          <div className="box-subtitle">{box.boxTitle}</div>

                          <div className="box-card-footer">
                            <div className="box-pickup">
                              <span>Забрать {box.pickupWindow}</span>
                              <small>{box.address}</small>
                            </div>
                            <div className="box-prices">
                              <span className="price-strike">{box.originalPrice} ₽</span>
                              <span className="price-current">{box.discountPrice} ₽</span>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'map' && (
            <MapView
              boxes={boxes}
              onSelectBox={(b) => {
                triggerHaptic('light');
                setSelectedBox(b);
              }}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              onCompleteOrder={handleCompleteOrder}
              onGoToCatalog={() => setActiveTab('catalog')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={user}
              cityName={selectedCity.name}
              onOpenCityModal={() => setShowCityModal(true)}
              onResetDemo={handleResetDemo}
              onLogout={handleLogout}
            />
          )}
          </div>
        </main>

        {/* Bottom Tabbar */}
        <nav className="vk-tabbar" aria-label="Навигация">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'catalog' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('catalog')}
          >
            <LayoutGrid size={20} />
            <span>Витрина</span>
          </button>

          <button
            type="button"
            className={`tab-btn ${activeTab === 'map' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('map')}
          >
            <MapIcon size={20} />
            <span>Карта</span>
          </button>

          <button
            type="button"
            className={`tab-btn ${activeTab === 'orders' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <div className="tab-icon-wrap">
              <ShoppingBag size={20} />
              {activeOrdersCount > 0 && <span className="tab-badge">{activeOrdersCount}</span>}
            </div>
            <span>Заказы</span>
          </button>

          <button
            type="button"
            className={`tab-btn ${activeTab === 'profile' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={20} />
            <span>Профиль</span>
          </button>
        </nav>

        {/* City Selection Modal */}
        {showCityModal && (
          <CityModal
            selectedCityId={cityId}
            onSelectCity={(city) => {
              setCityId(city.id);
              setShowCityModal(false);
              showToast(`Город изменён: ${city.name}`);
            }}
            onClose={() => setShowCityModal(false)}
            onToast={showToast}
          />
        )}

        {/* Box Detail & Payment Modal */}
        {selectedBox && (
          <BoxDetailModal
            box={selectedBox}
            onClose={() => setSelectedBox(null)}
            onConfirmOrder={handleConfirmOrder}
            onGoToOrders={() => setActiveTab('orders')}
          />
        )}
      </div>
    );
  };

  const isMobileShell = viewMode === 'mobile';

  return (
    <div className={`app-outer ${isMobileShell ? 'desktop-stage' : 'full-stage'}`}>
      <div className="demo-top-banner">
        <div className="demo-banner-left">
          <span className="demo-big-badge">ДЕМО</span>
          <span className="demo-banner-text">
            Демонстрационная версия сервиса «СеверБокс» • г. Северодвинск
          </span>
        </div>

        <div className="view-switcher" role="group" aria-label="Режим просмотра">
          <button
            type="button"
            className={`view-switch-btn ${viewMode === 'desktop' ? 'view-switch-active' : ''}`}
            onClick={() => setViewMode('desktop')}
          >
            <Monitor size={14} />
            <span>Десктоп</span>
          </button>
          <button
            type="button"
            className={`view-switch-btn ${viewMode === 'mobile' ? 'view-switch-active' : ''}`}
            onClick={() => setViewMode('mobile')}
          >
            <Smartphone size={14} />
            <span>Телефон</span>
          </button>
        </div>
      </div>

      <div className={isMobileShell ? 'phone-frame' : 'full-frame'}>
        {isMobileShell && <div className="phone-notch" />}
        {renderAppContent()}
        {toast && <div className="toast-pill">{toast}</div>}
      </div>
    </div>
  );
};

export default App;
