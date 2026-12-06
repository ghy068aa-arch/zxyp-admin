import React, { useState } from 'react';
import { AdminProvider, useAdmin } from './store/adminStore';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { LightboxModal } from './components/LightboxModal';
import { MerchantAuditDrawer } from './components/MerchantAuditDrawer';
import { ProductAuditDrawer } from './components/ProductAuditDrawer';
import { OverviewPage } from './pages/OverviewPage';
import { MerchantAuditPage } from './pages/MerchantAuditPage';
import { ProductAuditPage } from './pages/ProductAuditPage';
import { DisplayOrderPage } from './pages/DisplayOrderPage';
import { OperationsPage } from './pages/OperationsPage';

function AdminShell() {
  const { state, counts } = useAdmin();
  const [activePage, setActivePage] = useState('overview');
  const [activeMerchantId, setActiveMerchantId] = useState(null);
  const [activeProductId, setActiveProductId] = useState(null);
  const [lightbox, setLightbox] = useState({ images: [], index: 0, title: '' });

  const activeMerchant = activeMerchantId
    ? state.merchants.find((m) => m.id === activeMerchantId) || null
    : null;

  const activeProduct = activeProductId
    ? state.products.find((p) => p.id === activeProductId) || null
    : null;

  const openPreview = (images, index = 0, title = '图片核验') => {
    setLightbox({ images, index, title });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar
          activePage={activePage}
          rightActions={
            <div className="hidden items-center gap-2 text-xs text-ink-secondary md:flex">
              <button
                type="button"
                onClick={() => setActivePage('merchants')}
                className="btn-press rounded-full border border-line bg-[#FAFAFA] px-3 py-1 hover:border-coral hover:text-coral tabular-nums"
              >
                待审商家 <strong className="text-coral">{counts.pendingMerchants}</strong>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('products')}
                className="btn-press rounded-full border border-line bg-[#FAFAFA] px-3 py-1 hover:border-coral hover:text-coral tabular-nums"
              >
                待审商品 <strong className="text-coral">{counts.pendingProducts}</strong>
              </button>
            </div>
          }
        />

        <main className="flex-1 overflow-y-auto">
          {activePage === 'overview' && <OverviewPage onNavigate={setActivePage} />}
          {activePage === 'merchants' && (
            <MerchantAuditPage onOpenMerchant={(id) => setActiveMerchantId(id)} />
          )}
          {activePage === 'products' && (
            <ProductAuditPage onOpenProduct={(id) => setActiveProductId(id)} />
          )}
          {activePage === 'display' && <DisplayOrderPage />}
          {activePage === 'operations' && <OperationsPage />}
        </main>
      </div>

      {/* 审核抽屉 */}
      <MerchantAuditDrawer
        merchant={activeMerchant}
        onClose={() => setActiveMerchantId(null)}
        onPreviewImages={openPreview}
      />

      <ProductAuditDrawer
        product={activeProduct}
        onClose={() => setActiveProductId(null)}
        onPreviewImages={openPreview}
      />

      {/* 高清放大看图灯箱 */}
      <LightboxModal
        images={lightbox.images}
        currentIndex={lightbox.index}
        title={lightbox.title}
        onClose={() => setLightbox({ images: [], index: 0, title: '' })}
        onChangeIndex={(idx) => setLightbox((prev) => ({ ...prev, index: idx }))}
      />
    </div>
  );
}

export default function App() {
  return (
    <AdminProvider>
      <AdminShell />
    </AdminProvider>
  );
}
