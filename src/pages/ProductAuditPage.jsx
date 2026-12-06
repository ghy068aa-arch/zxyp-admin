import React, { useState, useMemo } from 'react';
import {
  Search,
  AlertTriangle,
  CheckCheck,
  Eye,
  Sparkles,
  Pin
} from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { StatusBadge, ChannelPill } from '../components/StatusBadge';
import {
  CONSTANTS,
  calcDiscountRate,
  checkPricePromiseWarning,
  formatShortDate
} from '../utils/constantsHelper';

const TABS = [
  { key: 'PENDING', label: '待审核' },
  { key: 'APPROVED', label: '已上架' },
  { key: 'REJECTED', label: '已驳回' },
  { key: 'SOLD_OUT', label: '已售罄(孤品)' },
  { key: 'OFFLINE', label: '已下架' },
  { key: 'ALL', label: '全部商品' }
];

export function ProductAuditPage({ onOpenProduct }) {
  const { state, batchApproveProducts } = useAdmin();
  const [statusTab, setStatusTab] = useState('PENDING');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [l1Filter, setL1Filter] = useState('全部');
  const [l2Filter, setL2Filter] = useState('全部');
  const [statusPropFilter, setStatusPropFilter] = useState('全部');
  const [promiseFilter, setPromiseFilter] = useState('全部');
  const [districtFilter, setDistrictFilter] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const tabCounts = useMemo(() => {
    const map = { ALL: state.products.length, PENDING: 0, APPROVED: 0, REJECTED: 0, SOLD_OUT: 0, OFFLINE: 0 };
    state.products.forEach((p) => {
      if (p.soldOut && p.auditStatus === 'APPROVED') map.SOLD_OUT += 1;
      if (map[p.auditStatus] !== undefined) map[p.auditStatus] += 1;
    });
    return map;
  }, [state.products]);

  const l2Options = useMemo(() => {
    if (channelFilter !== 'furniture' || l1Filter === '全部') return [];
    return CONSTANTS.FURN_TAXONOMY[l1Filter] || [];
  }, [channelFilter, l1Filter]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return state.products.filter((p) => {
      if (statusTab === 'SOLD_OUT') {
        if (!(p.soldOut && p.auditStatus === 'APPROVED')) return false;
      } else if (statusTab !== 'ALL') {
        if (p.auditStatus !== statusTab) return false;
      }
      if (channelFilter !== 'ALL' && p.kind !== channelFilter) return false;
      if (channelFilter === 'furniture' && l1Filter !== '全部' && p.l1 !== l1Filter) return false;
      if (channelFilter === 'furniture' && l2Filter !== '全部' && p.l2 !== l2Filter) return false;
      if (statusPropFilter !== '全部' && p.status !== statusPropFilter) return false;
      if (promiseFilter !== '全部' && p.pricePromise !== promiseFilter) return false;
      if (districtFilter !== '全部' && p.district !== districtFilter) return false;
      if (kw) {
        const hay = [p.title, p.brandName, p.publisherName, p.category, p.l1, p.l2, p.material, p.id]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [
    state.products,
    statusTab,
    channelFilter,
    l1Filter,
    l2Filter,
    statusPropFilter,
    promiseFilter,
    districtFilter,
    keyword
  ]);

  const selectablePending = filtered.filter((p) => p.auditStatus === 'PENDING');
  const allPendingSelected =
    selectablePending.length > 0 && selectablePending.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allPendingSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(selectablePending.map((p) => p.id));
    }
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBatchApprove = () => {
    batchApproveProducts(selectedIds);
    setSelectedIds([]);
  };

  return (
    <div className="space-y-5 p-7">
      {/* 顶部队列 Tabs + 批量审核操作 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => {
            const active = statusTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setStatusTab(t.key);
                  setSelectedIds([]);
                }}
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

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={handleBatchApprove}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-coral px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#C6454A]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            批量通过已选 ({selectedIds.length})
          </button>
        )}
      </div>

      {/* 多维筛选条 */}
      <div className="space-y-3 rounded-panel border border-line bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-ink-secondary">频道：</span>
            {[{ key: 'ALL', label: '全部' }, ...CONSTANTS.CHANNELS].map((ch) => (
              <button
                key={ch.key}
                type="button"
                onClick={() => {
                  setChannelFilter(ch.key);
                  setL1Filter('全部');
                  setL2Filter('全部');
                }}
                className={`btn-press rounded-full px-3 py-1 text-xs font-medium transition ${
                  channelFilter === ch.key
                    ? 'bg-coral-tint text-coral border border-[#F7D2D4]'
                    : 'bg-[#FAFAFA] text-ink-secondary border border-line hover:text-ink'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜商品名 / 商家 / 材质 / 编号"
              className="w-60 rounded-xl border border-line bg-[#FAFAFA] py-1.5 pl-8 pr-3 text-xs text-ink focus:border-coral focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-line pt-3">
          {channelFilter === 'furniture' && (
            <>
              <select
                value={l1Filter}
                onChange={(e) => {
                  setL1Filter(e.target.value);
                  setL2Filter('全部');
                }}
                className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
              >
                {CONSTANTS.FURN_L1_LIST.map((l1) => (
                  <option key={l1} value={l1}>
                    一级：{l1}
                  </option>
                ))}
              </select>
              {l2Options.length > 0 && (
                <select
                  value={l2Filter}
                  onChange={(e) => setL2Filter(e.target.value)}
                  className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
                >
                  <option value="全部">二级：全部</option>
                  {l2Options.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}

          <select
            value={statusPropFilter}
            onChange={(e) => setStatusPropFilter(e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
          >
            <option value="全部">商品状态：全部</option>
            {CONSTANTS.PRODUCT_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <select
            value={promiseFilter}
            onChange={(e) => setPromiseFilter(e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
          >
            <option value="全部">价格承诺：全部</option>
            {CONSTANTS.PRICE_PROMISE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-coral focus:outline-none"
          >
            <option value="全部">杭州区县：全部</option>
            {CONSTANTS.HANGZHOU_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 商品表 */}
      <div className="overflow-hidden rounded-panel border border-line bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-[#FAFAFA] text-[11px] font-medium text-ink-secondary">
                <th className="w-10 px-4 py-3.5">
                  {selectablePending.length > 0 && (
                    <input
                      type="checkbox"
                      checked={allPendingSelected}
                      onChange={toggleSelectAll}
                      aria-label="全选当前待审商品"
                      className="rounded accent-[#D95358]"
                    />
                  )}
                </th>
                <th className="px-3 py-3.5">商品主图与标题</th>
                <th className="px-3 py-3.5">频道 / 类目</th>
                <th className="px-3 py-3.5">直显价 / 参考价</th>
                <th className="px-3 py-3.5">状态与价格承诺</th>
                <th className="px-3 py-3.5">杭州区县与服务</th>
                <th className="px-3 py-3.5">推荐位 / 审核状态</th>
                <th className="px-5 py-3.5 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-xs text-ink-muted">
                    当前筛选条件下暂无商品
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const discount = calcDiscountRate(p.price, p.origPrice);
                  const warn = checkPricePromiseWarning(p);
                  return (
                    <tr key={p.id} className="transition hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3.5">
                        {p.auditStatus === 'PENDING' && (
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(p.id)}
                            onChange={() => toggleOne(p.id)}
                            aria-label={`选择 ${p.title}`}
                            className="rounded accent-[#D95358]"
                          />
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.cover}
                            alt={p.title}
                            className="h-12 w-12 shrink-0 rounded-xl border border-line object-cover bg-canvas"
                          />
                          <div className="min-w-0 max-w-[260px]">
                            <div className="truncate font-semibold text-ink">{p.title}</div>
                            <div className="mt-0.5 truncate text-[11px] text-ink-secondary">
                              {p.publisherName}（{p.publisherRole}） · <span className="tabular-nums">{formatShortDate(p.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <ChannelPill kind={p.kind} />
                        <div className="mt-1 text-[11px] text-ink-secondary">
                          {p.kind === 'furniture' ? `${p.l1 || '-'} / ${p.l2 || '-'}` : p.category}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 tabular-nums">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-bold text-coral">¥{p.price}</span>
                          <span className="text-[11px] text-ink-muted">/{p.unit}</span>
                          {discount && (
                            <span className="rounded bg-coral-tint px-1.5 py-0.5 text-[10px] font-semibold text-coral">
                              {discount}折
                            </span>
                          )}
                        </div>
                        {p.origPrice && (
                          <div className="mt-0.5 text-[11px] text-ink-muted line-through">参考 ¥{p.origPrice}</div>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="rounded-md bg-[#FAFAFA] border border-line px-2 py-0.5 text-[11px] text-ink">
                            {p.status}
                          </span>
                          <span className="rounded-md bg-coral-tint px-2 py-0.5 text-[11px] font-medium text-coral">
                            {p.pricePromise}
                          </span>
                        </div>
                        {warn && (
                          <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-[#B4690E]">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            <span>价格承诺预警</span>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="font-medium text-ink">{p.district}</div>
                        <div className="mt-0.5 text-[11px] text-ink-secondary">
                          {(p.services || []).join(' / ')}
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={p.auditStatus} mode="product" />
                          {p.soldOut && <StatusBadge status="SOLD_OUT" />}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {p.inHomeSpecial && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-coral">
                              <Sparkles className="h-2.5 w-2.5" />
                              首页特价 #{p.homeSpecialSort}
                            </span>
                          )}
                          {p.homeGalleryPinned && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-ink-secondary">
                              <Pin className="h-2.5 w-2.5" />
                              画廊置顶
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(p.id)}
                          className={`btn-press inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium ${
                            p.auditStatus === 'PENDING'
                              ? 'bg-coral text-white hover:bg-[#C6454A]'
                              : 'border border-line bg-white text-ink hover:border-coral hover:text-coral'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {p.auditStatus === 'PENDING' ? '审图纠偏' : '核验/编辑'}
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
