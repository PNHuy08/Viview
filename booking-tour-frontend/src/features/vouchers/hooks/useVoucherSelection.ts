"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { voucherService } from "../services/voucherService";
import type { AppliedVoucher, CustomerVoucher, VoucherUnavailableReason } from "../types/voucher";
import { buildVoucherItems, mapVoucherError } from "../utils/customerVoucherUtils";

/** Wait this long after the guest count changes before asking the backend for the new discount. */
const REAPPLY_DELAY_MS = 400;

export interface UseVoucherSelectionInput {
  tourId?: number;
  tourDepartureId?: number;
  ticketQuantity: number;
  childQuantity: number;
  /** Subtotal with the backend's pricing rule (`calculateBookingSubtotal`). */
  subtotal: number;
  /** Code restored from the booking draft. Selecting it again is attempted once the list is loaded. */
  initialCode?: string;
}

const UNAVAILABLE_NOTICE: Record<VoucherUnavailableReason, (code: string) => string> = {
  MIN_ORDER: (code) => `Mã ${code} đã bị bỏ chọn vì đơn hàng chưa đạt giá trị tối thiểu.`,
  USED_UP: (code) => `Mã ${code} đã hết lượt sử dụng.`,
  USER_LIMIT: (code) => `Bạn đã dùng hết lượt cho mã ${code}.`,
};

/**
 * Single-choice voucher selection for the booking panel and the checkout page.
 *
 * - The list is the tour's valid vouchers; each is available or not for the current subtotal.
 * - Selecting an available voucher calls the Apply Voucher API. The discount shown afterwards is the backend's.
 * - When the guest count changes, a selected voucher that is no longer available is cleared with a notice;
 *   otherwise it is re-applied (debounced), because a percentage discount depends on the subtotal.
 * - Logged out: the choice is kept as "pending" (no API call) and is applied once the customer is logged in.
 */
