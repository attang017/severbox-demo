import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Star,
  Wallet,
  X,
} from 'lucide-react';
import { FoodBoxItem, Order } from '../types';
import { QrCodeSvg } from './QrCodeSvg';

interface BoxDetailModalProps {
  box: FoodBoxItem;
  onClose: () => void;
  onConfirmOrder: (box: FoodBoxItem, quantity: number) => Order;
  onGoToOrders: () => void;
}

export const BoxDetailModal: React.FC<BoxDetailModalProps> = ({
  box,
  onClose,
  onConfirmOrder,
  onGoToOrders,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [step, setStep] = useState<'details' | 'paying' | 'success'>('details');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const discountPct = Math.round((1 - box.discountPrice / box.originalPrice) * 100);
  const totalPay = box.discountPrice * quantity;
  const totalSaved = (box.originalPrice - box.discountPrice) * quantity;

  const handlePaySbp = () => {
    setStep('paying');
    setTimeout(() => {
      const order = onConfirmOrder(box, quantity);
      setCreatedOrder(order);
      setStep('success');
    }, 850);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="bottom-sheet box-sheet" onClick={(e) => e.stopPropagation()}>
        {step === 'details' && (
          <>
            <div className="box-sheet-hero" style={{ background: box.accentGradient }}>
              <img
                src={box.bannerImage}
                alt={box.venueName}
                className="box-cover-banner"
              />
              <div className="box-cover-scrim" />
              <button className="sheet-float-close" onClick={onClose} aria-label="Закрыть">
                <X size={20} />
              </button>
              <img
                src={box.logoImage}
                alt={`Логотип ${box.venueName}`}
                className="box-sheet-logo"
              />
              <div className="box-sheet-badges">
                <span className="pill-discount">-{discountPct}%</span>
                <span className="pill-district">{box.district}</span>
              </div>
            </div>

            <div className="box-sheet-body">
              <div className="venue-meta-top">
                <span className="venue-type-label">{box.venueType}</span>
                <span className="venue-rating">
                  <Star size={14} fill="#F59E0B" color="#F59E0B" />
                  <strong>{box.rating.toFixed(1)}</strong> ({box.reviewsCount})
                </span>
              </div>

              <h2 className="sheet-venue-name">{box.venueName}</h2>
              <div className="sheet-box-title">{box.boxTitle}</div>

              <div className="info-rows">
                <div className="info-row">
                  <MapPin size={16} className="text-vk" />
                  <span>
                    {box.address} • <strong>{box.walkTime}</strong>
                  </span>
                </div>
                <div className="info-row">
                  <Clock size={16} className="text-eco" />
                  <span>
                    Самовывоз сегодня: <strong>{box.pickupWindow}</strong>
                  </span>
                </div>
              </div>

              {box.emergencyDiscountActive && (
                <div className="dynamic-alert">
                  <Flame size={18} />
                  <div>
                    <strong>Динамическое ценообразование</strong>
                    <p>{box.emergencyDiscountNote}</p>
                  </div>
                </div>
              )}

              <p className="box-description">{box.description}</p>

              <div className="contents-block">
                <div className="contents-title">Что может оказаться внутри:</div>
                <div className="contents-tags">
                  {box.possibleItems.map((item) => (
                    <span key={item} className="content-tag">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="qty-price-bar">
                <div>
                  <div className="qty-label">Количество (осталось {box.remaining} шт.)</div>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="qty-val">{quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => setQuantity((q) => Math.min(box.remaining, q + 1))}
                      disabled={quantity >= box.remaining}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <div className="price-summary">
                  <span className="price-old">{box.originalPrice * quantity} ₽</span>
                  <span className="price-new">{totalPay} ₽</span>
                </div>
              </div>

              <button
                type="button"
                className="btn-eco-pay"
                onClick={handlePaySbp}
                disabled={box.remaining <= 0}
              >
                <Wallet size={18} />
                <span>
                  {box.remaining > 0
                    ? `Оплатить через СБП • ${totalPay} ₽`
                    : 'Боксы закончились'}
                </span>
              </button>
              <div className="pay-hint">
                Вы экономите <strong>{totalSaved} ₽</strong> и спасаете ~{(box.weightKg * quantity).toFixed(1)} кг свежей еды
              </div>
            </div>
          </>
        )}

        {step === 'paying' && (
          <div className="payment-processing">
            <div className="sbp-spinner" />
            <h3>Переход в СБП (демо)...</h3>
            <p>Подтверждаем бронь бокса в «{box.venueName}»</p>
          </div>
        )}

        {step === 'success' && createdOrder && (
          <div className="order-success-view">
            <button className="icon-close-btn success-close" onClick={onClose} aria-label="Закрыть">
              <X size={20} />
            </button>
            <div className="success-icon-wrap">
              <CheckCircle2 size={36} className="text-eco" />
            </div>
            <h2>Бокс забронирован!</h2>
            <p className="success-sub">
              Покажите этот QR-код сотруднику на кассе в <strong>{createdOrder.venueName}</strong>
            </p>

            <div className="qr-ticket-card">
              <QrCodeSvg value={createdOrder.qrPayload} size={156} />
              <div className="pickup-code-row">
                <QrCode size={15} />
                <span>Код выдачи:</span>
                <strong>#{createdOrder.pickupCode}</strong>
              </div>
              <div className="ticket-meta">
                <div>Забрать: {createdOrder.pickupWindow}</div>
                <div>Адрес: {createdOrder.address}</div>
              </div>
            </div>

            <div className="success-actions">
              <button
                type="button"
                className="btn-primary-vk"
                onClick={() => {
                  onClose();
                  onGoToOrders();
                }}
              >
                Перейти в «Мои заказы»
              </button>
              <button type="button" className="btn-secondary-vk" onClick={onClose}>
                Вернуться к витрине
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
