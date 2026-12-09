export type PageAuthProps = {
  params: { type: string };
  searchParams: { type_action?: 'change' | 'forgot'; email?: string; token?: string };
};
