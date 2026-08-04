export type PaymentProfile = {
  name: string;
  email: string;
  subscribeToPromo?: boolean;
};

export const DEFAULT_PAYER: PaymentProfile = {
  name: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  subscribeToPromo: false,
};
