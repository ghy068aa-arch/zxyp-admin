import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAdmin } from '../store/adminStore';

const PAGE_META = {
  overview: {
    title: '运营概览',
    subtitle: '杭州本地货盘审核队列与展示结构健康度'
  },
  merchants: {
    title: '审核商家',
    subtitle: '核验工厂、门店样品、库存与贸易商资质、杭州区位与品牌馆归属'
  },
  products: {
    title: '审核商品',
    subtitle: '核验实拍图、价格承诺逻辑、在线纠偏一二级分类与售罄工厂导流'
  },
  display: {
    title: '调整展示顺序',
    subtitle: '拖拽与置顶编排小程序 5 大核心曝光位，右侧 9:16 实时还原预览'
  },
  operations: {
    title: '预约跟进 · 枚举字典 · 操作日志',
    subtitle: '承接设计师看样/看厂/色板诉求，对齐小程序 constants.js 全站字典'
  }
};

export function Topbar({ activePage, rightActions }) {
  const { toasts, liveAnnouncement } = useAdmin();
  const meta = PAGE_META[activePage] || PAGE_META.overview;

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-white/95 px-7 py-4 backdrop-blur-sm">
        <div>
          <h1 className="text-[19px] font-semibold tracking-tight text-ink">{meta.title}</h1>
          <p className="mt-0.5 text-xs text-ink-secondary">{meta.subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5">{rightActions}</div>
      </header>

      {/* ARIA live region for screen reader / drag-drop announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* 全局 Toast 栈 */}
      {toasts.length > 0 && (
        <div className="pointer-events-none fixed right-6 top-5 z-[90] flex flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="modal-enter pointer-events-auto flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-medium text-ink shadow-float"
            >
              {t.tone === 'warning' ? (
                <AlertTriangle className="h-4 w-4 text-[#B4690E]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[#1E7E52]" />
              )}
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
