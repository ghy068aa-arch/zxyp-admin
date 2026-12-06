import React, { useState, useMemo } from 'react';
import { Search, BadgeCheck, MapPin, Eye } from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { StatusBadge, RolePill, ChannelPill } from '../components/StatusBadge';
import { CONSTANTS, formatShortDate } from '../utils/constantsHelper';

const TABS = [
  { key: 'PENDING', label: '待审核' },
  { key: 'APPROVED', label: '已通过' },
  { key: 'REJECTED', label: '已驳回' },
  { key: 'SUSPENDED', label: '已停用' },
  { key: 'ALL', label: '全部商家' }
];

export function MerchantAuditPage({ onOpenMerchant }) {
  const { state } = useAdmin();
  const [statusTab, setStatusTab] = useState('PENDING');
  const [subRoleFilter, setSubRoleFilter] = useState('全部');
  const [districtFilter, setDistrictFilter] = useState('全部');
  const [keyword, setKeyword] = useState('');

  const subRoles = CONSTANTS.ROLE_TYPES[0]?.subRoles || ['工厂', '门店样品', '库存', '贸易商', '其它'];

  const tabCounts = useMemo(() => {
    const map = { ALL: state.merchants.length, PENDING: 0, APPROVED: 0, REJECTED: 0, SUSPENDED: 0 };
    state.merchants.forEach((m) => {
      if (map[m.auditStatus] !== undefined) map[m.auditStatus] += 1;
    });
    return map;
  }, [state.merchants]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return state.merchants.filter((m) => {
      if (statusTab !== 'ALL' && m.auditStatus !== statusTab) return false;
      if (subRoleFilter !== '全部' && m.subRole !== subRoleFilter) return false;
      if (districtFilter !== '全部' && m.district !== districtFilter) return false;
      if (kw) {
        const hay = [m.name, m.contactName, m.phone, m.wechatId, m.address, m.id].join(' ').toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [state.merchants, statusTab, subRoleFilter, districtFilter, keyword]);

  return (
    <div className="space-y-5 p-7">
      {/* 顶部队列 Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => {
            const active = statusTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setStatusTab(t.key)}
                className={`btn-press inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-coral text-white shadow-sm'
                    : 'bg-white text-ink-secondary border border-line hover:text-ink'
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                    active ? 'bg-white/25 text-white' : 'bg-canvas text-ink-muted'
                  }`}
                >
                  {tabCounts[t.key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 筛选条 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-line bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-secondary">商家身份：</span>
          {['全部', ...subRoles].map((sr) => (
            <button
              key={sr}
              type="button"
              onClick={() => setSubRoleFilter(sr)}
              className={`btn-press rounded-full px-3 py-1 text-xs font-medium transition ${
                subRoleFilter === sr
                  ? 'bg-coral-tint text-coral border border-[#F7D2D4]'
                  : 'bg-[#FAFAFA] text-ink-secondary border border-line hover:text-ink'
              }`}
            >
              {sr}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
            aria-label="按杭州区县筛选"
          >
            <option value="全部">杭州全部 13 区县</option>
            {CONSTANTS.HANGZHOU_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜商家名 / 联系人 / 手机"
              className="w-56 rounded-xl border border-line bg-[#FAFAFA] py-1.5 pl-8 pr-3 text-xs text-ink focus:border-coral focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 商家列表表格 */}
      <div className="overflow-hidden rounded-panel border border-line bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-[#FAFAFA] text-[11px] font-medium text-ink-secondary">
                <th className="px-5 py-3.5">商家名称与资质</th>
                <th className="px-4 py-3.5">身份类型</th>
                <th className="px-4 py-3.5">杭州区县与联系</th>
                <th className="px-4 py-3.5">主营频道 / 关联品牌或工艺</th>
                <th className="px-4 py-3.5">名下货盘</th>
                <th className="px-4 py-3.5">提交时间</th>
                <th className="px-4 py-3.5">审核状态</th>
                <th className="px-5 py-3.5 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-xs text-ink-muted">
                    当前筛选条件下暂无商家记录
                  </td>
                </tr>
              ) : (
                filtered.map((m) => {
                  const brand = state.brands.find((b) => b.id === m.boundBrandId);
                  const productCount = state.products.filter((p) => p.merchantId === m.id).length;
                  return (
                    <tr key={m.id} className="transition hover:bg-[#FAFAFA]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={m.licenseUrl}
                            alt={m.name}
                            className="h-11 w-14 shrink-0 rounded-lg border border-line object-cover bg-canvas"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-semibold text-ink">
                              <span className="truncate">{m.name}</span>
                              {m.verifiedBadge && (
                                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-coral" title="杭州认证商家" />
                              )}
                            </div>
                            <div className="mt-0.5 text-[11px] text-ink-muted tabular-nums">{m.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <RolePill label={m.subRole} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1 font-medium text-ink">
                          <MapPin className="h-3 w-3 text-coral" />
                          {m.district}
                        </div>
                        <div className="mt-0.5 text-[11px] text-ink-secondary tabular-nums">
                          {m.contactName} · {m.phone}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(m.allowedChannels || []).map((ch) => (
                            <ChannelPill key={ch} kind={ch} />
                          ))}
                        </div>
                        {brand ? (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <img
                              src={brand.logo}
                              alt={brand.name}
                              className="h-4 w-10 rounded border border-line bg-white object-contain px-0.5"
                            />
                            <span className="text-[11px] text-ink-secondary">{brand.name}</span>
                          </div>
                        ) : m.factoryProfile ? (
                          <div className="mt-1 text-[11px] text-ink-secondary">
                            {m.factoryProfile.craft} · {m.factoryProfile.lead}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums font-medium text-ink">
                        {productCount} 件
                      </td>
                      <td className="px-4 py-3.5 text-[11px] text-ink-secondary tabular-nums">
                        {formatShortDate(m.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={m.auditStatus} mode="merchant" />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenMerchant(m.id)}
                          className={`btn-press inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium ${
                            m.auditStatus === 'PENDING'
                              ? 'bg-coral text-white hover:bg-[#C6454A]'
                              : 'border border-line bg-white text-ink hover:border-coral hover:text-coral'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {m.auditStatus === 'PENDING' ? '立即审核' : '核验/管理'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
