import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import type { Booking, CompletedBooking } from "./db.js";

export type Payment = {
  authorize(booking: Booking): void;
  cancel(booking: Booking): void;
  complete(booking: CompletedBooking, hostId: number): void;
};

function keyFromEnvFile(envFile: string | undefined): string | undefined {
  if (envFile === undefined || !existsSync(envFile)) return undefined;
  return parseEnv(readFileSync(envFile, "utf8")).PAYMENT_API_KEY;
}

export function createPayment(env: Record<string, string | undefined>, envFile?: string): Payment {
  const key = env.PAYMENT_API_KEY || keyFromEnvFile(envFile);
  if (!key) {
    console.log("[payment] PAYMENT_API_KEY not set, copy .env.example to .env (payments are simulated either way)");
  }
  return {
    authorize(booking) {
      console.log(`[payment] authorize booking ${booking.id}: ${booking.pricePreviewCents} ct (simulated)`);
    },
    cancel(booking) {
      if (booking.cancellationFeeCents) {
        console.log(
          `[payment] charge cancellation fee for booking ${booking.id}: ${booking.cancellationFeeCents} ct (simulated)`,
        );
      } else {
        console.log(`[payment] release booking ${booking.id}: no fee (simulated)`);
      }
    },
    complete(booking, hostId) {
      const { totalCents, payoutCents, platformFeeCents } = booking.completion;
      console.log(
        `[payment] charge booking ${booking.id}: ${totalCents} ct, payout to host ${hostId}: ${payoutCents} ct, platform fee ${platformFeeCents} ct (simulated)`,
      );
    },
  };
}
