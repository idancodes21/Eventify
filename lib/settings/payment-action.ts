"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  createPaystackSubaccount,
} from "@/lib/payments/paystack";

interface ConnectPaystackValues {
  businessName: string;
  bankCode: string;
  accountNumber: string;
}

export async function connectPaystack(
  values: ConnectPaystackValues,
) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        error: "You must be logged in.",
      };
    }

    const businessName = values.businessName.trim();
    const accountNumber = values.accountNumber.trim();
    const bankCode = values.bankCode.trim();

    if (!businessName || !bankCode || !accountNumber) {
      return {
        success: false,
        error: "Please provide all required payment details.",
      };
    }

    if (!/^\d{10}$/.test(accountNumber)) {
      return {
        success: false,
        error: "Account number must contain 10 digits.",
      };
    }

    const existingAccount =
      await prisma.paymentAccount.findUnique({
        where: {
          userId_provider: {
            userId,
            provider: "PAYSTACK",
          },
        },
      });

    if (
      existingAccount?.status === "CONNECTED" &&
      existingAccount.providerAccountId
    ) {
      return {
        success: false,
        error: "Your Paystack account is already connected.",
      };
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
      },
    });

    if (!user) {
      return {
        success: false,
        error: "User not found.",
      };
    }

    const subaccount = await createPaystackSubaccount({
      businessName,
      bankCode,
      accountNumber,
      email: user.email,
      contactName: `${user.firstName} ${user.lastName}`,
      contactPhone: user.phone ?? undefined,
    });

    await prisma.paymentAccount.upsert({
      where: {
        userId_provider: {
          userId,
          provider: "PAYSTACK",
        },
      },
      create: {
        userId,
        provider: "PAYSTACK",
        providerAccountId: subaccount.subaccount_code,
        status: "CONNECTED",
      },
      update: {
        providerAccountId: subaccount.subaccount_code,
        status: "CONNECTED",
      },
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Connect Paystack error:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to connect Paystack.",
    };
  }
}