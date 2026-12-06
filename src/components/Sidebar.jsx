import React from 'react';
import {
  LayoutGrid,
  Store,
  PackageCheck,
  ArrowUpDown,
  CalendarClock,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { ADMIN_ROLES } from '../utils/constantsHelper';

const NAV_GROUPS = [
  {
    group: '工作台',
    items: [
      { key: 'overview', label: '运营概览', icon: LayoutGrid }
    ]
  },
  {
    group: '审核中心',
    items: [
      { key: 'merchants', label: '审核商家', icon: Store, badgeKey: 'pendingMerchants' },
      { key: 'products', label: '审核商品', icon: PackageCheck, badgeKey: 'pendingProducts' }
    ]
  },
  {
    group: '陈列编排',
    items: [
      { key: 'display', label: '调整展示顺序', icon: ArrowUpDown }
    ]
  },
  {
    group: '履约与字典',
    items: [
      { key: 'operations', label: '预约 · 字典 · 日志', icon: CalendarClock, badgeKey: 'pendingAppointments' }
    ]
  }
];

export function Sidebar({ activePage, onNavigate }) {
  const { counts, currentRole, setCurrentRole, resetDemoData } = useAdmin();

  return (
    <aside className="flex h-screen w-[248px] shrink-0 flex-col border-r border-line bg-sidebar">
      {/* 品牌标识 */}
      <div className="flex items-center gap-3 border-b border-line px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral text-sm font-bold text-white shadow-sm">
          宅
        </div>
        <div className="min-w-0">
          <div className="truncate text-[15px] font-semibold tracking-tight text-ink">
            宅选优品
          </div>
          <div className="text-[11px] text-ink-secondary">
            杭州选材商城 · Web 后台
          </div>
        </div>
      </div>

      {/* Source-List 分组导航 */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="后台主导航">
        {NAV_GROUPS.map((grp) => (
          <div key={grp.group}>
            <div className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              {grp.group}
            </div>
            <div className="space-y-1">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.key;
                const badgeCount = item.badgeKey ? counts[item.badgeKey] : 0;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onNavigate(item.key)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`btn-press flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${
                      isActive
                        ? 'bg-coral-tint text-coral shadow-[inset_0_0_0_1px_rgba(217,83,88,0.16)]'
                        : 'text-ink-secondary hover:bg-white hover:text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${isActive ? 'text-coral' : 'text-ink-muted'}`} />
                      <span>{item.label}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none ${
                          isActive
                            ? 'bg-coral text-white'
                            : 'bg-[#F3E5E6] text-coral'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* 轻量操作身份与数据重置 */}
      <div className="border-t border-line bg-white/70 p-3.5 space-y-2.5">
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-ink-secondary">
            <ShieldCheck className="h-3.5 w-3.5 text-coral" />
            当前操作员角色
          </label>
          <select
            value={currentRole.key}
            onChange={(e) => {
              const hit = ADMIN_ROLES.find((r) => r.key === e.target.value);
              if (hit) setCurrentRole(hit);
            }}
            className="w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink focus:border-coral focus:outline-none"
          >
            {ADMIN_ROLES.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] leading-4 text-ink-muted">{currentRole.desc}</p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="btn-press flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-gray-300 hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          恢复初始演示数据
        </button>
      </div>
    </aside>
  );
}
