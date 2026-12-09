import snapshot from '../data/seedSnapshot.json';

export const CONSTANTS = snapshot.constants;

export function mapFurnitureToFactoryCraft(catL1) {
  if (catL1 === '沙发') return '软体沙发厂';
  if (catL1 === '餐桌餐椅' || catL1 === '茶几电视柜') return '岩板/奢石厂';
  if (catL1 === '软装摆件') return '灯饰/软装厂';
  return '实木家具厂';
}

export function calcDiscountRate(price, origPrice) {
  if (!price || !origPrice || origPrice <= price) return null;
  const rate = (price / origPrice) * 10;
  return Number(rate.toFixed(1));
}

export function checkPricePromiseWarning(product) {
  if (!product) return null;
  const price = Number(product.price) || 0;
  const orig = Number(product.origPrice) || 0;
  if (price <= 0) return '标价必须大于 0';
  if (orig > 0 && orig <= price) {
    return '标价大于或等于市场参考价，请核验是否填反';
  }
  if (product.pricePromise === '低于出厂价' || product.pricePromise === '成本价') {
    if (!orig) return `承诺「${product.pricePromise}」但未填写市场参考价，建议补齐参考价供设计师比对`;
    if (price / orig > 0.78) return `承诺「${product.pricePromise}」但当前折扣高于 7.8 折，请核实价格真实性`;
  }
  return null;
}

export function formatTime(ts) {
  if (!ts) return '-';
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatShortDate(ts) {
  if (!ts) return '-';
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const MERCHANT_REJECT_REASONS = [
  '门头或营业执照照片不清晰',
  '非杭州及周边产业带本地货源',
  '工厂工艺、交期或起订信息缺失',
  '联系人电话/微信无法核通',
  '品牌代理授权信息待补充'
];

export const PRODUCT_REJECT_REASONS = [
  '图片含水印、二维码或联系方式',
  '实拍图过暗或分辨率过低',
  '尺寸、材质或现货说明不完整',
  '价格承诺与实际标价明显不符',
  '频道或一二级分类错放',
  '疑似非杭州本地现货或外地调货'
];

export const ADVISOR_LIST = [
  snapshot.constants?.ADVISOR_INFO?.name || '陈顾问 · 杭州选材专员',
  '林顾问 · 滨江/萧山展厅组',
  '周顾问 · 富阳/德清工厂组'
];

export const ADMIN_ROLES = [
  { key: 'super', label: '超级管理员', desc: '全量审核、排位发布与商家权限控制' },
  { key: 'auditor', label: '审核运营', desc: '专注商家与商品图文审核、分类纠偏' },
  { key: 'advisor', label: '选品顾问', desc: '预约看样/看厂排期与色板寄送跟进' }
];
