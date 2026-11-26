import React, { useState } from 'react';
import { Check, Leaf, QrCode, ShoppingBag, Sparkles } from 'lucide-react';
import { Order } from '../types';
import { QrCodeSvg } from './QrCodeSvg';

interface OrdersViewProps {
  orders: Order[];
  onCompleteOrder: (orderId: string) => void;
  onGoToCatalog: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onCompleteOrder,
  onGoToCatalog,
}) => {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    orders.find((o) => o.status === 'active')?.id ?? null
  );

  const totalSavedRub = orders.reduce(
    (sum, o) => sum + (o.originalTotalPrice - o.totalPrice),
    0
  );
  const totalRescuedKg = orders.reduce((sum, o) => sum + o.weightKg * o.quantity, 0);

  return (
    <div className="orders-tab">
      <div className="eco-impact-banner">
        <div className="eco-impact-header">
          <Leaf size={18} />
          <span>Ваш личный эковклад в Северодвинске</span>
        </div>
        <div className="eco-metrics-grid">
          <div className="eco-metric">
            <strong>{totalRescuedKg.toFixed(1)} кг</strong>
            <span>спасено еды</span>
          </div>
          <div className="eco-metric">
            <strong>{totalSavedRub} ₽</strong>
            <span>сэкономлено</span>
          </div>
          <div className="eco-metric">
            <strong>{orders.length}</strong>
            <span>заказов</span>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <ShoppingBag size={32} />
          </div>
          <h3>Пока нет активных заказов</h3>
          <p>
            Выберите любой сюрприз-бокс на витрине, оплатите через СБП и заберите его со скидкой!
          </p>
          <button type="button" className="btn-primary-vk" onClick={onGoToCatalog}>
            Перейти к витрине боксов
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const isActive = order.status === 'active';

            return (
              <div key={order.id} className="order-card">
                <div
                  className="order-card-head"
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                >
                  <img src={order.logoImage} alt={order.venueName} className="order-logo" />
                  <div className="order-info">
                    <div className="order-status-row">
                      <span className={`order-badge ${isActive ? 'badge-active' : 'badge-done'}`}>
                        {isActive ? 'Ждёт получения' : 'Получен'}
                      </span>
                      <span className="order-code">#{order.pickupCode}</span>
                    </div>
                    <div className="order-venue">{order.venueName}</div>
                    <div className="order-sub">
                      {order.quantity} шт. • {order.totalPrice} ₽ • забрать {order.pickupWindow}
                    </div>
                  </div>
                  <button type="button" className="qr-toggle-btn" aria-label="Показать QR">
                    <QrCode size={18} />
                  </button>
                </div>

                {isExpanded && (
                  <div className="order-qr-drawer">
                    <div className="order-address-line">Адрес: {order.address}</div>
                    {isActive ? (
                      <>
                        <div className="qr-center-box">
                          <QrCodeSvg value={order.qrPayload} size={148} />
                          <div className="pickup-code-pill">Код на кассе: #{order.pickupCode}</div>
                        </div>
                        <button
                          type="button"
                          className="btn-confirm-pickup"
                          onClick={() => onCompleteOrder(order.id)}
                        >
                          <Check size={16} />
                          <span>Симуляция кассира: подтвердить выдачу</span>
                        </button>
                      </>
                    ) : (
                      <div className="order-done-note">
                        <Sparkles size={16} />
                        <span>Бокс успешно получен! Вы предотвратили списание { (order.weightKg * order.quantity).toFixed(1) } кг еды.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
