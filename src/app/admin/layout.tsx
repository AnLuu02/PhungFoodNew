import { Metadata } from 'next';
import LayoutAdmin from '~/app/admin/layout-admin';

export const metadata: Metadata = {
  title: {
    default: 'Tổng quan ',
    absolute: 'Tổng quan',
    template: '%s | ADMIN DASHBOARD'
  }
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <LayoutAdmin children={children} />;
}
