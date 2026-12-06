import React, { useState } from 'react';
import { CalendarClock, BookOpen, History, Save, Truck } from 'lucide-react';
import { useAdmin } from '../store/adminStore';
import { StatusBadge } from '../components/StatusBadge';
import { CONSTANTS, ADVISOR_LIST, formatShortDate } from '../utils/constantsHelper';

const SUB_TABS = [
  { key: 'appointments', label: '预约与色板跟进台', icon: CalendarClock },
  { key: 'logs', label: '操作审计日志', icon: History },
  { key: 'dictionary', label: '小程序同步字典（只读）', icon: BookOpen }
];

const APPT_STATUS_OPTIONS = [
  { value: 'PENDING', label: '待顾问确认', text: '已提交 · 顾问确认中' },
  { value: 'CONFIRMED', label: '已确认档期', text: '已确认档期 · 准备接待' },
  { value: 'SHIPPED', label: '色板已寄出', text: '色板已寄出 · 运输中' },
  { value: 'DONE', label: '已完成', text: '已完成看样/寄样' },
  { value: 'CANCELLED', label: '已取消', text: '已取消' }
];

export function OperationsPage() {
  const { state, updateAppointment } = useAdmin();
  const [subTab, setSubTab] = useState('appointments');
  const [apptFilter, setApptFilter] = useState('ALL');
  const [editingDrafts, setEditingDrafts] = useState({});
  const [logFilter, setLogFilter] = useState('ALL');

  const getDraft = (appt) =>
    editingDrafts[appt.id] || {
      status: appt.status,
      advisorName: appt.advisorName || ADVISOR_LIST[0],
      trackingNo: appt.trackingNo || '',
      followUpNote: appt.followUpNote || ''
    };

  const setDraftField = (appt, field, value) => {
    const cur = getDraft(appt);
    setEditingDrafts((prev) => ({
      ...prev,
      [appt.id]: { ...cur, [field]: value }
    }));
  };

  const handleSaveAppointment = (appt) => {
    const d = getDraft(appt);
    const matchedOpt = APPT_STATUS_OPTIONS.find((o) => o.value === d.status);
    updateAppointment(appt.id, {
      status: d.status,
      statusText: matchedOpt ? matchedOpt.text : appt.statusText,
      advisorName: d.advisorName,
      trackingNo: d.trackingNo,
      followUpNote: d.followUpNote
    });
  };

  const filteredAppointments = state.appointments.filter((a) =>
    apptFilter === 'ALL' ? true : a.status === apptFilter
  );

  const filteredLogs = state.auditLogs.filter((l) =>
    logFilter === 'ALL' ? true : l.targetType === logFilter
  );

  return (
    <div className="space-y-5 p-7">
      {/* 子页签 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setSubTab(t.key)}
              className={`btn-press inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-coral text-white shadow-sm'
                  : 'bg-white text-ink-secondary border border-line hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. 预约与色板跟进台 */}
      {subTab === 'appointments' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {[{ value: 'ALL', label: '全部记录' }, ...APPT_STATUS_OPTIONS].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setApptFilter(opt.value)}
                className={`btn-press rounded-full px-3 py-1 text-xs font-medium ${
                  apptFilter === opt.value
                    ? 'bg-coral-tint text-coral border border-[#F7D2D4]'
                    : 'bg-white text-ink-secondary border border-line hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredAppointments.map((appt) => {
              const d = getDraft(appt);
              return (
                <div
                  key={appt.id}
                  className="rounded-panel border border-line bg-white p-5 shadow-card space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-coral-tint px-2.5 py-0.5 text-[11px] font-semibold text-coral">
                          {appt.type}
                        </span>
                        <span className="text-sm font-semibold text-ink">{appt.targetName}</span>
                        <StatusBadge status={appt.status} />
                      </div>
                      <div className="mt-1.5 text-xs text-ink-secondary">
                        联系人：{appt.contact} · 期望时间：{appt.timeText} · 提交于{' '}
                        <span className="tabular-nums">{formatShortDate(appt.createdAt)}</span>
                      </div>
                      {appt.remark && (
                        <div className="mt-1 text-xs text-ink-secondary">
                          <span className="text-ink-muted">设计师备注：</span>
                          {appt.remark}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] text-ink-muted tabular-nums">{appt.id}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 border-t border-line pt-3 md:grid-cols-12">
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-[11px] text-ink-muted">处理状态</label>
                      <select
                        value={d.status}
                        onChange={(e) => setDraftField(appt, 'status', e.target.value)}
                        className="w-full rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs focus:border-coral focus:outline-none"
                      >
                        {APPT_STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="mb-1 block text-[11px] text-ink-muted">负责选品顾问</label>
                      <select
                        value={d.advisorName}
                        onChange={(e) => setDraftField(appt, 'advisorName', e.target.value)}
                        className="w-full rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs focus:border-coral focus:outline-none"
                      >
                        {ADVISOR_LIST.map((adv) => (
                          <option key={adv} value={adv}>
                            {adv}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="mb-1 flex items-center gap-1 text-[11px] text-ink-muted">
                        <Truck className="h-3 w-3" />
                        色板快递单号（选填）
                      </label>
                      <input
                        type="text"
                        value={d.trackingNo}
                        onChange={(e) => setDraftField(appt, 'trackingNo', e.target.value)}
                        placeholder="如 SF1689..."
                        className="w-full rounded-xl border border-line px-2.5 py-1.5 text-xs tabular-nums focus:border-coral focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="mb-1 block text-[11px] text-ink-muted">顾问跟进备注</label>
                      <input
                        type="text"
                        value={d.followUpNote}
                        onChange={(e) => setDraftField(appt, 'followUpNote', e.target.value)}
                        placeholder="回写给设计师看的进度..."
                        className="w-full rounded-xl border border-line px-2.5 py-1.5 text-xs focus:border-coral focus:outline-none"
                      />
                    </div>
                    <div className="flex items-end md:col-span-1">
                      <button
                        type="button"
                        onClick={() => handleSaveAppointment(appt)}
                        className="btn-press flex w-full items-center justify-center gap-1 rounded-xl bg-coral px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#C6454A]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        保存
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. 操作审计日志 */}
      {subTab === 'logs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'ALL', label: '全部操作' },
              { key: 'merchant', label: '商家审核' },
              { key: 'product', label: '商品审核/纠偏' },
              { key: 'sort', label: '展示排序发布' },
              { key: 'appointment', label: '预约/色板' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setLogFilter(item.key)}
                className={`btn-press rounded-full px-3 py-1 text-xs font-medium ${
                  logFilter === item.key
                    ? 'bg-coral-tint text-coral border border-[#F7D2D4]'
                    : 'bg-white text-ink-secondary border border-line'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-panel border border-line bg-white shadow-card">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-[#FAFAFA] text-[11px] font-medium text-ink-secondary">
                  <th className="px-5 py-3">时间</th>
                  <th className="px-4 py-3">操作动作</th>
                  <th className="px-4 py-3">操作对象</th>
                  <th className="px-4 py-3">详细说明</th>
                  <th className="px-5 py-3 text-right">操作员</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-5 py-3 text-[11px] text-ink-secondary tabular-nums">
                      {formatShortDate(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">{log.action}</td>
                    <td className="px-4 py-3 font-medium text-coral">{log.targetName}</td>
                    <td className="px-4 py-3 text-ink-secondary">{log.detail}</td>
                    <td className="px-5 py-3 text-right text-ink-secondary">{log.operator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. 小程序同步枚举字典（只读） */}
      {subTab === 'dictionary' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-panel border border-line bg-white p-5 shadow-card space-y-2.5">
            <h3 className="text-xs font-semibold text-ink">双轨身份体系（ROLE_TYPES）</h3>
            {CONSTANTS.ROLE_TYPES.map((r) => (
              <div key={r.key} className="rounded-xl bg-[#FAFAFA] p-3 text-xs border border-line/70">
                <div className="font-semibold text-ink">
                  {r.label} <span className="ml-1 text-[11px] font-normal text-coral">{r.badge}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {r.subRoles.map((sr) => (
                    <span key={sr} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] border border-line">
                      {sr}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-panel border border-line bg-white p-5 shadow-card space-y-3">
            <h3 className="text-xs font-semibold text-ink">杭州 13 区县市 & 商家发品属性</h3>
            <div>
              <div className="mb-1 text-[11px] text-ink-muted">杭州 13 区县市</div>
              <div className="flex flex-wrap gap-1.5">
                {CONSTANTS.HANGZHOU_DISTRICTS.map((d) => (
                  <span key={d} className="rounded-full bg-[#FAFAFA] border border-line px-2.5 py-0.5 text-[11px]">
                    {d}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div>
                <div className="mb-1 text-ink-muted">商品状态</div>
                <div className="space-y-1">
                  {CONSTANTS.PRODUCT_STATUS_OPTIONS.map((x) => (
                    <div key={x} className="rounded bg-[#FAFAFA] px-2 py-0.5 border border-line">
                      {x}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1 text-ink-muted">价格承诺</div>
                <div className="space-y-1">
                  {CONSTANTS.PRICE_PROMISE_OPTIONS.map((x) => (
                    <div key={x} className="rounded bg-coral-tint px-2 py-0.5 text-coral">
                      {x}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1 text-ink-muted">提供服务</div>
                <div className="space-y-1">
                  {CONSTANTS.SERVICE_OPTIONS.map((x) => (
                    <div key={x} className="rounded bg-[#EEF8F3] px-2 py-0.5 text-[#1E7E52]">
                      {x}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-panel border border-line bg-white p-5 shadow-card space-y-2.5">
            <h3 className="text-xs font-semibold text-ink">主材 10 大品类 & 全屋定制 9 大品类</h3>
            <div className="text-[11px] text-ink-muted">主材/硬装</div>
            <div className="flex flex-wrap gap-1.5">
              {CONSTANTS.MATERIAL_CATEGORIES.map((c) => (
                <span key={c} className="rounded-full bg-[#F2F5F8] px-2.5 py-0.5 text-[11px] text-[#2B4C6F]">
                  {c}
                </span>
              ))}
            </div>
            <div className="pt-1 text-[11px] text-ink-muted">全屋定制</div>
            <div className="flex flex-wrap gap-1.5">
              {CONSTANTS.CUSTOM_CATEGORIES.map((c) => (
                <span key={c} className="rounded-full bg-[#F7F3EE] px-2.5 py-0.5 text-[11px] text-[#8A5D36]">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-panel border border-line bg-white p-5 shadow-card space-y-2.5">
            <h3 className="text-xs font-semibold text-ink">家具一二级分类树 & 工厂工艺</h3>
            <div className="space-y-1.5 text-[11px]">
              {Object.entries(CONSTANTS.FURN_TAXONOMY).map(([l1, subs]) => (
                <div key={l1} className="flex items-start gap-2">
                  <span className="w-20 shrink-0 font-semibold text-ink">{l1}：</span>
                  <span className="text-ink-secondary">{subs.join(' / ')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
