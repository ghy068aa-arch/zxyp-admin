import React from 'react';

const STATUS_STYLES = {
  PENDING: {
    label: '待审核',
    className: 'bg-[#FEF6EB] text-[#B4690E] border-[#F8E2C2]'
  },
  APPROVED: {
    label: '已通过',
    className: 'bg-[#EEF8F3] text-[#1E7E52] border-[#CBEAD9]'
  },
  APPROVED_PRODUCT: {
    label: '已上架',
    className: 'bg-[#EEF8F3] text-[#1E7E52] border-[#CBEAD9]'
  },
  REJECTED: {
    label: '已驳回',
    className: 'bg-[#FDF1F1] text-[#D95358] border-[#F7D2D4]'
  },
  SUSPENDED: {
    label: '已停用',
    className: 'bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]'
  },
  OFFLINE: {
    label: '已下架',
    className: 'bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]'
  },
  SOLD_OUT: {
    label: '已售罄',
    className: 'bg-[#F3F4F6] text-[#52525B] border-[#E4E4E7]'
  },
  CONFIRMED: {
    label: '已确认档期',
    className: 'bg-[#EEF8F3] text-[#1E7E52] border-[#CBEAD9]'
  },
  SHIPPED: {
    label: '色板已寄出',
    className: 'bg-[#EEF4FB] text-[#2B5D95] border-[#CFE0F5]'
  },
  DONE: {
    label: '已完成',
    className: 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]'
  },
  CANCELLED: {
    label: '已取消',
    className: 'bg-[#F3F4F6] text-[#9CA3AF] border-[#E5E7EB]'
  }
};

export function StatusBadge({ status, mode = 'merchant', customLabel }) {
  const key = status === 'APPROVED' && mode === 'product' ? 'APPROVED_PRODUCT' : status;
  const conf = STATUS_STYLES[key] || {
    label: customLabel || status || '-',
    className: 'bg-gray-100 text-gray-600 border-gray-200'
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${conf.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {customLabel || conf.label}
    </span>
  );
}

export function RolePill({ label }) {
  return (
    <span className="inline-flex items-center rounded-md border border-line bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-ink whitespace-nowrap">
      {label}
    </span>
  );
}

export function ChannelPill({ kind }) {
  const map = {
    furniture: { text: '家具', cls: 'bg-[#F2F7F3] text-[#276E4B]' },
    material: { text: '主材', cls: 'bg-[#F2F5F8] text-[#2B4C6F]' },
    custom: { text: '全屋定制', cls: 'bg-[#F7F3EE] text-[#8A5D36]' },
    factory: { text: '工厂', cls: 'bg-[#F5F2F7] text-[#5D4073]' }
  };
  const info = map[kind] || { text: kind || '-', cls: 'bg-gray-100 text-gray-600' };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${info.cls}`}>
      {info.text}
    </span>
  );
}
