import '@mantine/charts/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/tiptap/styles.css';
import 'tiptap-extension-resizable-image/styles.css';

import { Metadata } from 'next';
import LayoutAdmin from '~/app/admin/layout-admin';

export const metadata: Metadata = {
  title: {
    default: 'Tổng quan ',
    template: '%s | ADMIN DASHBOARD'
  }
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <LayoutAdmin children={children} />;
}
