import React from 'react';
import { Search, MapPin } from 'lucide-react';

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
  const homeCards = galleryProducts.length > 0 ? galleryProducts : specialProducts;

  return (
    <div className="sticky top-24 flex flex-col items-center">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-ink-secondary">
        <span className="h-2 w-2 rounded-full bg-[#1E7E52]" />
        「名浙荟」小程序 9:16 实时效果预览
      </div>

      {/* 手机外壳 */}
      <div className="w-[310px] overflow-hidden rounded-[32px] border-[7px] border-[#1F1F1F] bg-white shadow-float">
        {/* 状态栏 */}
        <div className="flex items-center justify-between border-b border-line bg-white px-4 pb-2 pt-3 text-[10px] font-semibold text-ink">
          <span className="tabular-nums">10:19</span>
          <span className="text-xs font-semibold">名浙荟</span>
          <span className="rounded-full border border-line px-2 py-0.5 text-[9px] text-ink-secondary">••• ◉</span>
        </div>

        {/* 内容视口 */}
        <div className="h-[510px] overflow-y-auto bg-white pb-4">
          {/* 1 & 2. 首页（广告语 + 状态Tab + 淡红边框双列卡） */}
          {(activeTab === 'banners' || activeTab === 'home') && (
            <div>
              <div className="border-b border-line px-3 py-2">
                <div className="flex items-center gap-1.5 rounded-full bg-[#F5F5F5] px-3 py-1 text-[10px] text-ink-muted">
                  <Search className="h-3 w-3" />
                  <span>搜商品、品牌、型号、工厂...</span>
                </div>
              </div>

              {/* 首页品牌广告语 */}
              <div className="border-b border-line px-3 py-2.5">
                <div className="text-xs font-bold text-ink">名浙荟 · 杭州选材直供仓</div>
                <div className="mt-0.5 text-[9px] text-ink-secondary">
                  只卖清样、库存与工厂新货，标价逻辑一目了然
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {['低于出厂价', '出厂价', '出厂价+运费', '成本价'].map((p) => (
                    <span
                      key={p}
                      className="rounded-full border border-[#F4D2D3] bg-[#FFF6F6] px-1.5 py-0.5 text-[8px] text-[#DC686A]"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* 参考图 1/3 状态横滑 Tab */}
              <div className="grid grid-cols-4 border-b border-line text-center text-[10px]">
                <span className="border-b-2 border-[#D9363E] py-2 font-semibold text-[#D9363E]">全部</span>
                <span className="py-2 text-ink-secondary">展厅清样</span>
                <span className="py-2 text-ink-secondary">库存</span>
                <span className="py-2 text-ink-secondary">工厂新货</span>
              </div>

              {/* 参考图 1/3 淡红细边框双列卡 */}
              <div className="grid grid-cols-2 gap-2 p-2.5">
                {homeCards.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className={`overflow-hidden rounded-lg border border-[#F0B8BA] bg-white ${
                      p.soldOut ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="h-24 bg-[#F8F8F8]">
                      <img src={p.cover} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="space-y-1 p-1.5">
                      <div className="truncate text-[10px] font-semibold text-ink">{p.title}</div>
                      <div className="flex items-center gap-1">
                        <span className="rounded bg-[#E2231A] px-1 py-0.5 text-[8px] font-semibold text-white">
                          {p.status}
                        </span>
                        <span className="truncate rounded border border-[#C8C8C8] px-1 py-0.5 text-[8px] text-ink">
                          {p.district}
                        </span>
                      </div>
                      <div className="truncate text-[8px] text-ink-secondary">规格：{p.dimensions}</div>
                      <div className="truncate text-[9px] font-medium text-[#DC686A] tabular-nums">
                        {p.pricePromise} ¥{p.price}/{p.unit}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 若在 Banner Tab 附带展示启用中的 Banner 提示 */}
              {activeTab === 'banners' && banners.filter((b) => b.isActive).length > 0 && (
                <div className="mx-2.5 rounded-lg border border-line bg-[#FAFAFA] px-2.5 py-2 text-[9px] text-ink-secondary">
                  已启用 {banners.filter((b) => b.isActive).length} 屏专题 Banner（首屏：{banners.filter((b) => b.isActive)[0]?.title}）
                </div>
              )}
            </div>
          )}

          {/* 3. 品牌馆左右分栏预览（1:1 复刻参考图 4 & 5 纯白 Logo 卡） */}
          {activeTab === 'brands' && (
            <div className="flex h-full flex-col">
              <div className="grid grid-cols-2 border-b border-line bg-white text-center text-[10px]">
                <span
                  className={`py-2 ${
                    brandTab === 'materials'
                      ? 'border-b-2 border-[#D9363E] font-semibold text-[#D9363E]'
                      : 'text-ink-secondary'
                  }`}
                >
                  主材 / 硬装
                </span>
                <span
                  className={`py-2 ${
                    brandTab === 'custom'
                      ? 'border-b-2 border-[#D9363E] font-semibold text-[#D9363E]'
                      : 'text-ink-secondary'
                  }`}
                >
                  全屋定制
                </span>
              </div>
              <div className="flex flex-1 overflow-hidden">
                <div className="w-[74px] shrink-0 border-r border-line bg-white p-1.5 text-[10px]">
                  <div className="rounded-lg bg-[#EA7F81] px-2 py-2.5 text-center font-medium text-ink">
                    {brandCategory}
                  </div>
                  <div className="mt-2 px-1 text-center text-[9px] text-ink-muted">左侧品类栏</div>
                </div>
                <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#FAFAFA] p-2.5">
                  {brandsInCategory
                    .filter((b) => b.isVisible)
                    .map((b) => (
                      <div
                        key={b.id}
                        className="flex h-16 items-center justify-center rounded-xl bg-white px-4 py-2.5 shadow-sm"
                      >
                        <img src={b.logo} alt={b.name} className="max-h-full max-w-full object-contain" />
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. 家具综合视图预览 */}
          {activeTab === 'furniture' && (
            <div className="p-2.5 space-y-2">
              <div className="flex items-center justify-between border-b border-line pb-1.5 text-[10px]">
                <span className="font-semibold text-[#D9363E]">家具 · {furnitureL1}</span>
                <span className="text-ink-secondary">综合排序预览</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {furnitureProducts.slice(0, 8).map((p, idx) => (
                  <div
                    key={p.id}
                    className={`overflow-hidden rounded-lg border border-[#F0B8BA] bg-white ${
                      p.soldOut ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="relative h-20 bg-[#F8F8F8]">
                      <img src={p.cover} alt="" className="h-full w-full object-cover" />
                      <span className="absolute left-1 top-1 rounded bg-black/60 px-1 py-0.5 text-[8px] text-white tabular-nums">
                        #{idx + 1}
                      </span>
                    </div>
                    <div className="space-y-1 p-1.5">
                      <div className="truncate text-[10px] font-semibold text-ink">{p.title}</div>
                      <div className="flex items-center gap-1">
                        <span className="rounded bg-[#E2231A] px-1 py-0.5 text-[8px] font-semibold text-white">
                          {p.status}
                        </span>
                        <span className="truncate rounded border border-[#C8C8C8] px-1 py-0.5 text-[8px] text-ink">
                          {p.district}
                        </span>
                      </div>
                      <div className="truncate text-[9px] text-[#DC686A] tabular-nums">
                        {p.pricePromise} ¥{p.price}/{p.unit}
                      </div>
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
                  <div key={f.id} className="rounded-xl border border-[#F0B8BA] bg-white p-2.5">
                    <div className="flex items-center gap-2">
                      <img
                        src={f.cover}
                        alt={f.name}
                        className="h-9 w-9 rounded-lg border border-line object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[11px] font-semibold text-ink">
                            #{idx + 1} {f.name}
                          </span>
                          <span className="shrink-0 text-[9px] text-[#D9363E]">{f.lead}</span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-[9px] text-ink-secondary">
                          <MapPin className="h-2.5 w-2.5" />
                          <span>{f.loc}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(f.works || []).slice(0, 3).map((w) => (
                        <div key={w.id} className="overflow-hidden rounded-lg border border-line bg-white p-1">
                          <img src={w.cover} alt="" className="h-12 w-full rounded object-cover" />
                          <div className="mt-0.5 truncate text-[8px] text-ink">{w.title}</div>
                          <div className="truncate text-[8px] font-medium text-[#DC686A] tabular-nums">
                            {w.pricePromise || '出厂价'} ¥{w.price}
                          </div>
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
          <span className={activeTab === 'banners' || activeTab === 'home' ? 'font-semibold text-[#D9363E]' : ''}>首页</span>
          <span className={activeTab === 'brands' ? 'font-semibold text-[#D9363E]' : ''}>主材定制</span>
          <span className={activeTab === 'furniture' ? 'font-semibold text-[#D9363E]' : ''}>家具</span>
          <span className={activeTab === 'factories' ? 'font-semibold text-[#D9363E]' : ''}>工厂</span>
          <span>我的</span>
        </div>
      </div>
    </div>
  );
}
