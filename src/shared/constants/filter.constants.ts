import { Period } from '../types';

export const DATA_SELECT_PERIOD: { value: Period; label: string; disabled?: boolean }[] = [
  {
    value: '_all',
    label: 'Tất cả'
  },
  {
    value: '_today',
    label: 'Hôm nay'
  },
  {
    value: '7_day',
    label: '7 ngày qua'
  },
  {
    value: '15_day',
    label: '15 ngày qua'
  },
  {
    value: '1_month',
    label: '30 ngày qua'
  },
  {
    value: '3_month',
    label: '3 tháng qua'
  },
  {
    value: '6_month',
    label: '6 tháng qua'
  },
  {
    value: '1_year',
    label: 'Năm vừa rồi'
  },
  {
    value: '_custom',
    label: 'Tùy chỉnh',
    disabled: true
  }
];
