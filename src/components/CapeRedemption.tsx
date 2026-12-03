import { useEffect, useRef } from "react";
import { TicketIcon as Ticket } from "@phosphor-icons/react";
import { invoke } from "../services/invoke";
import { LockerInlineAction } from "./LockerInlineAction";

export type CosmeticUnlock = { accountId: string; id: string; name: string; textureUrl?: string };

export function CapeRedemption({ accountId, onClaim, onCosmeticUnlock, onNotify }: {
  accountId?: string;
  onClaim: (id: string) => void;
  onCosmeticUnlock?: (item: CosmeticUnlock) => void;
  onNotify: (message: string, kind?: "success" | "error") => void;
}) {
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  return <LockerInlineAction label="Redeem code" icon={Ticket} field="Enter cloak code" submitLabel="Claim cloak"
    placeholder={accountId ? "Enter code" : "Sign in to Minecraft to redeem"} signedOut={!accountId}
    maxLength={80} pending="Redeeming…" submit={async code => {
      const result = await invoke<{id: string; name: string; alreadyClaimed: boolean}>("cosmetics_request", {
        method: "POST", path: "/v1/capes/redeem", body: { code }, accountId,
      });
      if (!result.alreadyClaimed && accountId && onCosmeticUnlock) {
        onCosmeticUnlock({ accountId, id: result.id, name: result.name });
      } else if (alive.current) {
        onClaim(result.id);
      }
      return result.alreadyClaimed ? "Already claimed" : "Redeemed";
    }} onError={message => {
      onNotify(message, "error");
      if (/maximum number of redemptions/i.test(message)) return "Code fully redeemed";
      if (/expired/i.test(message)) return "Code expired";
      if (/already been claimed/i.test(message)) return "Already claimed";
      if (/already have/i.test(message)) return "Already owned";
      if (/invalid|doesn't look right|unavailable/i.test(message)) return "Invalid code";
      return "Couldn’t redeem";
    }}/>;
}
