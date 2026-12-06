import React from 'react';
import { Search, Plus, Pin, MapPin } from 'lucide-react';

export function MiniProgramPreview({
  activeTab,
  banners = [],
  specialProducts = [],
  galleryProducts = [],
  brandTab = 'materials',
  brandCategory = '瓷砖',
  brandsInCategory = [],
  furnitureProducts = [],
  furnitureL1 = '全部',
  factories = []
}) {
  return (
    <div className="sticky top-24 flex flex-col items-center">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-ink-secondary">
        <span className="h-2 w-2 rounded-full bg-[#1E7E52]" />
        微信小程序 9:16 实时效果预览
      </div>

      {/* 手机外壳 */}
      <div className="w-[310px] overflow-hidden rounded-[32px] border-[7px] border-[#1F1F1F] bg-[#F7F7F7] shadow-float">
        {/* 状态栏 */}
        <div className="flex items-center justify-between bg-white px-4 pb-2 pt-3 text-[10px] font-semibold text-ink">
          <span className="tabular-nums">11:18</span>
          <span className="text-xs font-semibold">宅选优品</span>
          <span className="rounded-full border border-line px-2 py-0.5 text-[9px] text-ink-secondary">••• ◉</span>
        </div>

        {/* 内容视口 */}
        <div className="h-[510px] overflow-y-auto bg-[#F7F7F7] pb-4">
          {/* 1 & 2. 首页 Banner + 限时特价 + 画廊 */}
          {(activeTab === 'banners' || activeTab === 'home') && (
            <div className="space-y-3 p-3">
              {/* 顶部搜索框 */}
              <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] text-ink-muted shadow-sm">
                <Search className="h-3 w-3" />
                <span>搜商品名、鹰牌/欧铂丽、单人沙发...</span>
              </div>

              {/* Banner 第1屏 */}
              {banners.filter((b) => b.isActive).slice(0, 1).map((b) => (
                <div key={b.id} className="relative h-28 overflow-hidden rounded-xl bg-gray-900">
                  <img src={b.image} alt={b.title} className="h-full w-full object-cover opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3 flex flex-col justify-end text-white">
                    <span className="w-fit rounded bg-coral px-1.5 py-0.5 text-[9px] font-medium">{b.tag}</span>
                    <div className="mt-1 text-xs font-semibold leading-tight">{b.title}</div>
                    <div className="truncate text-[9px] text-white/80">{b.subtitle}</div>
                  </div>
                </div>
              ))}
              {banners.filter((b) => b.isActive).length > 1 && (
                <div className="flex justify-center gap-1">
                  {banners.filter((b) => b.isActive).map((b, i) => (
                    <span
                      key={b.id}
                      className={`h-1 rounded-full ${i === 0 ? 'w-3 bg-coral' : 'w-1 bg-gray-300'}`}
                    />
                  ))}
                </div>
              )}

              {/* 限时特价横滑 */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-ink">限时特价 · 品质严选</span>
                  <span className="text-[10px] text-coral">共 {specialProducts.length} 款</span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {specialProducts.slice(0, 8).map((p, idx) => (
                    <div
                      key={p.id}
                      className="w-[116px] shrink-0 overflow-hidden rounded-xl bg-white p-1.5 shadow-sm"
                    >
                      <div className="relative h-16 overflow-hidden rounded-lg bg-canvas">
                        <img src={p.cover} alt="" className="h-full w-full object-cover" />
                        <span className="absolute left-1 top-1 rounded bg-coral px-1 py-0.5 text-[8px] font-medium text-white tabular-nums">
                          #{idx + 1} 特价
                        </span>
                      </div>
                      <div className="mt-1 line-clamp-1 text-[10px] font-medium text-ink">{p.title}</div>
                      <div className="mt-0.5 flex items-baseline gap-1 tabular-nums">
                        <span className="text-[11px] font-bold text-coral">¥{p.price}</span>
                        {p.origPrice && (
                          <span className="text-[9px] text-ink-muted line-through">¥{p.origPrice}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 甄选好货画廊 2 列 */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-ink">甄选好货画廊</div>
                <div className="grid grid-cols-2 gap-2">
                  {galleryProducts.slice(0, 6).map((p) => (
                    <div
                      key={p.id}
                      className={`overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ${
                        p.soldOut ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="relative h-20 overflow-hidden rounded-lg bg-canvas">
                        <img src={p.cover} alt="" className="h-full w-full object-cover" />
                        {p.homeGalleryPinned && !p.soldOut && (
                          <span className="absolute left-1 top-1 inline-flex items-center gap-0.5 rounded bg-black/65 px-1 py-0.5 text-[8px] text-white">
                            <Pin className="h-2 w-2" />
                            置顶
                          </span>
                        )}
                        {p.soldOut && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-[10px] font-semibold text-white">
                            已售 · 找厂同款
                          </span>
                        )}
                      </div>
                      <div className="mt-1 line-clamp-1 text-[10px] font-medium text-ink">{p.title}</div>
                      <div className="mt-0.5 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-coral tabular-nums">¥{p.price}</span>
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-coral-tint text-coral">
                          <Plus className="h-2.5 w-2.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. 品牌馆左右分栏预览 */}
          {activeTab === 'brands' && (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-center gap-2 border-b border-line bg-white py-2">
                <span
                  className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                    brandTab === 'materials' ? 'bg-coral text-white' : 'bg-canvas text-ink-secondary'
                  }`}
                >
                  主材 / 硬装
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                    brandTab === 'custom' ? 'bg-coral text-white' : 'bg-canvas text-ink-secondary'
                  }`}
                >
                  全屋定制
                </span>
              </div>
              <div className="flex flex-1 overflow-hidden">
                <div className="w-[74px] shrink-0 bg-[#F8F8F8] p-1.5 text-[10px]">
                  <div className="rounded-lg bg-[#EA7F81] px-2 py-2 text-center font-semibold text-white">
                    {brandCategory}
                  </div>
                  <div className="mt-2 px-1 text-center text-[9px] text-ink-muted">左侧品类栏</div>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto bg-[#FAFAFA] p-2.5">
                  {brandsInCategory
                    .filter((b) => b.isVisible)
                    .map((b) => (
                      <div
                        key={b.id}
                        className="relative rounded-xl bg-white p-3 text-center shadow-sm border border-line/60"
                      >
                        <span className="absolute right-2 top-2 rounded-full bg-coral-tint px-1.5 py-0.5 text-[8px] font-medium text-coral">
                          {b.pill}
                        </span>
                        <div className="mx-auto flex h-10 w-24 items-center justify-center">
                          <img src={b.logo} alt={b.name} className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="mt-1 text-[11px] font-semibold text-ink">{b.name}</div>
                        <div className="truncate text-[9px] text-ink-secondary">{b.tagline}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. 家具综合视图预览 */}
          {activeTab === 'furniture' && (
            <div className="p-3 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-[10px] border border-line">
                <span className="font-semibold text-ink">家具 · {furnitureL1}</span>
                <span className="text-coral">综合排序预览</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {furnitureProducts.slice(0, 8).map((p, idx) => (
                  <div
                    key={p.id}
                    className={`rounded-xl bg-white p-1.5 shadow-sm ${p.soldOut ? 'opacity-50' : ''}`}
                  >
                    <div className="relative h-20 overflow-hidden rounded-lg bg-canvas">
                      <img src={p.cover} alt="" className="h-full w-full object-cover" />
                      <span className="absolute left-1 top-1 rounded bg-black/60 px-1 py-0.5 text-[8px] text-white tabular-nums">
                        #{idx + 1}
                      </span>
                    </div>
                    <div className="mt-1 line-clamp-1 text-[10px] font-medium text-ink">{p.title}</div>
                    <div className="mt-0.5 flex items-center justify-between text-[10px]">
                      <span className="font-bold text-coral tabular-nums">¥{p.price}</span>
                      <span className="text-[9px] text-ink-muted">{p.district}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. 工厂名片与 3 款代表作预览 */}
          {activeTab === 'factories' && (
            <div className="p-3 space-y-2.5">
              {factories
                .filter((f) => f.isVisible)
                .map((f, idx) => (
                  <div key={f.id} className="rounded-xl bg-white p-2.5 shadow-sm border border-line/60">
                    <div className="flex items-center gap-2">
                      <img
                        src={f.cover}
                        alt={f.name}
                        className="h-9 w-9 rounded-lg object-cover border border-line"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[11px] font-semibold text-ink">
                            #{idx + 1} {f.name}
                          </span>
                          <span className="shrink-0 text-[9px] text-coral">{f.lead}</span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-[9px] text-ink-secondary">
                          <MapPin className="h-2.5 w-2.5" />
                          <span>{f.loc}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(f.works || []).slice(0, 3).map((w) => (
                        <div key={w.id} className="overflow-hidden rounded-lg bg-canvas p-1">
                          <img src={w.cover} alt="" className="h-12 w-full rounded object-cover" />
                          <div className="mt-0.5 truncate text-[8px] text-ink">{w.title}</div>
                          <div className="text-[9px] font-bold text-coral tabular-nums">¥{w.price}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* 小程序底部 5 Tab 栏 */}
        <div className="grid grid-cols-5 border-t border-line bg-white py-1.5 text-center text-[9px] text-ink-secondary">
          <span className={activeTab === 'banners' || activeTab === 'home' ? 'font-semibold text-coral' : ''}>首页</span>
          <span className={activeTab === 'brands' ? 'font-semibold text-coral' : ''}>主材定制</span>
          <span className={activeTab === 'furniture' ? 'font-semibold text-coral' : ''}>家具</span>
          <span className={activeTab === 'factories' ? 'font-semibold text-coral' : ''}>工厂</span>
          <span>我的</span>
        </div>
      </div>
    </div>
  );
}
