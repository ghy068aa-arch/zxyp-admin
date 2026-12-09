import React, { useState, useEffect, useMemo } from 'react';
import {
  GripVertical,
  ArrowUp,
  ArrowDown,
  ArrowUpToLine,
  Plus,
  Trash2,
  Check,
  RotateCcw,
  Pin,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { MiniProgramPreview } from '../components/MiniProgramPreview';
import { CONSTANTS } from '../utils/constantsHelper';

const SUB_TABS = [
  { key: 'banners', label: '1. 首页 Banner' },
  { key: 'home', label: '2. 首页特价与好货画廊' },
  { key: 'brands', label: '3. 主材 / 定制品牌馆' },
  { key: 'furniture', label: '4. 家具频道综合排序' },
  { key: 'factories', label: '5. 工厂与代表作排序' }
];

function reorderList(list, fromIdx, toIdx) {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length) {
    return list;
  }
  const next = list.slice();
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

export function DisplayOrderPage() {
  const { state, publishDisplayOrder, announce } = useAdmin();
  const [activeTab, setActiveTab] = useState('banners');

  // 草稿态副本，改完点「发布排序生效」才提交
  const [draftBanners, setDraftBanners] = useState([]);
  const [draftSpecialIds, setDraftSpecialIds] = useState([]);
  const [draftGalleryOrder, setDraftGalleryOrder] = useState([]);
  const [draftBrands, setDraftBrands] = useState([]);
  const [draftFurnitureIds, setDraftFurnitureIds] = useState([]);
  const [draftFactories, setDraftFactories] = useState([]);
  const [dirtySections, setDirtySections] = useState({});

  // 品牌馆子筛选
  const [brandTab, setBrandTab] = useState('materials');
  const [brandCat, setBrandCat] = useState(CONSTANTS.MATERIAL_CATEGORIES[0]);
  // 家具频道过滤
  const [furnL1, setFurnL1] = useState('全部');
  // 展开调节代表作的工厂ID
  const [expandedFactoryId, setExpandedFactoryId] = useState(state.factories[0]?.id || '');

  // 拖拽态
  const [dragInfo, setDragInfo] = useState(null); // { scope, index }
  const [dropTarget, setDropTarget] = useState(null); // { scope, index, pos: 'top'|'bottom' }

  const approvedProducts = useMemo(
    () => state.products.filter((p) => p.auditStatus === 'APPROVED'),
    [state.products]
  );

  // 初始化或外部重置时同步草稿
  const syncFromStore = () => {
    setDraftBanners(state.banners.slice().sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)));

    const specials = approvedProducts
      .filter((p) => p.inHomeSpecial && !p.soldOut)
      .sort((a, b) => (a.homeSpecialSort || 99) - (b.homeSpecialSort || 99));
    setDraftSpecialIds(specials.map((p) => p.id));

    const gallery = approvedProducts
      .slice()
      .sort((a, b) => {
        if (Boolean(a.soldOut) !== Boolean(b.soldOut)) return a.soldOut ? 1 : -1;
        if (Boolean(a.homeGalleryPinned) !== Boolean(b.homeGalleryPinned)) return a.homeGalleryPinned ? -1 : 1;
        return (a.homeGallerySort || 99) - (b.homeGallerySort || 99);
      });
    setDraftGalleryOrder(
      gallery.map((p) => ({
        id: p.id,
        pinned: Boolean(p.homeGalleryPinned)
      }))
    );

    setDraftBrands(state.brands.slice().sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)));

    const furn = approvedProducts
      .filter((p) => p.kind === 'furniture')
      .sort((a, b) => {
        if (Boolean(a.soldOut) !== Boolean(b.soldOut)) return a.soldOut ? 1 : -1;
        return (a.channelSort || 99) - (b.channelSort || 99);
      });
    setDraftFurnitureIds(furn.map((p) => p.id));

    setDraftFactories(
      state.factories
        .slice()
        .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99))
        .map((f) => ({
          ...f,
          works: (f.works || []).slice().sort((a, b) => (a.workSortOrder || 99) - (b.workSortOrder || 99))
        }))
    );

    setDirtySections({});
  };

  useEffect(() => {
    syncFromStore();
  }, [state.banners, state.products, state.brands, state.factories]);

  const productMap = useMemo(() => new Map(approvedProducts.map((p) => [p.id, p])), [approvedProducts]);

  const markDirty = (key) => setDirtySections((prev) => ({ ...prev, [key]: true }));

  // 派生给实时预览与编辑列表的对象
  const draftSpecialProducts = useMemo(
    () => draftSpecialIds.map((id) => productMap.get(id)).filter(Boolean),
    [draftSpecialIds, productMap]
  );

  const availableSpecialCandidates = useMemo(
    () =>
      approvedProducts.filter(
        (p) => !p.soldOut && !draftSpecialIds.includes(p.id) && (p.isSpecial || p.pricePromise === '低于出厂价' || p.pricePromise === '成本价' || p.status === '展厅清样')
      ),
    [approvedProducts, draftSpecialIds]
  );

  const draftGalleryProducts = useMemo(() => {
    const items = draftGalleryOrder
      .map((entry) => {
        const p = productMap.get(entry.id);
        return p ? { ...p, homeGalleryPinned: entry.pinned } : null;
      })
      .filter(Boolean);
    const available = items.filter((p) => !p.soldOut);
    const sold = items.filter((p) => p.soldOut);
    return [...available, ...sold];
  }, [draftGalleryOrder, productMap]);

  const brandsInCurrentCat = useMemo(
    () => draftBrands.filter((b) => b.tab === brandTab && b.category === brandCat),
    [draftBrands, brandTab, brandCat]
  );

  const furnitureInView = useMemo(() => {
    const all = draftFurnitureIds.map((id) => productMap.get(id)).filter(Boolean);
    if (furnL1 === '全部') return all;
    return all.filter((p) => p.l1 === furnL1);
  }, [draftFurnitureIds, productMap, furnL1]);

  // 通用拖拽事件处理
  const makeDragProps = (scope, index, itemLabel, onReorder) => ({
    draggable: true,
    onDragStart: (e) => {
      setDragInfo({ scope, index });
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(index));
      announce(`已拿起 ${itemLabel}，当前第 ${index + 1} 位`);
    },
    onDragOver: (e) => {
      if (!dragInfo || dragInfo.scope !== scope) return;
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      const pos = e.clientY - rect.top < rect.height / 2 ? 'top' : 'bottom';
      setDropTarget({ scope, index, pos });
    },
    onDrop: (e) => {
      e.preventDefault();
      if (!dragInfo || dragInfo.scope !== scope) return;
      const from = dragInfo.index;
      let to = index;
      if (dropTarget?.pos === 'bottom') to = from < index ? index : index + 1;
      else to = from < index ? index - 1 : index;
      const clampedTo = Math.max(0, to);
      if (from !== clampedTo) {
        onReorder(from, clampedTo);
        announce(`已将 ${itemLabel} 移动至第 ${clampedTo + 1} 位`);
      }
      setDragInfo(null);
      setDropTarget(null);
    },
    onDragEnd: () => {
      setDragInfo(null);
      setDropTarget(null);
    }
  });

  const getDropClass = (scope, index) => {
    if (!dropTarget || dropTarget.scope !== scope || dropTarget.index !== index) return '';
    return dropTarget.pos === 'top' ? 'drop-indicator-top' : 'drop-indicator-bottom';
  };

  // 各版块发布保存
  const handlePublishCurrent = () => {
    if (activeTab === 'banners') {
      const normalized = draftBanners.map((b, idx) => ({ ...b, sortOrder: idx + 1 }));
      publishDisplayOrder('banners', normalized, '首页轮播 Banner 排序与文案');
    } else if (activeTab === 'home') {
      const specialRankMap = new Map(draftSpecialIds.map((id, idx) => [id, idx + 1]));
      const galleryRankMap = new Map(draftGalleryOrder.map((e, idx) => [e.id, { sort: idx + 1, pinned: e.pinned }]));
      const patches = approvedProducts.map((p) => ({
        id: p.id,
        inHomeSpecial: specialRankMap.has(p.id),
        homeSpecialSort: specialRankMap.get(p.id) || 99,
        homeGalleryPinned: galleryRankMap.get(p.id)?.pinned || false,
        homeGallerySort: galleryRankMap.get(p.id)?.sort || 99
      }));
      publishDisplayOrder('products', patches, '首页「限时特价」与「甄选好货画廊」排位');
    } else if (activeTab === 'brands') {
      const patches = draftBrands.map((b, idx) => ({
        id: b.id,
        sortOrder: idx + 1,
        pill: b.pill,
        tagline: b.tagline,
        isVisible: b.isVisible
      }));
      publishDisplayOrder('brands', patches, `品牌馆排序（${brandTab === 'materials' ? '主材' : '全屋定制'} · ${brandCat}）`);
    } else if (activeTab === 'furniture') {
      const rankMap = new Map(draftFurnitureIds.map((id, idx) => [id, idx + 1]));
      const patches = approvedProducts
        .filter((p) => p.kind === 'furniture')
        .map((p) => ({ id: p.id, channelSort: rankMap.get(p.id) || 99 }));
      publishDisplayOrder('products', patches, '家具频道「综合」默认排序');
    } else if (activeTab === 'factories') {
      const normalized = draftFactories.map((f, idx) => ({
        ...f,
        sortOrder: idx + 1,
        works: (f.works || []).map((w, wIdx) => ({ ...w, workSortOrder: wIdx + 1 }))
      }));
      publishDisplayOrder('factories', normalized, '源头工厂名片与 3 款代表作顺位');
    }
    setDirtySections((prev) => ({ ...prev, [activeTab]: false }));
  };

  const hasDirty = Boolean(dirtySections[activeTab]);

  return (
    <div className="p-7">
      {/* 顶部 5 大排位 Tab */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {SUB_TABS.map((t) => {
            const active = activeTab === t.key;
            const dirty = Boolean(dirtySections[t.key]);
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`btn-press relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-coral text-white shadow-sm'
                    : 'bg-white text-ink-secondary border border-line hover:text-ink'
                }`}
              >
                <span>{t.label}</span>
                {dirty && <span className="h-1.5 w-1.5 rounded-full bg-amber-300" title="有未发布改动" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {hasDirty && (
            <button
              type="button"
              onClick={syncFromStore}
              className="btn-press inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              撤销草稿
            </button>
          )}
          <button
            type="button"
            onClick={handlePublishCurrent}
            className={`btn-press inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
              hasDirty
                ? 'bg-coral text-white shadow-sm hover:bg-[#C6454A]'
                : 'border border-line bg-white text-ink-secondary hover:border-coral hover:text-coral'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            {hasDirty ? '发布排序生效' : '已同步前台'}
          </button>
        </div>
      </div>

      {/* 双栏布局：左排位工作台 + 右 9:16 实时预览 */}
      <div className="grid grid-cols-1 gap-7 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          {/* 1. 首页 Banner */}
          {activeTab === 'banners' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-ink">首页轮播 Banner 排序与配置</h2>
                  <p className="text-xs text-ink-secondary">拖拽抓手或点箭头调序，第 1 屏默认首屏展示</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftBanners((prev) => [
                      ...prev,
                      {
                        id: 'bn-' + Date.now(),
                        tag: '限时专题',
                        title: '新上推荐活动专场',
                        subtitle: '支持跳转特价专场 / 全屋定制 / 工厂频道',
                        cta: '立即查看',
                        image: './assets/products/banner_closing.jpg',
                        action: 'special',
                        targetId: '',
                        sortOrder: prev.length + 1,
                        isActive: true
                      }
                    ]);
                    markDirty('banners');
                  }}
                  className="btn-press inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink hover:border-coral hover:text-coral"
                >
                  <Plus className="h-3.5 w-3.5" />
                  新增轮播屏
                </button>
              </div>

              {draftBanners.map((b, idx) => (
                <div
                  key={b.id}
                  {...makeDragProps('banners', idx, b.title, (from, to) => {
                    setDraftBanners((prev) => reorderList(prev, from, to));
                    markDirty('banners');
                  })}
                  className={`rounded-panel border border-line bg-white p-4 shadow-card ${getDropClass('banners', idx)}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 cursor-grab text-ink-muted hover:text-coral" title="拖拽排序">
                      <GripVertical className="h-4 w-4" />
                    </div>
                    <img
                      src={b.image}
                      alt={b.title}
                      className="h-20 w-32 shrink-0 rounded-xl border border-line object-cover"
                    />
                    <div className="grid flex-1 grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <label className="mb-0.5 block text-[10px] text-ink-muted">角标 Tag</label>
                        <input
                          type="text"
                          value={b.tag}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, tag: val } : x)));
                            markDirty('banners');
                          }}
                          className="w-full rounded-lg border border-line px-2.5 py-1 text-xs focus:border-coral focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-0.5 block text-[10px] text-ink-muted">主标题</label>
                        <input
                          type="text"
                          value={b.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, title: val } : x)));
                            markDirty('banners');
                          }}
                          className="w-full rounded-lg border border-line px-2.5 py-1 text-xs font-medium focus:border-coral focus:outline-none"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="mb-0.5 block text-[10px] text-ink-muted">副标题说明</label>
                        <input
                          type="text"
                          value={b.subtitle}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, subtitle: val } : x)));
                            markDirty('banners');
                          }}
                          className="w-full rounded-lg border border-line px-2.5 py-1 text-xs focus:border-coral focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-0.5 block text-[10px] text-ink-muted">跳转目标</label>
                        <select
                          value={b.action}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, action: val } : x)));
                            markDirty('banners');
                          }}
                          className="w-full rounded-lg border border-line bg-white px-2.5 py-1 text-xs focus:border-coral focus:outline-none"
                        >
                          <option value="special">特价清样专场</option>
                          <option value="materials">主材 / 硬装频道</option>
                          <option value="custom">全屋定制频道</option>
                          <option value="furniture">现货家具频道</option>
                          <option value="factory">源头工厂频道</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-0.5 block text-[10px] text-ink-muted">封面素材</label>
                        <select
                          value={b.image}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, image: val } : x)));
                            markDirty('banners');
                          }}
                          className="w-full rounded-lg border border-line bg-white px-2.5 py-1 text-xs focus:border-coral focus:outline-none"
                        >
                          <option value="./assets/products/banner_closing.jpg">闭店清样主图</option>
                          <option value="./assets/products/banner_custom.jpg">全屋定制主图</option>
                          <option value="./assets/products/banner_factory.jpg">源头工厂主图</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-ink-secondary tabular-nums">
                        第 {idx + 1} 屏
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            setDraftBanners((prev) => reorderList(prev, idx, idx - 1));
                            markDirty('banners');
                          }}
                          className="rounded-lg border border-line p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                          aria-label="上移"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draftBanners.length - 1}
                          onClick={() => {
                            setDraftBanners((prev) => reorderList(prev, idx, idx + 1));
                            markDirty('banners');
                          }}
                          className="rounded-lg border border-line p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                          aria-label="下移"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftBanners((prev) =>
                              prev.map((x) => (x.id === b.id ? { ...x, isActive: !x.isActive } : x))
                            );
                            markDirty('banners');
                          }}
                          className={`rounded-lg border p-1 ${
                            b.isActive
                              ? 'border-[#CBEAD9] bg-[#EEF8F3] text-[#1E7E52]'
                              : 'border-line bg-canvas text-ink-muted'
                          }`}
                          title={b.isActive ? '展示中（点击停用）' : '已隐藏（点击启用）'}
                        >
                          {b.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                        {draftBanners.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setDraftBanners((prev) => prev.filter((x) => x.id !== b.id));
                              markDirty('banners');
                            }}
                            className="rounded-lg border border-line p-1 text-ink-muted hover:text-coral"
                            aria-label="删除轮播"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. 首页特价与好货画廊 */}
          {activeTab === 'home' && (
            <div className="space-y-6">
              {/* 特价池 */}
              <section className="rounded-panel border border-line bg-white p-5 shadow-card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-ink">
                      首页「限时特价 · 品质严选」精选池（前 8 位横向展示）
                    </h2>
                    <p className="text-xs text-ink-secondary">支持拖拽、置顶、移出，或从下方候选中补入特价商品</p>
                  </div>
                  <span className="rounded-full bg-coral-tint px-2.5 py-0.5 text-[11px] font-semibold text-coral tabular-nums">
                    已入池 {draftSpecialProducts.length} 款
                  </span>
                </div>

                <div className="space-y-2">
                  {draftSpecialProducts.map((p, idx) => (
                    <div
                      key={p.id}
                      {...makeDragProps('special', idx, p.title, (from, to) => {
                        setDraftSpecialIds((prev) => reorderList(prev, from, to));
                        markDirty('home');
                      })}
                      className={`flex items-center justify-between gap-3 rounded-xl border border-line bg-[#FAFAFA] px-3 py-2 ${getDropClass('special', idx)}`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-ink-muted" />
                        <span className="w-6 text-center text-xs font-bold text-coral tabular-nums">#{idx + 1}</span>
                        <img src={p.cover} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover border border-line" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-ink">{p.title}</div>
                          <div className="text-[11px] text-ink-secondary tabular-nums">
                            <span className="font-semibold text-coral">¥{p.price}</span>
                            {p.origPrice && <span className="ml-1.5 line-through text-ink-muted">¥{p.origPrice}</span>}
                            <span className="ml-2">{p.district} · {p.status}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            setDraftSpecialIds((prev) => reorderList(prev, idx, 0));
                            markDirty('home');
                          }}
                          className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-coral disabled:opacity-30"
                          title="置顶第 1"
                        >
                          <ArrowUpToLine className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            setDraftSpecialIds((prev) => reorderList(prev, idx, idx - 1));
                            markDirty('home');
                          }}
                          className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draftSpecialIds.length - 1}
                          onClick={() => {
                            setDraftSpecialIds((prev) => reorderList(prev, idx, idx + 1));
                            markDirty('home');
                          }}
                          className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftSpecialIds((prev) => prev.filter((id) => id !== p.id));
                            markDirty('home');
                          }}
                          className="rounded-lg border border-line bg-white px-2 py-1 text-[11px] text-ink-secondary hover:text-coral"
                        >
                          移出
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {availableSpecialCandidates.length > 0 && (
                  <div className="border-t border-line pt-3">
                    <div className="mb-2 text-[11px] font-medium text-ink-secondary">可补入特价池的商品：</div>
                    <div className="flex flex-wrap gap-2">
                      {availableSpecialCandidates.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setDraftSpecialIds((prev) => [...prev, p.id]);
                            markDirty('home');
                          }}
                          className="btn-press inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] text-ink hover:border-coral hover:text-coral"
                        >
                          <Plus className="h-3 w-3" />
                          {p.title}（¥{p.price}）
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* 好货画廊 */}
              <section className="rounded-panel border border-line bg-white p-5 shadow-card space-y-3">
                <div>
                  <h2 className="text-sm font-semibold text-ink">首页「甄选好货画廊」双列流权重排序</h2>
                  <p className="text-xs text-ink-secondary">支持锁定「置顶」标签与上下调序；已售罄商品在前台自动沉底</p>
                </div>

                <div className="max-h-[380px] space-y-2 overflow-y-auto pr-1">
                  {draftGalleryProducts.map((p, idx) => (
                    <div
                      key={p.id}
                      {...makeDragProps('gallery', idx, p.title, (from, to) => {
                        setDraftGalleryOrder((prev) => reorderList(prev, from, to));
                        markDirty('home');
                      })}
                      className={`flex items-center justify-between gap-3 rounded-xl border border-line bg-[#FAFAFA] px-3 py-2 ${
                        p.soldOut ? 'opacity-60' : ''
                      } ${getDropClass('gallery', idx)}`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-ink-muted" />
                        <span className="w-6 text-center text-xs font-semibold text-ink-secondary tabular-nums">
                          {idx + 1}
                        </span>
                        <img src={p.cover} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover border border-line" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-ink">
                            {p.title}
                            {p.soldOut && <span className="ml-1.5 text-[10px] text-ink-muted">(已售自动沉底)</span>}
                          </div>
                          <div className="text-[11px] text-ink-secondary tabular-nums">
                            ¥{p.price} · {p.brandName}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setDraftGalleryOrder((prev) =>
                              prev.map((e) => (e.id === p.id ? { ...e, pinned: !e.pinned } : e))
                            );
                            markDirty('home');
                          }}
                          className={`btn-press inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                            p.homeGalleryPinned
                              ? 'border-coral bg-coral-tint text-coral'
                              : 'border-line bg-white text-ink-secondary'
                          }`}
                        >
                          <Pin className="h-3 w-3" />
                          {p.homeGalleryPinned ? '已置顶' : '置顶'}
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            setDraftGalleryOrder((prev) => reorderList(prev, idx, idx - 1));
                            markDirty('home');
                          }}
                          className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draftGalleryProducts.length - 1}
                          onClick={() => {
                            setDraftGalleryOrder((prev) => reorderList(prev, idx, idx + 1));
                            markDirty('home');
                          }}
                          className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* 3. 主材 / 全屋定制品牌馆 */}
          {activeTab === 'brands' && (
            <div className="rounded-panel border border-line bg-white p-5 shadow-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-ink">主材 / 全屋定制品牌馆排序与角标校准</h2>
                  <p className="text-xs text-ink-secondary">
                    全部复用 miniprogram/assets/brands/ 官方真实 Logo，按品类调整右侧卡片展示顺序
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-canvas p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setBrandTab('materials');
                      setBrandCat(CONSTANTS.MATERIAL_CATEGORIES[0]);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      brandTab === 'materials' ? 'bg-coral text-white' : 'text-ink-secondary'
                    }`}
                  >
                    主材/硬装 (10类)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBrandTab('custom');
                      setBrandCat(CONSTANTS.CUSTOM_CATEGORIES[0]);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      brandTab === 'custom' ? 'bg-coral text-white' : 'text-ink-secondary'
                    }`}
                  >
                    全屋定制 (9类)
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
                {(brandTab === 'materials' ? CONSTANTS.MATERIAL_CATEGORIES : CONSTANTS.CUSTOM_CATEGORIES).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setBrandCat(cat)}
                      className={`btn-press rounded-full px-3 py-1 text-xs font-medium ${
                        brandCat === cat
                          ? 'bg-coral-tint text-coral border border-[#F7D2D4]'
                          : 'bg-[#FAFAFA] text-ink-secondary border border-line hover:text-ink'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div className="space-y-2.5">
                {brandsInCurrentCat.map((b, idx) => (
                  <div
                    key={b.id}
                    {...makeDragProps('brands', idx, b.name, (from, to) => {
                      const movedId = brandsInCurrentCat[from]?.id;
                      const targetId = brandsInCurrentCat[to]?.id;
                      if (!movedId || !targetId) return;
                      setDraftBrands((prev) => {
                        const globalFrom = prev.findIndex((x) => x.id === movedId);
                        const globalTo = prev.findIndex((x) => x.id === targetId);
                        return reorderList(prev, globalFrom, globalTo);
                      });
                      markDirty('brands');
                    })}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-[#FAFAFA] p-3 ${getDropClass('brands', idx)}`}
                  >
                    <div className="flex items-center gap-3">
                      <GripVertical className="h-4 w-4 cursor-grab text-ink-muted" />
                      <span className="w-5 text-xs font-bold text-coral tabular-nums">#{idx + 1}</span>
                      <div className="flex h-10 w-24 items-center justify-center rounded-lg border border-line bg-white p-1.5">
                        <img src={b.logo} alt={b.name} className="max-h-full max-w-full object-contain" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink">
                          {b.name} <span className="text-[11px] font-normal text-ink-muted">{b.en}</span>
                        </div>
                        <input
                          type="text"
                          value={b.tagline}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftBrands((prev) => prev.map((x) => (x.id === b.id ? { ...x, tagline: val } : x)));
                            markDirty('brands');
                          }}
                          className="mt-1 w-60 rounded-lg border border-line bg-white px-2 py-0.5 text-[11px] text-ink-secondary focus:border-coral focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={b.pill}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftBrands((prev) => prev.map((x) => (x.id === b.id ? { ...x, pill: val } : x)));
                          markDirty('brands');
                        }}
                        className="w-28 rounded-full border border-[#F2C3C5] bg-white px-2.5 py-1 text-center text-[11px] font-medium text-coral focus:border-coral focus:outline-none"
                        title="品牌卡右上角角标文案"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const movedId = b.id;
                          const targetId = brandsInCurrentCat[idx - 1]?.id;
                          setDraftBrands((prev) =>
                            reorderList(
                              prev,
                              prev.findIndex((x) => x.id === movedId),
                              prev.findIndex((x) => x.id === targetId)
                            )
                          );
                          markDirty('brands');
                        }}
                        className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === brandsInCurrentCat.length - 1}
                        onClick={() => {
                          const movedId = b.id;
                          const targetId = brandsInCurrentCat[idx + 1]?.id;
                          setDraftBrands((prev) =>
                            reorderList(
                              prev,
                              prev.findIndex((x) => x.id === movedId),
                              prev.findIndex((x) => x.id === targetId)
                            )
                          );
                          markDirty('brands');
                        }}
                        className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftBrands((prev) =>
                            prev.map((x) => (x.id === b.id ? { ...x, isVisible: !x.isVisible } : x))
                          );
                          markDirty('brands');
                        }}
                        className={`rounded-lg border p-1 ${
                          b.isVisible
                            ? 'border-[#CBEAD9] bg-[#EEF8F3] text-[#1E7E52]'
                            : 'border-line bg-white text-ink-muted'
                        }`}
                        title={b.isVisible ? '展示中' : '已隐藏'}
                      >
                        {b.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. 家具频道综合排序 */}
          {activeTab === 'furniture' && (
            <div className="rounded-panel border border-line bg-white p-5 shadow-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">家具频道「综合」默认排序</h2>
                  <p className="text-xs text-ink-secondary">
                    决定设计师进入「家具」Tab 时的默认曝光顺位（不干扰用户手动按价格/特价筛选）
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
                {CONSTANTS.FURN_L1_LIST.map((l1) => (
                  <button
                    key={l1}
                    type="button"
                    onClick={() => setFurnL1(l1)}
                    className={`btn-press rounded-full px-3 py-1 text-xs font-medium ${
                      furnL1 === l1
                        ? 'bg-coral-tint text-coral border border-[#F7D2D4]'
                        : 'bg-[#FAFAFA] text-ink-secondary border border-line hover:text-ink'
                    }`}
                  >
                    {l1}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {furnitureInView.map((p, idx) => (
                  <div
                    key={p.id}
                    {...makeDragProps('furniture', idx, p.title, (from, to) => {
                      const movedId = furnitureInView[from]?.id;
                      const targetId = furnitureInView[to]?.id;
                      if (!movedId || !targetId) return;
                      setDraftFurnitureIds((prev) =>
                        reorderList(prev, prev.indexOf(movedId), prev.indexOf(targetId))
                      );
                      markDirty('furniture');
                    })}
                    className={`flex items-center justify-between gap-3 rounded-xl border border-line bg-[#FAFAFA] px-3 py-2 ${
                      p.soldOut ? 'opacity-60' : ''
                    } ${getDropClass('furniture', idx)}`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-ink-muted" />
                      <span className="w-6 text-center text-xs font-bold text-coral tabular-nums">#{idx + 1}</span>
                      <img src={p.cover} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover border border-line" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-ink">{p.title}</div>
                        <div className="text-[11px] text-ink-secondary tabular-nums">
                          {p.l1} / {p.l2} · <span className="text-coral font-semibold">¥{p.price}</span> · {p.district}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const targetId = furnitureInView[0]?.id;
                          setDraftFurnitureIds((prev) =>
                            reorderList(prev, prev.indexOf(p.id), prev.indexOf(targetId))
                          );
                          markDirty('furniture');
                        }}
                        className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-coral disabled:opacity-30"
                        title="置顶"
                      >
                        <ArrowUpToLine className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const targetId = furnitureInView[idx - 1]?.id;
                          setDraftFurnitureIds((prev) =>
                            reorderList(prev, prev.indexOf(p.id), prev.indexOf(targetId))
                          );
                          markDirty('furniture');
                        }}
                        className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === furnitureInView.length - 1}
                        onClick={() => {
                          const targetId = furnitureInView[idx + 1]?.id;
                          setDraftFurnitureIds((prev) =>
                            reorderList(prev, prev.indexOf(p.id), prev.indexOf(targetId))
                          );
                          markDirty('furniture');
                        }}
                        className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. 工厂与代表作排序 */}
          {activeTab === 'factories' && (
            <div className="space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">源头工厂名片与 3 款精选代表作排序</h2>
                <p className="text-xs text-ink-secondary">
                  拖拽调整工厂在「工厂」Tab 的排位；展开工厂可拖拽调整底部展示的 3 款代表作顺位
                </p>
              </div>

              {draftFactories.map((fa, idx) => {
                const isExpanded = expandedFactoryId === fa.id;
                return (
                  <div
                    key={fa.id}
                    {...makeDragProps('factories', idx, fa.name, (from, to) => {
                      setDraftFactories((prev) => reorderList(prev, from, to));
                      markDirty('factories');
                    })}
                    className={`rounded-panel border border-line bg-white p-4 shadow-card ${getDropClass('factories', idx)}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <GripVertical className="h-4 w-4 cursor-grab text-ink-muted" />
                        <span className="w-6 text-center text-xs font-bold text-coral tabular-nums">#{idx + 1}</span>
                        <img src={fa.cover} alt={fa.name} className="h-11 w-14 rounded-lg object-cover border border-line" />
                        <div>
                          <div className="text-xs font-semibold text-ink">
                            {fa.name}
                            <span className="ml-2 rounded-full bg-[#F5F2F7] px-2 py-0.5 text-[10px] font-medium text-[#5D4073]">
                              {fa.craft}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-ink-secondary">
                            {fa.loc} · {fa.lead} · {fa.moq}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setExpandedFactoryId(isExpanded ? '' : fa.id)}
                          className="btn-press inline-flex items-center gap-1 rounded-lg border border-line bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-medium text-ink"
                        >
                          {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                          调整 3 款代表作
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            setDraftFactories((prev) => reorderList(prev, idx, idx - 1));
                            markDirty('factories');
                          }}
                          className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draftFactories.length - 1}
                          onClick={() => {
                            setDraftFactories((prev) => reorderList(prev, idx, idx + 1));
                            markDirty('factories');
                          }}
                          className="rounded-lg border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 space-y-1.5 border-t border-line pt-3">
                        {(fa.works || []).map((w, wIdx) => (
                          <div
                            key={w.id}
                            className="flex items-center justify-between gap-2 rounded-xl bg-[#FAFAFA] px-3 py-2 text-xs border border-line/70"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-12 text-[11px] font-semibold text-coral tabular-nums">
                                展位 #{wIdx + 1}
                              </span>
                              <img src={w.cover} alt="" className="h-8 w-8 rounded object-cover border border-line" />
                              <span className="font-medium text-ink">{w.title}</span>
                              <span className="font-semibold text-coral tabular-nums">¥{w.price}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={wIdx === 0}
                                onClick={() => {
                                  setDraftFactories((prev) =>
                                    prev.map((item) =>
                                      item.id === fa.id
                                        ? { ...item, works: reorderList(item.works, wIdx, wIdx - 1) }
                                        : item
                                    )
                                  );
                                  markDirty('factories');
                                }}
                                className="rounded border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={wIdx === fa.works.length - 1}
                                onClick={() => {
                                  setDraftFactories((prev) =>
                                    prev.map((item) =>
                                      item.id === fa.id
                                        ? { ...item, works: reorderList(item.works, wIdx, wIdx + 1) }
                                        : item
                                    )
                                  );
                                  markDirty('factories');
                                }}
                                className="rounded border border-line bg-white p-1 text-ink-secondary hover:text-ink disabled:opacity-30"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 右侧 9:16 实时预览 */}
        <div className="xl:col-span-4">
          <MiniProgramPreview
            activeTab={activeTab}
            banners={draftBanners}
            specialProducts={draftSpecialProducts}
            galleryProducts={draftGalleryProducts}
            brandTab={brandTab}
            brandCategory={brandCat}
            brandsInCategory={brandsInCurrentCat}
            furnitureProducts={furnitureInView}
            furnitureL1={furnL1}
            factories={draftFactories}
          />
        </div>
      </div>
    </div>
  );
}
