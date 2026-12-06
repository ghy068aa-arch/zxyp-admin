import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Ban,
  RotateCw,
  MapPin,
  Phone,
  MessageSquare,
  ZoomIn,
  Factory,
  BadgeCheck,
  Store
} from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { StatusBadge, RolePill, ChannelPill } from './StatusBadge';
import { CONSTANTS, MERCHANT_REJECT_REASONS, formatTime } from '../utils/constantsHelper';

export function MerchantAuditDrawer({ merchant, onClose, onPreviewImages }) {
  const { state, approveMerchant, rejectMerchant, toggleSuspendMerchant } = useAdmin();
  const [verifiedBadge, setVerifiedBadge] = useState(true);
  const [allowedChannels, setAllowedChannels] = useState(['furniture']);
  const [boundBrandId, setBoundBrandId] = useState('');
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [offlineOnSuspend, setOfflineOnSuspend] = useState(true);

  useEffect(() => {
    if (!merchant) return;
    setVerifiedBadge(merchant.auditStatus === 'APPROVED' ? Boolean(merchant.verifiedBadge) : true);
    setAllowedChannels(merchant.allowedChannels?.length ? merchant.allowedChannels : ['furniture']);
    setBoundBrandId(merchant.boundBrandId || '');
    setRejectMode(false);
    setRejectReason(merchant.rejectReason || '');
  }, [merchant]);

  useEffect(() => {
    if (!merchant) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [merchant, onClose]);

  if (!merchant) return null;

  const merchantProducts = state.products.filter((p) => p.merchantId === merchant.id);
  const selectedBrand = state.brands.find((b) => b.id === boundBrandId) || null;
  const allPhotos = [merchant.licenseUrl, ...(merchant.envPhotos || [])].filter(
    (v, i, arr) => v && arr.indexOf(v) === i
  );

  const toggleChannel = (key) => {
    setAllowedChannels((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      }
      return [...prev, key];
    });
  };

  const appendRejectTag = (tag) => {
    setRejectReason((prev) => {
      if (!prev.trim()) return tag;
      if (prev.includes(tag)) return prev;
      return `${prev}；${tag}`;
    });
  };

  const handleApprove = () => {
    approveMerchant(merchant.id, {
      verifiedBadge,
      allowedChannels,
      boundBrandId: boundBrandId || null
    });
    onClose();
  };

  const handleReject = () => {
    rejectMerchant(merchant.id, rejectReason);
    onClose();
  };

  const handleToggleSuspend = () => {
    const willSuspend = merchant.auditStatus !== 'SUSPENDED';
    toggleSuspendMerchant(merchant.id, willSuspend, {
      reason: rejectReason || '运营核查暂停营业权限',
      offlineProducts: offlineOnSuspend
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`审核商家：${merchant.name}`}
      onClick={onClose}
    >
      <div
        className="drawer-enter flex h-full w-full max-w-[680px] flex-col bg-white shadow-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-line px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-ink">{merchant.name}</h2>
              <StatusBadge status={merchant.auditStatus} mode="merchant" />
              <RolePill label={merchant.subRole} />
            </div>
            <p className="mt-1 text-xs text-ink-secondary tabular-nums">
              商家编号：{merchant.id} · 提交时间：{formatTime(merchant.createdAt)} · 名下商品 {merchantProducts.length} 件
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-press rounded-lg p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink"
            aria-label="关闭商家核验抽屉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {merchant.rejectReason && (
            <div className="rounded-xl border border-[#F7D2D4] bg-coral-tint px-4 py-3 text-xs text-coral">
              <span className="font-semibold">最近驳回/停用记录：</span>
              {merchant.rejectReason}
            </div>
          )}

          {/* 基础与区位 */}
          <section className="rounded-card border border-line bg-[#FAFAFA] p-4">
            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <Store className="h-3.5 w-3.5 text-coral" />
              联系与杭州区位信息
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-ink-muted">联系人</div>
                <div className="mt-0.5 font-medium text-ink">{merchant.contactName}</div>
              </div>
              <div>
                <div className="text-ink-muted">杭州区县市</div>
                <div className="mt-0.5 flex items-center gap-1 font-medium text-ink">
                  <MapPin className="h-3.5 w-3.5 text-coral" />
                  {merchant.district}
                </div>
              </div>
              <div>
                <div className="text-ink-muted">联系电话</div>
                <div className="mt-0.5 flex items-center gap-1 font-medium text-ink tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-ink-muted" />
                  {merchant.phone}
                </div>
              </div>
              <div>
                <div className="text-ink-muted">微信号</div>
                <div className="mt-0.5 flex items-center gap-1 font-medium text-ink">
                  <MessageSquare className="h-3.5 w-3.5 text-ink-muted" />
                  {merchant.wechatId}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-ink-muted">展厅 / 工厂详细地址</div>
                <div className="mt-0.5 font-medium text-ink">{merchant.address}</div>
              </div>
            </div>
          </section>

          {/* 资质与门头实景核验 */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                营业执照与现场实景图（点击可放大核验）
              </h3>
              <span className="text-[11px] text-ink-muted">共 {allPhotos.length} 张</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {allPhotos.map((src, idx) => (
                <button
                  key={src + idx}
                  type="button"
                  onClick={() => onPreviewImages?.(allPhotos, idx, `${merchant.name} · 资质实景`)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-canvas text-left"
                >
                  <img src={src} alt="" className="h-full w-full object-cover transition duration-200 group-hover:scale-105" />
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                    {idx === 0 ? '资质/主图' : `实景 ${idx}`}
                  </span>
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-ink opacity-0 shadow transition group-hover:opacity-100">
                    <ZoomIn className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* 工厂档案（仅工厂身份展示） */}
          {merchant.subRole === '工厂' && merchant.factoryProfile && (
            <section className="rounded-card border border-line bg-white p-4 shadow-card">
              <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                <Factory className="h-3.5 w-3.5 text-coral" />
                源头工厂工艺与交付核验
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-ink-muted">主营工艺分类：</span>
                  <span className="font-semibold text-ink">{merchant.factoryProfile.craft}</span>
                </div>
                <div>
                  <span className="text-ink-muted">起订量：</span>
                  <span className="font-semibold text-ink">{merchant.factoryProfile.moq}</span>
                </div>
                <div>
                  <span className="text-ink-muted">常规交期：</span>
                  <span className="font-semibold text-ink tabular-nums">{merchant.factoryProfile.lead}</span>
                </div>
                <div>
                  <span className="text-ink-muted">质保承诺：</span>
                  <span className="font-semibold text-ink">{merchant.factoryProfile.warranty}</span>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(merchant.factoryProfile.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#F5F2F7] px-2.5 py-0.5 text-[11px] font-medium text-[#5D4073]"
                  >
                    {tag}
                  </span>
                ))}
                {(merchant.factoryProfile.skills || []).map((sk) => (
                  <span
                    key={sk}
                    className="rounded-full border border-line bg-[#FAFAFA] px-2.5 py-0.5 text-[11px] text-ink-secondary"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* 品牌馆绑定 + 发品权限配置 */}
          <section className="space-y-4 rounded-card border border-line bg-white p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              发品频道授权与品牌馆关联
            </h3>

            <div>
              <div className="mb-1.5 text-xs text-ink-secondary">允许商家自主发布的频道</div>
              <div className="flex flex-wrap gap-2">
                {CONSTANTS.CHANNELS.map((ch) => {
                  const checked = allowedChannels.includes(ch.key);
                  return (
                    <button
                      key={ch.key}
                      type="button"
                      onClick={() => toggleChannel(ch.key)}
                      className={`btn-press flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        checked
                          ? 'border-coral bg-coral-tint text-coral'
                          : 'border-line bg-white text-ink-secondary hover:border-gray-300'
                      }`}
                    >
                      <ChannelPill kind={ch.key} />
                      <span>{checked ? '已授权' : '未授权'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-ink-secondary">
                关联官方品牌馆（复用 miniprogram/assets/brands/ 官方 Logo）
              </label>
              <div className="flex items-center gap-3">
                <select
                  value={boundBrandId}
                  onChange={(e) => setBoundBrandId(e.target.value)}
                  className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink focus:border-coral focus:outline-none"
                >
                  <option value="">不绑定品牌馆（以商家自身名义直发）</option>
                  {state.brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      [{b.category}] {b.name} ({b.en})
                    </option>
                  ))}
                </select>
                {selectedBrand && (
                  <div className="flex h-10 w-24 shrink-0 items-center justify-center rounded-lg border border-line bg-white p-1.5">
                    <img
                      src={selectedBrand.logo}
                      alt={selectedBrand.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={verifiedBadge}
                onChange={(e) => setVerifiedBadge(e.target.checked)}
                className="h-4 w-4 rounded accent-[#D95358]"
              />
              <BadgeCheck className="h-4 w-4 text-coral" />
              审核通过后点亮「杭州本地认证商家」徽标
            </label>
          </section>

          {/* 驳回原因面板 */}
          {rejectMode && (
            <section className="rounded-card border border-[#F7D2D4] bg-coral-tint/60 p-4 space-y-2.5">
              <div className="text-xs font-semibold text-coral">选择或填写驳回原因</div>
              <div className="flex flex-wrap gap-1.5">
                {MERCHANT_REJECT_REASONS.map((tpl) => (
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
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="请输入具体驳回说明，将同步展示给商家端修改..."
                className="w-full rounded-xl border border-[#F2C3C5] bg-white p-2.5 text-xs text-ink focus:border-coral focus:outline-none"
              />
            </section>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-line bg-[#FAFAFA] px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {merchant.auditStatus === 'APPROVED' ? (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleSuspend}
                    className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-gray-50"
                  >
                    <Ban className="h-3.5 w-3.5 text-coral" />
                    停用权限
                  </button>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={offlineOnSuspend}
                      onChange={(e) => setOfflineOnSuspend(e.target.checked)}
                      className="rounded accent-[#D95358]"
                    />
                    联动下架名下商品
                  </label>
                </div>
              ) : merchant.auditStatus === 'SUSPENDED' ? (
                <button
                  type="button"
                  onClick={handleToggleSuspend}
                  className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#CBEAD9] bg-[#EEF8F3] px-3.5 py-2 text-xs font-medium text-[#1E7E52]"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  恢复正常营业权限
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => (rejectMode ? handleReject() : setRejectMode(true))}
                  className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#F7D2D4] bg-white px-3.5 py-2 text-xs font-medium text-coral hover:bg-coral-tint"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  {rejectMode ? '确认驳回申请' : '驳回申请'}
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
              {merchant.auditStatus !== 'SUSPENDED' && (
                <button
                  type="button"
                  onClick={handleApprove}
                  className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-coral px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#C6454A]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {merchant.auditStatus === 'APPROVED' ? '保存权限配置' : '通过入驻审核'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
