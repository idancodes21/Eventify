const PAYSTACK_BASE_URL = "https://api.paystack.co";

function getPaystackHeaders() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }

  return {
    Authorization: `Bearer ${secretKey}`,
    "Content-Type": "application/json",
  };
}

export interface PaystackBank {
  id: number;
  name: string;
  code: string;
  longcode: string;
  active: boolean;
}

export async function getPaystackBanks(): Promise<PaystackBank[]> {
  const response = await fetch(
    `${PAYSTACK_BASE_URL}/bank?country=nigeria&perPage=100`,
    {
      headers: getPaystackHeaders(),
      cache: "no-store",
    },
  );

  const data = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(
      data.message ?? "Failed to retrieve Paystack banks.",
    );
  }

  return data.data;
}

interface CreatePaystackSubaccountInput {
  businessName: string;
  bankCode: string;
  accountNumber: string;
  email?: string;
  contactName?: string;
  contactPhone?: string;
}

export async function createPaystackSubaccount(
  values: CreatePaystackSubaccountInput,
) {
  const response = await fetch(`${PAYSTACK_BASE_URL}/subaccount`, {
    method: "POST",
    headers: getPaystackHeaders(),
    body: JSON.stringify({
      business_name: values.businessName,
      settlement_bank: values.bankCode,
      account_number: values.accountNumber,

      // Eventify's platform share.
      // Keep this at 0 until we decide our commission.
      percentage_charge: 0,

      primary_contact_email: values.email,
      primary_contact_name: values.contactName,
      primary_contact_phone: values.contactPhone,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(
      data.message ?? "Failed to create Paystack account.",
    );
  }

  return data.data;
}