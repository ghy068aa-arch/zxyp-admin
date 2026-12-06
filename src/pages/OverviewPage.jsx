import React, { useMemo } from 'react';
import {
  Store,
  PackageCheck,
  CalendarClock,
  ArrowRight,
  Sparkles,
  MapPin,
  History,
  CheckCircle2
} from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { CONSTANTS, formatShortDate } from '../utils/constantsHelper';

export function OverviewPage({ onNavigate }) {
  const { state, counts } = useAdmin();

  const stats = useMemo(() => {
    const approvedProducts = state.products.filter((p) => p.auditStatus === 'APPROVED');
    const specialCount = approvedProducts.filter((p) => p.isSpecial && !p.soldOut).length;
    const soldOutCount = approvedProducts.filter((p) => p.soldOut).length;
    const approvedMerchants = state.merchants.filter((m) => m.auditStatus === 'APPROVED').length;

    const byChannel = CONSTANTS.CHANNELS.map((ch) => ({
      ...ch,
      count: approvedProducts.filter((p) => p.kind === ch.key).length
    }));
    const maxChannel = Math.max(1, ...byChannel.map((c) => c.count));

    const districtMap = {};
    approvedProducts.forEach((p) => {
      if (p.district) districtMap[p.district] = (districtMap[p.district] || 0) + 1;
    });
    const topDistricts = Object.entries(districtMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      totalApprovedProducts: approvedProducts.length,
      specialCount,
      soldOutCount,
      approvedMerchants,
      byChannel,
      maxChannel,
      topDistricts
    };
  }, [state.products, state.merchants]);

  return (
    <div className="space-y-6 p-7">
      {/* Bento Grid 第一行：3 个核心待办跨格卡片 */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3" aria-label="今日待办队列">
        <div className="flex flex-col justify-between rounded-panel border border-line bg-white p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-tint px-2.5 py-0.5 text-[11px] font-medium text-coral">
                <Store className="h-3 w-3" />
                商家入驻审核
              </span>
              <div className="mt-3 text-3xl font-bold tracking-tight text-ink tabular-nums">
                {counts.pendingMerchants}
                <span className="ml-1.5 text-xs font-normal text-ink-secondary">家待审核</span>
              </div>
            </div>
            <div className="text-right text-xs text-ink-muted tabular-nums">
              已入驻 {stats.approvedMerchants} 家
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
            <span className="text-xs text-ink-secondary">含工厂 / 门店样品 / 库存尾批</span>
            <button
              type="button"
              onClick={() => onNavigate('merchants')}
              className="btn-press inline-flex items-center gap-1 text-xs font-semibold text-coral hover:underline"
            >
              去审核
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-panel border border-line bg-white p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6EB] px-2.5 py-0.5 text-[11px] font-medium text-[#B4690E]">
                <PackageCheck className="h-3 w-3" />
                商家直发商品审核
              </span>
              <div className="mt-3 text-3xl font-bold tracking-tight text-ink tabular-nums">
                {counts.pendingProducts}
                <span className="ml-1.5 text-xs font-normal text-ink-secondary">件待核验</span>
              </div>
            </div>
            <div className="text-right text-xs text-ink-muted tabular-nums">
              全站在售 {stats.totalApprovedProducts} 件
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
            <span className="text-xs text-ink-secondary">核验无水印实拍 · 价格承诺 · 分类</span>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="btn-press inline-flex items-center gap-1 text-xs font-semibold text-coral hover:underline"
            >
              去审品
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-panel border border-line bg-white p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF8F3] px-2.5 py-0.5 text-[11px] font-medium text-[#1E7E52]">
                <CalendarClock className="h-3 w-3" />
                预约看样与色板寄送
              </span>
              <div className="mt-3 text-3xl font-bold tracking-tight text-ink tabular-nums">
                {counts.pendingAppointments}
                <span className="ml-1.5 text-xs font-normal text-ink-secondary">单待确认</span>
              </div>
            </div>
            <div className="text-right text-xs text-ink-muted tabular-nums">
              累计 {state.appointments.length} 单
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
            <span className="text-xs text-ink-secondary">顾问确认档期 · 录入色板快递单号</span>
            <button
              type="button"
              onClick={() => onNavigate('operations')}
              className="btn-press inline-flex items-center gap-1 text-xs font-semibold text-coral hover:underline"
            >
              去跟进
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Bento Grid 第二行：货盘健康度 (7栏) + 近期动态 (5栏) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 rounded-panel border border-line bg-white p-6 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">全站货盘结构与杭州区位分布</h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                基于当前已上架商品（不含待审/已驳回）实时统计
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('display')}
              className="btn-press rounded-xl border border-line bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-ink hover:border-coral hover:text-coral"
            >
              调整前台排序
            </button>
          </div>

          {/* 3 个小指标 */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-card bg-[#FAFAFA] p-3.5 border border-line/70">
              <div className="flex items-center gap-1 text-[11px] text-ink-secondary">
                <Sparkles className="h-3.5 w-3.5 text-coral" />
                在售特价清样
              </div>
              <div className="mt-1.5 text-xl font-bold text-ink tabular-nums">{stats.specialCount} 件</div>
            </div>
            <div className="rounded-card bg-[#FAFAFA] p-3.5 border border-line/70">
              <div className="flex items-center gap-1 text-[11px] text-ink-secondary">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1E7E52]" />
                合作品牌馆 / 工厂
              </div>
              <div className="mt-1.5 text-xl font-bold text-ink tabular-nums">
                {state.brands.length} / {state.factories.length}
              </div>
            </div>
            <div className="rounded-card bg-[#FAFAFA] p-3.5 border border-line/70">
              <div className="text-[11px] text-ink-secondary">孤品已售罄（导流工厂）</div>
              <div className="mt-1.5 text-xl font-bold text-ink tabular-nums">{stats.soldOutCount} 件</div>
            </div>
          </div>

          {/* 四大频道分布条 */}
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-ink-secondary">四大发品频道分布</div>
            {stats.byChannel.map((ch) => (
              <div key={ch.key} className="flex items-center gap-3 text-xs">
                <span className="w-16 shrink-0 font-medium text-ink">{ch.label}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-coral-soft transition-all duration-300"
                    style={{ width: `${Math.max(6, Math.round((ch.count / stats.maxChannel) * 100))}%` }}
                  />
                </div>
                <span className="w-12 text-right font-semibold text-ink tabular-nums">{ch.count} 件</span>
              </div>
            ))}
          </div>

          {/* 杭州区县热度 */}
          <div>
            <div className="mb-2 flex items-center gap-1 text-xs font-medium text-ink-secondary">
              <MapPin className="h-3.5 w-3.5 text-coral" />
              杭州主要现货区县 TOP 6
            </div>
            <div className="flex flex-wrap gap-2">
              {stats.topDistricts.map(([dist, cnt]) => (
                <span
                  key={dist}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#FAFAFA] px-3 py-1 text-xs text-ink tabular-nums"
                >
                  <span>{dist}</span>
                  <span className="font-semibold text-coral">{cnt}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 右 5 栏：近期操作审计日志 */}
        <div className="flex flex-col rounded-panel border border-line bg-white p-6 shadow-card lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <History className="h-4 w-4 text-coral" />
              近期后台操作动态
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('operations')}
              className="text-xs font-medium text-ink-secondary hover:text-coral"
            >
              全部日志
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto">
            {state.auditLogs.slice(0, 7).map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-line bg-[#FAFAFA] px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink">{log.action}</span>
                  <span className="text-[11px] text-ink-muted tabular-nums">
                    {formatShortDate(log.createdAt)}
                  </span>
                </div>
                <div className="mt-0.5 truncate font-medium text-coral">{log.targetName}</div>
                <div className="mt-0.5 text-[11px] leading-4 text-ink-secondary">{log.detail}</div>
                <div className="mt-1 text-[10px] text-ink-muted">操作员：{log.operator}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