export function useVoucherSelection({
  tourId,
  tourDepartureId,
  ticketQuantity,
  childQuantity,
  subtotal,
  initialCode,
}: UseVoucherSelectionInput) {
  const [reloadToken, setReloadToken] = useState(0);
  const [loaded, setLoaded] = useState<{
    key: string;
    list: CustomerVoucher[];
    error: string | null;
  } | null>(null);

  const [selectedCode, setSelectedCode] = useState<string | null>(initialCode ?? null);
  const [seenInitialCode, setSeenInitialCode] = useState(initialCode);
  const [appliedState, setAppliedState] = useState<{ result: AppliedVoucher; key: string } | null>(null);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Request counter: a slow, older answer must not overwrite a newer one.
  const requestCounter = useRef(0);
  const inFlightKey = useRef<string | null>(null);

  // The checkout page learns its code only after the draft is loaded. Adjusting state while rendering is the
  // documented way to react to a changed prop without an effect.
  if (initialCode !== seenInitialCode) {
    setSeenInitialCode(initialCode);
    if (initialCode) {
      setSelectedCode(initialCode);
      setAppliedState(null);
      setApplyError(null);
      setNotice(null);
    }
  }

  // ---- Load the tour's vouchers ----
  const loadKey = tourId ? `${tourId}:${reloadToken}` : null;

  useEffect(() => {
    if (!tourId || !loadKey) return;
    let cancelled = false;

    voucherService.getVouchersForTour(tourId).then(
      (list) => {
        if (!cancelled) setLoaded({ key: loadKey, list, error: null });
      },
      (error: unknown) => {
        if (!cancelled) {
          setLoaded({
            key: loadKey,
            list: [],
            error: getErrorMessage(error, "Không tải được danh sách mã giảm giá."),
          });
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [tourId, loadKey]);

  const ready = loadKey !== null && loaded?.key === loadKey;
  const loading = loadKey !== null && !ready;
  const vouchers = useMemo(() => (ready && loaded ? loaded.list : []), [ready, loaded]);
  const loadError = ready && loaded ? loaded.error : null;

  const items = useMemo(() => buildVoucherItems(vouchers, subtotal), [vouchers, subtotal]);

  const selectedItem = selectedCode
    ? items.find((item) => item.voucher.voucherCode === selectedCode)
    : undefined;

  // A selected voucher that is no longer usable (guests removed, used up, gone from the list) is cleared.
  if (selectedCode && ready && (!selectedItem || !selectedItem.availability.available)) {
    const reason = selectedItem?.availability.reason;
    setSelectedCode(null);
    setAppliedState(null);
    setNotice(reason ? UNAVAILABLE_NOTICE[reason](selectedCode) : `Mã ${selectedCode} không còn khả dụng.`);
  }

  const loggedIn = authSession.isAuthenticated();
  const requestKey = selectedCode
    ? `${selectedCode}|${tourDepartureId ?? ""}|${ticketQuantity}|${childQuantity}`
    : null;
  const applied = appliedState && appliedState.key === requestKey ? appliedState.result : null;
  const canApply = Boolean(selectedCode && loggedIn && tourDepartureId);

  const runApply = useCallback(
    async (code: string, key: string) => {
      if (!tourDepartureId || !tourId) return;

      const id = ++requestCounter.current;
      inFlightKey.current = key;
      setApplying(true);
      setApplyError(null);

      try {
        const result = await voucherService.applyVoucher(
          { voucherCode: code, tourDepartureId, ticketQuantity, childQuantity },
          { subtotal, tourId },
        );
        if (id !== requestCounter.current) return;
        setAppliedState({ result, key });
      } catch (error: unknown) {
        if (id !== requestCounter.current) return;
        setSelectedCode(null);
        setAppliedState(null);
        setApplyError(mapVoucherError(error));
      } finally {
        if (id === requestCounter.current) {
          inFlightKey.current = null;
          setApplying(false);
        }
      }
    },
    [tourDepartureId, tourId, ticketQuantity, childQuantity, subtotal],
  );

  // (Re-)apply after the guest count changed, or for a code restored from the draft.
  const selectedAvailable = Boolean(selectedItem?.availability.available);
  useEffect(() => {
    if (!selectedCode || !requestKey || !canApply || !selectedAvailable) return;
    if (appliedState?.key === requestKey || inFlightKey.current === requestKey) return;

    const timer = setTimeout(
      () => {
        void runApply(selectedCode, requestKey);
      },
      appliedState ? REAPPLY_DELAY_MS : 0,
    );
    return () => clearTimeout(timer);
  }, [selectedCode, requestKey, canApply, selectedAvailable, appliedState, runApply]);

  const clear = useCallback(() => {
    requestCounter.current += 1;
    inFlightKey.current = null;
    setSelectedCode(null);
    setAppliedState(null);
    setApplying(false);
    setApplyError(null);
    setNotice(null);
  }, []);

  const select = useCallback(
    (code: string) => {
      setNotice(null);

      // Radio behaviour: clicking the selected voucher again clears it.
      if (code === selectedCode) {
        clear();
        return;
      }

      const item = items.find((candidate) => candidate.voucher.voucherCode === code);
      if (!item || !item.availability.available) return;

      setApplyError(null);

      if (!authSession.isAuthenticated()) {
        // Pending: applied on the checkout page once the customer is logged in.
        requestCounter.current += 1;
        setSelectedCode(code);
        setAppliedState(null);
        setApplying(false);
        return;
      }

      if (!tourDepartureId) return;

      setSelectedCode(code);
      void runApply(code, `${code}|${tourDepartureId}|${ticketQuantity}|${childQuantity}`);
    },
    [selectedCode, items, clear, tourDepartureId, ticketQuantity, childQuantity, runApply],
  );

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  return {
    items,
    loading,
    loadError,
    selectedCode,
    /** Backend-confirmed discount for the current guests, or null (none selected, still applying, or logged out). */
    applied,
    /** A request is running, or one is about to run for the current selection. */
    busy: applying || (canApply && !applied),
    /** Selected while logged out: not applied yet. */
    pendingCode: selectedCode && !loggedIn ? selectedCode : null,
    applyError,
    notice,
    select,
    clear,
    reload,
  };
}

export type VoucherSelection = ReturnType<typeof useVoucherSelection>;
