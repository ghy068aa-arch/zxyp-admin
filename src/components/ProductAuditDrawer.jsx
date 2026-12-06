import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ZoomIn,
  EyeOff,
  Factory,
  Sparkles,
  Pin,
  Save
} from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { StatusBadge, ChannelPill } from './StatusBadge';
import {
  CONSTANTS,
  PRODUCT_REJECT_REASONS,
  calcDiscountRate,
  checkPricePromiseWarning,
  mapFurnitureToFactoryCraft,
  formatTime
} from '../utils/constantsHelper';

export function ProductAuditDrawer({ product, onClose, onPreviewImages }) {
  const {
    state,
    approveProduct,
    updateProductFields,
    rejectProduct,
    offlineProduct
  } = useAdmin();

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [form, setForm] = useState(null);
  const [addToSpecial, setAddToSpecial] = useState(false);
  const [pinGallery, setPinGallery] = useState(false);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [checks, setChecks] = useState({ noWatermark: true, specComplete: true, priceValid: true });

  useEffect(() => {
    if (!product) {
      setForm(null);
      return;
    }
    setActivePhotoIdx(0);
    setForm({
      title: product.title || '',
      kind: product.kind || 'furniture',
      category: product.category || '沙发',
      l1: product.l1 || '沙发',
      l2: product.l2 || (CONSTANTS.FURN_TAXONOMY['沙发']?.[0] || ''),
      style: product.style || CONSTANTS.FURN_STYLES[0],
      price: product.price ?? 0,
      origPrice: product.origPrice ?? '',
      unit: product.unit || '件',
      dimensions: product.dimensions || '',
      material: product.material || '',
      status: product.status || CONSTANTS.PRODUCT_STATUS_OPTIONS[0],
      pricePromise: product.pricePromise || CONSTANTS.PRICE_PROMISE_OPTIONS[0],
      district: product.district || CONSTANTS.HANGZHOU_DISTRICTS[2],
      services: Array.isArray(product.services) && product.services.length ? product.services : ['自提'],
      canDisassemble: Boolean(product.canDisassemble),
      canCustom: Boolean(product.canCustom),
      soldOut: Boolean(product.soldOut),
      similarFactoryId: product.similarFactoryId || '',
      spotNote: product.spotNote || ''
    });
    setAddToSpecial(Boolean(product.inHomeSpecial || product.pricePromise === '低于出厂价'));
    setPinGallery(Boolean(product.homeGalleryPinned));
    setRejectMode(false);
    setRejectReason(product.rejectReason || '');
    setChecks({ noWatermark: true, specComplete: true, priceValid: true });
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  const categoryOptions = useMemo(() => {
    if (!form) return [];
    if (form.kind === 'material') return CONSTANTS.MATERIAL_CATEGORIES;
    if (form.kind === 'custom') return CONSTANTS.CUSTOM_CATEGORIES;
    if (form.kind === 'factory') return CONSTANTS.FACTORY_CRAFTS.filter((c) => c !== '全部');
    return Object.keys(CONSTANTS.FURN_TAXONOMY);
  }, [form?.kind]);

  const l2Options = useMemo(() => {
    if (!form || form.kind !== 'furniture') return [];
    return CONSTANTS.FURN_TAXONOMY[form.l1] || [];
  }, [form?.kind, form?.l1]);

  if (!product || !form) return null;

  const images = Array.isArray(product.images) && product.images.length ? product.images : [product.cover];
  const priceWarning = checkPricePromiseWarning({
    price: Number(form.price),
    origPrice: form.origPrice ? Number(form.origPrice) : null,
    pricePromise: form.pricePromise
  });
  const discountRate = calcDiscountRate(Number(form.price), Number(form.origPrice));
  const recommendedCraft = mapFurnitureToFactoryCraft(form.l1);
  const matchedFactories = state.factories.filter((f) => f.craft === recommendedCraft);

  const handleKindChange = (newKind) => {
    if (newKind === 'furniture') {
      const firstL1 = Object.keys(CONSTANTS.FURN_TAXONOMY)[0];
      setForm((prev) => ({
        ...prev,
        kind: newKind,
        l1: firstL1,
        l2: CONSTANTS.FURN_TAXONOMY[firstL1][0],
        category: firstL1
      }));
    } else {
      const opts =
        newKind === 'material'
          ? CONSTANTS.MATERIAL_CATEGORIES
          : newKind === 'custom'
          ? CONSTANTS.CUSTOM_CATEGORIES
          : CONSTANTS.FACTORY_CRAFTS.filter((c) => c !== '全部');
      setForm((prev) => ({
        ...prev,
        kind: newKind,
        category: opts[0] || '',
        l1: '',
        l2: ''
      }));
    }
  };

  const toggleService = (sv) => {
    setForm((prev) => {
      const exists = prev.services.includes(sv);
      if (exists && prev.services.length <= 1) return prev;
      return {
        ...prev,
        services: exists ? prev.services.filter((x) => x !== sv) : [...prev.services, sv]
      };
    });
  };

  const handleToggleSoldOut = (checked) => {
    let autoFactoryId = form.similarFactoryId;
    if (checked && !autoFactoryId) {
      autoFactoryId = matchedFactories[0]?.id || state.factories[0]?.id || '';
    }
    setForm((prev) => ({
      ...prev,
      soldOut: checked,
      similarFactoryId: autoFactoryId
    }));
  };

  const buildPayload = () => ({
    ...form,
    price: Number(form.price) || 0,
    origPrice: form.origPrice ? Number(form.origPrice) : null,
    category: form.kind === 'furniture' ? form.l1 : form.category
  });

  const handleApprove = () => {
    approveProduct(product.id, buildPayload(), {
      addToHomeSpecial: addToSpecial && !form.soldOut,
      pinHomeGallery: pinGallery
    });
    onClose();
  };

  const handleSaveOnly = () => {
    updateProductFields(product.id, buildPayload(), '保存纠偏与售罄配置');
    onClose();
  };

  const handleReject = () => {
    rejectProduct(product.id, rejectReason);
    onClose();
  };

  const appendRejectTag = (tag) => {
    setRejectReason((prev) => {
      if (!prev.trim()) return tag;
      if (prev.includes(tag)) return prev;
      return `${prev}；${tag}`;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`审核商品：${product.title}`}
      onClick={onClose}
    >
      <div
        className="drawer-enter flex h-full w-full max-w-[980px] flex-col bg-white shadow-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-line px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <ChannelPill kind={form.kind} />
              <h2 className="truncate text-base font-semibold text-ink">{product.title}</h2>
              <StatusBadge status={product.auditStatus} mode="product" />
              {form.soldOut && <StatusBadge status="SOLD_OUT" />}
            </div>
            <p className="mt-1 text-xs text-ink-secondary tabular-nums">
              商品编号：{product.id} · 来源：{product.publisherName}（{product.publisherRole}） · 提交：{formatTime(product.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-press rounded-lg p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink"
            aria-label="关闭商品审核抽屉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body - Two columns */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-12">
          {/* 左栏：实拍图与人工核验清单 */}
          <div className="space-y-4 lg:col-span-5">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-panel border border-line bg-canvas">
              <img
                src={images[activePhotoIdx] || images[0]}
                alt={product.title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onPreviewImages?.(images, activePhotoIdx, product.title)}
                className="btn-press absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-ink shadow hover:bg-white"
              >
                <ZoomIn className="h-3.5 w-3.5 text-coral" />
                放大验图
              </button>
              <div className="absolute bottom-2.5 left-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] text-white tabular-nums">
                图 {activePhotoIdx + 1} / {images.length}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {images.map((src, idx) => (
                <button
                  key={src + idx}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`h-14 w-14 overflow-hidden rounded-xl border-2 transition ${
                    idx === activePhotoIdx ? 'border-coral' : 'border-line opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>

            {/* 实拍细节说明 */}
            <div className="rounded-card border border-line bg-[#FAFAFA] p-4 space-y-2">
              <div className="text-xs font-semibold text-ink">10秒原相机实拍与成色细节</div>
              {Array.isArray(product.inspect) && product.inspect.length > 0 ? (
                product.inspect.map((item, idx) => (
                  <div key={idx} className="rounded-lg bg-white p-2.5 text-xs border border-line">
                    <span className="font-semibold text-coral">[{item.label}]</span>{' '}
                    <span className="text-ink-secondary">{item.text}</span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-ink-muted">商家暂未补充多维度实拍明细</div>
              )}
            </div>

            {/* 人工核验勾选 */}
            <div className="rounded-card border border-line bg-white p-4 space-y-2.5">
              <div className="text-xs font-semibold text-ink">审核员核验清单</div>
              {[
                { key: 'noWatermark', label: '图片清晰且无微信号/二维码/第三方水印' },
                { key: 'specComplete', label: '尺寸规格、主材质与杭州区位可落地交付' },
                { key: 'priceValid', label: '标价与卖家价格承诺无明显虚高或误导' }
              ].map((ck) => (
                <label key={ck.key} className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={checks[ck.key]}
                    onChange={(e) => setChecks((p) => ({ ...p, [ck.key]: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#D95358]"
                  />
                  <span>{ck.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 右栏：价格预警 + 在线纠偏 + 售罄工厂导流 */}
          <div className="space-y-4 lg:col-span-7">
            {priceWarning && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#F8E2C2] bg-[#FEF6EB] px-4 py-3 text-xs text-[#B4690E]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <div className="font-semibold">价格承诺逻辑预警</div>
                  <div className="mt-0.5">{priceWarning}</div>
                </div>
              </div>
            )}

            {product.rejectReason && (
              <div className="rounded-xl border border-[#F7D2D4] bg-coral-tint px-4 py-2.5 text-xs text-coral">
                <span className="font-semibold">上次驳回/下架原因：</span>
                {product.rejectReason}
              </div>
            )}

            {/* 价格与承诺 */}
            <section className="rounded-card border border-line bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                  直显价格与价格承诺核验
                </h3>
                {discountRate && (
                  <span className="rounded-full bg-coral-tint px-2.5 py-0.5 text-[11px] font-semibold text-coral tabular-nums">
                    当前约 {discountRate} 折
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">直显标价 (¥)</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs font-semibold text-coral tabular-nums focus:border-coral focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">市场参考价 (¥)</label>
                  <input
                    type="number"
                    value={form.origPrice}
                    onChange={(e) => setForm((p) => ({ ...p, origPrice: e.target.value }))}
                    placeholder="选填"
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink tabular-nums focus:border-coral focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">计价单位</label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">商品状态（单选）</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  >
                    {CONSTANTS.PRODUCT_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">卖家价格承诺（单选）</label>
                  <select
                    value={form.pricePromise}
                    onChange={(e) => setForm((p) => ({ ...p, pricePromise: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  >
                    {CONSTANTS.PRICE_PROMISE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* 频道与一二级分类在线纠偏 */}
            <section className="rounded-card border border-line bg-white p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                频道与类目在线纠偏（自动对齐小程序筛选）
              </h3>

              <div>
                <label className="mb-1 block text-[11px] text-ink-muted">商品标题</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">所属频道</label>
                  <select
                    value={form.kind}
                    onChange={(e) => handleKindChange(e.target.value)}
                    className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  >
                    {CONSTANTS.CHANNELS.map((ch) => (
                      <option key={ch.key} value={ch.key}>
                        {ch.label}
                      </option>
                    ))}
                  </select>
                </div>

                {form.kind === 'furniture' ? (
                  <>
                    <div>
                      <label className="mb-1 block text-[11px] text-ink-muted">家具一级分类</label>
                      <select
                        value={form.l1}
                        onChange={(e) => {
                          const l1 = e.target.value;
                          const subs = CONSTANTS.FURN_TAXONOMY[l1] || [];
                          setForm((p) => ({ ...p, l1, l2: subs[0] || '', category: l1 }));
                        }}
                        className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                      >
                        {categoryOptions.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-ink-muted">家具二级分类</label>
                      <select
                        value={form.l2}
                        onChange={(e) => setForm((p) => ({ ...p, l2: e.target.value }))}
                        className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                      >
                        {l2Options.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <div className="col-span-2">
                    <label className="mb-1 block text-[11px] text-ink-muted">品类 / 工艺分类</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                    >
                      {categoryOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">设计风格</label>
                  <select
                    value={form.style}
                    onChange={(e) => setForm((p) => ({ ...p, style: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  >
                    {CONSTANTS.FURN_STYLES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">杭州所在区县市</label>
                  <select
                    value={form.district}
                    onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  >
                    {CONSTANTS.HANGZHOU_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">尺寸规格</label>
                  <input
                    type="text"
                    value={form.dimensions}
                    onChange={(e) => setForm((p) => ({ ...p, dimensions: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink tabular-nums focus:border-coral focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-ink-muted">主材质</label>
                  <input
                    type="text"
                    value={form.material}
                    onChange={(e) => setForm((p) => ({ ...p, material: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  />
                </div>
              </div>

              {/* 服务方式 + 交付能力 */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-ink-muted">提供服务：</span>
                  {CONSTANTS.SERVICE_OPTIONS.map((sv) => {
                    const active = form.services.includes(sv);
                    return (
                      <button
                        key={sv}
                        type="button"
                        onClick={() => toggleService(sv)}
                        className={`btn-press rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          active
                            ? 'border-coral bg-coral-tint text-coral'
                            : 'border-line bg-white text-ink-secondary'
                        }`}
                      >
                        {sv}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 text-xs text-ink">
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.canDisassemble}
                      onChange={(e) => setForm((p) => ({ ...p, canDisassemble: e.target.checked }))}
                      className="rounded accent-[#D95358]"
                    />
                    可拆装入电梯
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.canCustom}
                      onChange={(e) => setForm((p) => ({ ...p, canCustom: e.target.checked }))}
                      className="rounded accent-[#D95358]"
                    />
                    支持改尺寸
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-ink-muted">现货成色 / 交付补充说明</label>
                <textarea
                  rows={2}
                  value={form.spotNote}
                  onChange={(e) => setForm((p) => ({ ...p, spotNote: e.target.value }))}
                  className="w-full rounded-xl border border-line p-2.5 text-xs text-ink focus:border-coral focus:outline-none"
                />
              </div>
            </section>

            {/* 孤品售罄与工厂导流 */}
            <section className="rounded-card border border-line bg-[#FAFAFA] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={form.soldOut}
                    onChange={(e) => handleToggleSoldOut(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#D95358]"
                  />
                  标记为「已售罄孤品」（小程序自动沉底并展示合作工厂做同款）
                </label>
                {form.kind === 'furniture' && (
                  <span className="text-[11px] text-ink-secondary">
                    自动匹配工艺：<strong className="text-ink">{recommendedCraft}</strong>
                  </span>
                )}
              </div>

              {form.soldOut && (
                <div className="flex items-center gap-2 pt-1">
                  <Factory className="h-4 w-4 shrink-0 text-coral" />
                  <select
                    value={form.similarFactoryId}
                    onChange={(e) => setForm((p) => ({ ...p, similarFactoryId: e.target.value }))}
                    className="flex-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                  >
                    <option value="">自动按品类匹配工艺工厂</option>
                    {state.factories.map((f) => (
                      <option key={f.id} value={f.id}>
                        [{f.craft}] {f.name}（{f.lead}）
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>

            {/* 上架顺手推荐 */}
            {product.auditStatus !== 'OFFLINE' && (
              <section className="flex flex-wrap items-center gap-5 rounded-card border border-line bg-white px-4 py-3 text-xs">
                <label className="flex cursor-pointer items-center gap-1.5 font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={addToSpecial}
                    disabled={form.soldOut}
                    onChange={(e) => setAddToSpecial(e.target.checked)}
                    className="rounded accent-[#D95358]"
                  />
                  <Sparkles className="h-3.5 w-3.5 text-coral" />
                  通过后加入首页「限时特价」精选池
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={pinGallery}
                    onChange={(e) => setPinGallery(e.target.checked)}
                    className="rounded accent-[#D95358]"
                  />
                  <Pin className="h-3.5 w-3.5 text-coral" />
                  首页「甄选好货画廊」置顶
                </label>
              </section>
            )}

            {/* 驳回原因面板 */}
            {rejectMode && (
              <section className="rounded-card border border-[#F7D2D4] bg-coral-tint/60 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-coral">勾选或填写商品驳回理由</div>
                <div className="flex flex-wrap gap-1.5">
                  {PRODUCT_REJECT_REASONS.map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => appendRejectTag(tpl)}
                      className="btn-press rounded-full border border-[#F2C3C5] bg-white px-2.5 py-1 text-[11px] text-ink hover:border-coral hover:text-coral"
                    >
                      + {tpl}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="请输入驳回修改意见..."
                  className="w-full rounded-xl border border-[#F2C3C5] bg-white p-2.5 text-xs text-ink focus:border-coral focus:outline-none"
                />
              </section>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-[#FAFAFA] px-6 py-4">
          <div className="flex items-center gap-2">
            {product.auditStatus === 'APPROVED' ? (
              <button
                type="button"
                onClick={() => {
                  offlineProduct(product.id, rejectReason || '运营手动下架');
                  onClose();
                }}
                className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-gray-50"
              >
                <EyeOff className="h-3.5 w-3.5 text-coral" />
                强制下架
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (rejectMode ? handleReject() : setRejectMode(true))}
                className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#F7D2D4] bg-white px-3.5 py-2 text-xs font-medium text-coral hover:bg-coral-tint"
              >
                <XCircle className="h-3.5 w-3.5" />
                {rejectMode ? '确认驳回修改' : '驳回修改'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-press rounded-xl border border-line bg-white px-4 py-2 text-xs font-medium text-ink-secondary hover:text-ink"
            >
              取消
            </button>
            {product.auditStatus === 'APPROVED' && (
              <button
                type="button"
                onClick={handleSaveOnly}
                className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-gray-300"
              >
                <Save className="h-3.5 w-3.5 text-coral" />
                保存修改
              </button>
            )}
            <button
              type="button"
              onClick={handleApprove}
              className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-coral px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#C6454A]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {product.auditStatus === 'APPROVED' ? '保存并更新推荐位' : '通过并上架小程序'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
