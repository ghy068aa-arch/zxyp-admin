import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { buildInitialAdminState } from '../data/mockAdminSeed';
import { ADMIN_ROLES } from '../utils/constantsHelper';

const STORAGE_KEY = 'mzh_admin_state_v2';

const AdminContext = createContext(null);

function normalizeCachedAssets(val) {
  if (typeof val === 'string') {
    return val.startsWith('/assets/') ? '.' + val : val;
  }
  if (Array.isArray(val)) {
    return val.map(normalizeCachedAssets);
  }
  if (val && typeof val === 'object') {
    const res = {};
    for (const key of Object.keys(val)) {
      res[key] = normalizeCachedAssets(val[key]);
    }
    return res;
  }
  return val;
}

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.merchants) && Array.isArray(parsed.products)) {
        return normalizeCachedAssets(parsed);
      }
    }
  } catch (e) {
    // 忽略损坏缓存，回退至初始同源种子
  }
  return buildInitialAdminState();
}

export function AdminProvider({ children }) {
  const [state, setState] = useState(loadPersistedState);
  const [currentRole, setCurrentRole] = useState(ADMIN_ROLES[0]);
  const [toasts, setToasts] = useState([]);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // 忽略配额限制
    }
  }, [state]);

  const notify = useCallback((message, tone = 'success') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev, { id, message, tone }]);
    setLiveAnnouncement(message);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const announce = useCallback((msg) => {
    setLiveAnnouncement(msg);
  }, []);

  const createLog = useCallback(
    (targetType, targetId, targetName, action, detail) => ({
      id: 'LOG-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      targetType,
      targetId,
      targetName,
      action,
      detail,
      operator: currentRole.label,
      createdAt: Date.now()
    }),
    [currentRole.label]
  );

  // -----------------------------------------------------------------------
  // 1. 商家审核与管理动作（预留接入 POST /api/admin/merchants/:id/audit）
  // -----------------------------------------------------------------------
  const approveMerchant = useCallback(
    (merchantId, { verifiedBadge = true, allowedChannels, boundBrandId } = {}) => {
      let targetName = '';
      setState((prev) => {
        const merchants = prev.merchants.map((m) => {
          if (m.id !== merchantId) return m;
          targetName = m.name;
          return {
            ...m,
            auditStatus: 'APPROVED',
            rejectReason: '',
            verifiedBadge: Boolean(verifiedBadge),
            allowedChannels: allowedChannels && allowedChannels.length ? allowedChannels : m.allowedChannels,
            boundBrandId: boundBrandId !== undefined ? boundBrandId : m.boundBrandId,
            auditedBy: currentRole.label,
            auditedAt: Date.now()
          };
        });
        const log = createLog(
          'merchant',
          merchantId,
          targetName || merchantId,
          '商家审核通过',
          `${verifiedBadge ? '授予平台认证徽标，' : ''}允许发品频道：${(allowedChannels || []).join('/') || '默认'}`
        );
        return { ...prev, merchants, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`已通过商家「${targetName}」入驻审核`);
    },
    [currentRole.label, createLog, notify]
  );

  const rejectMerchant = useCallback(
    (merchantId, reason) => {
      const cleanReason = String(reason || '').trim() || '资料未达到杭州本地核验要求，请补充后重提';
      let targetName = '';
      setState((prev) => {
        const merchants = prev.merchants.map((m) => {
          if (m.id !== merchantId) return m;
          targetName = m.name;
          return {
            ...m,
            auditStatus: 'REJECTED',
            rejectReason: cleanReason,
            verifiedBadge: false,
            auditedBy: currentRole.label,
            auditedAt: Date.now()
          };
        });
        const log = createLog('merchant', merchantId, targetName || merchantId, '商家审核驳回', `驳回原因：${cleanReason}`);
        return { ...prev, merchants, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`已驳回商家「${targetName}」`, 'warning');
    },
    [currentRole.label, createLog, notify]
  );

  const toggleSuspendMerchant = useCallback(
    (merchantId, suspend, { reason = '', offlineProducts = true } = {}) => {
      let targetName = '';
      let offlinedCount = 0;
      setState((prev) => {
        const merchants = prev.merchants.map((m) => {
          if (m.id !== merchantId) return m;
          targetName = m.name;
          return {
            ...m,
            auditStatus: suspend ? 'SUSPENDED' : 'APPROVED',
            rejectReason: suspend ? reason || '运营后台暂停该商家发品权限' : '',
            auditedBy: currentRole.label,
            auditedAt: Date.now()
          };
        });
        let products = prev.products;
        if (suspend && offlineProducts) {
          products = prev.products.map((p) => {
            if (p.merchantId === merchantId && p.auditStatus === 'APPROVED') {
              offlinedCount += 1;
              return {
                ...p,
                auditStatus: 'OFFLINE',
                rejectReason: '关联商家已停用，系统联动下架',
                auditedBy: currentRole.label,
                auditedAt: Date.now()
              };
            }
            return p;
          });
        }
        const log = createLog(
          'merchant',
          merchantId,
          targetName || merchantId,
          suspend ? '商家停用权限' : '恢复商家权限',
          suspend
            ? `${reason || '运营停用'}${offlineProducts ? `（联动下架 ${offlinedCount} 件在售商品）` : ''}`
            : '恢复商家正常发品与展示权限'
        );
        return { ...prev, merchants, products, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(
        suspend
          ? `已停用「${targetName}」${offlineProducts ? `并下架 ${offlinedCount} 件商品` : ''}`
          : `已恢复「${targetName}」营业权限`,
        suspend ? 'warning' : 'success'
      );
    },
    [currentRole.label, createLog, notify]
  );

  // -----------------------------------------------------------------------
  // 2. 商品审核、分类纠偏与孤品导流绑定
  // -----------------------------------------------------------------------
  const approveProduct = useCallback(
    (productId, edits = {}, { addToHomeSpecial = false, pinHomeGallery = false } = {}) => {
      let targetTitle = '';
      setState((prev) => {
        const minSpecial = prev.products.reduce(
          (acc, p) => (p.inHomeSpecial ? Math.min(acc, p.homeSpecialSort || 99) : acc),
          1
        );
        const products = prev.products.map((p) => {
          if (p.id !== productId) return p;
          const merged = { ...p, ...edits };
          targetTitle = merged.title;
          const computedSpecial =
            Boolean(addToHomeSpecial) ||
            merged.status === '展厅清样' ||
            merged.pricePromise === '低于出厂价' ||
            merged.pricePromise === '成本价' ||
            (merged.origPrice && Number(merged.origPrice) > Number(merged.price));

          return {
            ...merged,
            category: merged.kind === 'furniture' ? merged.l1 || merged.category : merged.category,
            isSpecial: computedSpecial,
            auditStatus: 'APPROVED',
            rejectReason: '',
            auditedBy: currentRole.label,
            auditedAt: Date.now(),
            inHomeSpecial: addToHomeSpecial ? true : merged.inHomeSpecial,
            homeSpecialSort: addToHomeSpecial ? Math.max(1, minSpecial - 1) : merged.homeSpecialSort,
            homeGalleryPinned: pinHomeGallery ? true : merged.homeGalleryPinned,
            homeGallerySort: pinHomeGallery ? 1 : merged.homeGallerySort
          };
        });
        const log = createLog(
          'product',
          productId,
          targetTitle || productId,
          '商品审核通过并上架',
          `${addToHomeSpecial ? '同步推入首页限时特价；' : ''}${pinHomeGallery ? '首页画廊置顶；' : ''}频道/类目已核验`
        );
        return { ...prev, products, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`商品「${targetTitle}」已通过审核并上架`);
    },
    [currentRole.label, createLog, notify]
  );

  const batchApproveProducts = useCallback(
    (productIds) => {
      if (!productIds || productIds.length === 0) return;
      setState((prev) => {
        const idSet = new Set(productIds);
        const products = prev.products.map((p) => {
          if (!idSet.has(p.id)) return p;
          return {
            ...p,
            auditStatus: 'APPROVED',
            rejectReason: '',
            auditedBy: currentRole.label,
            auditedAt: Date.now()
          };
        });
        const log = createLog(
          'product',
          productIds.join(','),
          `批量 ${productIds.length} 件商品`,
          '批量审核通过',
          `一次性通过 ${productIds.length} 件待审商品上架`
        );
        return { ...prev, products, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`已批量通过 ${productIds.length} 件商品上架`);
    },
    [currentRole.label, createLog, notify]
  );

  const updateProductFields = useCallback(
    (productId, edits = {}, actionLabel = '在线纠偏与更新') => {
      let targetTitle = '';
      setState((prev) => {
        const products = prev.products.map((p) => {
          if (p.id !== productId) return p;
          const merged = { ...p, ...edits };
          targetTitle = merged.title;
          return {
            ...merged,
            category: merged.kind === 'furniture' ? merged.l1 || merged.category : merged.category,
            inHomeSpecial: merged.soldOut ? false : merged.inHomeSpecial
          };
        });
        const log = createLog(
          'product',
          productId,
          targetTitle || productId,
          actionLabel,
          edits.soldOut !== undefined
            ? edits.soldOut
              ? `标记已售罄并绑定导流工厂：${edits.similarFactoryId || '默认匹配'}`
              : '恢复在售现货状态'
            : '更新商品类目/属性/交付说明'
        );
        return { ...prev, products, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`已保存「${targetTitle}」的修改`);
    },
    [createLog, notify]
  );

  const rejectProduct = useCallback(
    (productId, reason) => {
      const cleanReason = String(reason || '').trim() || '商品信息或图片不符合展示规范，请修正后重提';
      let targetTitle = '';
      setState((prev) => {
        const products = prev.products.map((p) => {
          if (p.id !== productId) return p;
          targetTitle = p.title;
          return {
            ...p,
            auditStatus: 'REJECTED',
            rejectReason: cleanReason,
            inHomeSpecial: false,
            homeGalleryPinned: false,
            auditedBy: currentRole.label,
            auditedAt: Date.now()
          };
        });
        const log = createLog('product', productId, targetTitle || productId, '商品驳回修改', `原因：${cleanReason}`);
        return { ...prev, products, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`已驳回商品「${targetTitle}」`, 'warning');
    },
    [currentRole.label, createLog, notify]
  );

  const offlineProduct = useCallback(
    (productId, reason = '运营手动下架') => {
      let targetTitle = '';
      setState((prev) => {
        const products = prev.products.map((p) => {
          if (p.id !== productId) return p;
          targetTitle = p.title;
          return {
            ...p,
            auditStatus: 'OFFLINE',
            rejectReason: reason,
            inHomeSpecial: false,
            homeGalleryPinned: false,
            auditedBy: currentRole.label,
            auditedAt: Date.now()
          };
        });
        const log = createLog('product', productId, targetTitle || productId, '商品下架', reason);
        return { ...prev, products, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`已下架商品「${targetTitle}」`, 'warning');
    },
    [currentRole.label, createLog, notify]
  );

  // -----------------------------------------------------------------------
  // 3. 展示顺序与推荐位发布
  // -----------------------------------------------------------------------
  const publishDisplayOrder = useCallback(
    (section, payload, summaryText) => {
      setState((prev) => {
        let next = { ...prev };
        if (section === 'banners') {
          next.banners = payload;
        } else if (section === 'products') {
          const patchMap = new Map(payload.map((item) => [item.id, item]));
          next.products = prev.products.map((p) => {
            const patch = patchMap.get(p.id);
            return patch ? { ...p, ...patch } : p;
          });
        } else if (section === 'brands') {
          const patchMap = new Map(payload.map((item) => [item.id, item]));
          next.brands = prev.brands.map((b) => {
            const patch = patchMap.get(b.id);
            return patch ? { ...b, ...patch } : b;
          });
        } else if (section === 'factories') {
          next.factories = payload;
        }
        const log = createLog('sort', section, summaryText || section, '发布排序生效', summaryText || '更新展示顺序配置');
        next.auditLogs = [log, ...prev.auditLogs];
        return next;
      });
      notify(`排序已发布生效：${summaryText || section}`);
    },
    [createLog, notify]
  );

  // -----------------------------------------------------------------------
  // 4. 预约与色板跟进台
  // -----------------------------------------------------------------------
  const updateAppointment = useCallback(
    (appointmentId, patch) => {
      let targetName = '';
      setState((prev) => {
        const appointments = prev.appointments.map((a) => {
          if (a.id !== appointmentId) return a;
          targetName = a.targetName;
          return {
            ...a,
            ...patch,
            updatedAt: Date.now()
          };
        });
        const log = createLog(
          'appointment',
          appointmentId,
          targetName || appointmentId,
          '更新预约/色板状态',
          `${patch.statusText || patch.status || ''}${patch.trackingNo ? ` · 快递单号：${patch.trackingNo}` : ''}`
        );
        return { ...prev, appointments, auditLogs: [log, ...prev.auditLogs] };
      });
      notify(`已更新预约记录「${targetName}」`);
    },
    [createLog, notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = buildInitialAdminState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('已重置为小程序同源初始演示数据');
  }, [notify]);

  const counts = useMemo(() => {
    const pendingMerchants = state.merchants.filter((m) => m.auditStatus === 'PENDING').length;
    const pendingProducts = state.products.filter((p) => p.auditStatus === 'PENDING').length;
    const pendingAppointments = state.appointments.filter((a) => a.status === 'PENDING').length;
    return { pendingMerchants, pendingProducts, pendingAppointments };
  }, [state.merchants, state.products, state.appointments]);

  const value = useMemo(
    () => ({
      state,
      counts,
      currentRole,
      setCurrentRole,
      toasts,
      liveAnnouncement,
      announce,
      notify,
      approveMerchant,
      rejectMerchant,
      toggleSuspendMerchant,
      approveProduct,
      batchApproveProducts,
      updateProductFields,
      rejectProduct,
      offlineProduct,
      publishDisplayOrder,
      updateAppointment,
      resetDemoData
    }),
    [
      state,
      counts,
      currentRole,
      toasts,
      liveAnnouncement,
      announce,
      notify,
      approveMerchant,
      rejectMerchant,
      toggleSuspendMerchant,
      approveProduct,
      batchApproveProducts,
      updateProductFields,
      rejectProduct,
      offlineProduct,
      publishDisplayOrder,
      updateAppointment,
      resetDemoData
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
