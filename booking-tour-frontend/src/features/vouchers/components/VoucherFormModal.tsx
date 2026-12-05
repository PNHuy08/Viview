"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, RotateCw, Save, Ticket, X } from "lucide-react";
import type { TourCard } from "@/features/tours/types/tour";
import type {
  DiscountType,
  Voucher,
  VoucherFormErrors,
  VoucherFormValues,
} from "../types/voucher";
import {
  VOUCHER_CODE_MAX_LENGTH,
  describeVoucher,
  emptyVoucherForm,
  toFormValues,
  validateVoucherForm,
} from "../utils/voucherUtils";

interface VoucherFormModalProps {
  /** Voucher being edited, or null when creating. Mount the modal with a `key` so the form resets per voucher. */
  editing: Voucher | null;
  tours: TourCard[];
  saving: boolean;
  /** Error from the server (e.g. duplicate code), shown at the top of the modal. */
  serverError: string | null;
  onClose: () => void;
  onSubmit: (values: VoucherFormValues) => void;
}

const inputClass =
  "w-full rounded-xl border px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium disabled:bg-slate-100 disabled:opacity-75";

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 mb-1.5">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>
      )}
    </div>
  );
}

/** Preview line under the form, built from what has been typed so far. */
function buildPreview(values: VoucherFormValues, tours: TourCard[]): string | null {
  const percent = Number(values.discountPercent);
  const amount = Number(values.discountValue);
  // const valid =
  //   values.voucherType === "PERCENTAGE"
  //     ? values.discountPercent.trim() !== "" && percent > 0 && percent <= 100
  //     : values?.discountValue.trim() !== "" && amount > 0;
  // if (!valid) return null;

  const maxDiscount = Number(values.maxDiscount);
  const minOrder = Number(values.minOrderAmount);
  const tourName = tours.find((t) => String(t.id) === values.tourId)?.title;

  return describeVoucher(
    {
      id: 0,
      voucherCode: values.voucherCode,
      tourId: Number(values.tourId),
      voucherType: values.voucherType,
      discountPercent: values.voucherType === "PERCENTAGE" ? percent : null,
      discountValue: values.voucherType === "FIXED_AMOUNT" ? amount : null,
      maxDiscount:
        values.voucherType === "PERCENTAGE" && values.maxDiscount.trim() !== "" && maxDiscount > 0
          ? maxDiscount
          : null,
      minOrderAmount: values.minOrderAmount.trim() !== "" && minOrder > 0 ? minOrder : 0,
      validFrom: "",
      validTo: "",
      usageLimit: null,
      perUserLimit: null,
      usedCount: 0,
      isActive: true,
    },
    tourName,
  );
}

export default function VoucherFormModal({
  editing,
  tours,
  saving,
  serverError,
  onClose,
  onSubmit,
}: VoucherFormModalProps) {
  const [values, setValues] = useState<VoucherFormValues>(() =>
    editing ? toFormValues(editing) : emptyVoucherForm(tours[0]?.id),
  );
  const [errors, setErrors] = useState<VoucherFormErrors>({});

  const usedCount = editing?.usedCount ?? 0;
  const codeLocked = Boolean(editing) && usedCount > 0;
  const preview = buildPreview(values, tours);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  const setField = <K extends keyof VoucherFormValues>(key: K, value: VoucherFormValues[K]) => {
    console.log(">>>KEY: ",key)
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const found = validateVoucherForm(values, { usedCount: editing?.usedCount });
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  };

  const borderOf = (key: keyof VoucherFormValues) =>
    errors[key] ? "border-rose-300" : "border-slate-200";

  const typeButton = (type: DiscountType, label: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={values.voucherType === type}
      onClick={() => setField("voucherType", type)}
      className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
        values.voucherType === type
          ? "bg-white text-teal-800 shadow-2xs"
          : "text-slate-500 hover:text-slate-800"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editing ? "Cập nhật mã khuyến mãi" : "Tạo mã khuyến mãi mới"}
        className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <Ticket size={20} className="text-teal-700 shrink-0" />
            <h3 className="text-base font-extrabold text-slate-900">
              {editing ? "Cập Nhật Mã Khuyến Mãi" : "Tạo Mã Khuyến Mãi Mới"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Đóng"
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-4">
          {serverError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertTriangle size={14} className="shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field
              label="Mã voucher"
              required
              error={errors.voucherCode}
              hint={codeLocked ? "Mã đã có người dùng nên không thể đổi." : "Khách nhập mã này khi đặt tour."}
            >
              <input
                type="text"
                value={values.voucherCode}
                maxLength={VOUCHER_CODE_MAX_LENGTH}
                disabled={codeLocked}
                onChange={(e) => setField("voucherCode", e.target.value.toUpperCase())}
                placeholder="VD: SUMMER2026"
                className={`${inputClass} ${borderOf("voucherCode")} font-mono`}
              />
            </Field>

            <Field label="Tour áp dụng" required error={errors.tourId}>
              <select
                value={values.tourId}
                onChange={(e) => setField("tourId", e.target.value)}
                className={`${inputClass} ${borderOf("tourId")} cursor-pointer`}
              >
                <option value="" disabled>
                  -- Chọn tour áp dụng --
                </option>
                {tours.map((tour) => (
                  <option key={tour.id} value={tour.id}>
                    {tour.title} ({tour.tourCode})
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Loại giảm giá <span className="text-rose-500">*</span>
            </label>
            <div role="radiogroup" aria-label="Loại giảm giá" className="flex gap-1 bg-slate-100 p-1 rounded-xl">
              {typeButton("PERCENTAGE", "Giảm theo %")}
              {typeButton("FIXED_AMOUNT", "Giảm số tiền cố định")}
            </div>
          </div>

          {values.voucherType === "PERCENTAGE" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Field label="Phần trăm giảm (%)" required error={errors.discountPercent}>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={values.discountPercent}
                  onChange={(e) => setField("discountPercent", e.target.value)}
                  placeholder="VD: 15"
                  className={`${inputClass} ${borderOf("discountPercent")}`}
                />
              </Field>

              <Field
                label="Giảm tối đa (đ)"
                error={errors.maxDiscount}
                hint="Để trống = không giới hạn mức giảm."
              >
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={values.maxDiscount}
                  onChange={(e) => setField("maxDiscount", e.target.value)}
                  placeholder="VD: 1000000"
                  className={`${inputClass} ${borderOf("maxDiscount")}`}
                />
              </Field>
            </div>
          ) : (
            <Field label="Số tiền giảm (đ)" required error={errors.discountValue}>
              <input
                type="number"
                min={0}
                step={1000}
                value={values.discountValue}
                onChange={(e) => setField("discountValue", e.target.value)}
                placeholder="VD: 500000"
                className={`${inputClass} ${borderOf("discountValue")}`}
              />
            </Field>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field
              label="Đơn tối thiểu (đ)"
              error={errors.minOrderAmount}
              hint="Để trống = áp dụng cho mọi giá trị đơn."
            >
              <input
                type="number"
                min={0}
                step={1000}
                value={values.minOrderAmount}
                onChange={(e) => setField("minOrderAmount", e.target.value)}
                placeholder="VD: 3000000"
                className={`${inputClass} ${borderOf("minOrderAmount")}`}
              />
            </Field>

            <Field
              label="Giới hạn lượt dùng"
              error={errors.usageLimit}
              hint="Để trống = không giới hạn."
            >
              <input
                type="number"
                min={1}
                step={1}
                value={values.usageLimit}
                onChange={(e) => setField("usageLimit", e.target.value)}
                placeholder="VD: 200"
                className={`${inputClass} ${borderOf("usageLimit")}`}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field
              label="Giới hạn mỗi khách"
              error={errors.perUserLimit}
              hint="Số lần một khách được dùng mã. Để trống = không giới hạn."
            >
              <input
                type="number"
                min={1}
                step={1}
                value={values.perUserLimit}
                onChange={(e) => setField("perUserLimit", e.target.value)}
                placeholder="VD: 1"
                className={`${inputClass} ${borderOf("perUserLimit")}`}
              />
            </Field>

            {editing && (
              <Field label="Đã sử dụng">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700">
                  {usedCount} lượt
                </div>
              </Field>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Bắt đầu" required error={errors.validFrom}>
              <input
                type="datetime-local"
                value={values.validFrom}
                onChange={(e) => setField("validFrom", e.target.value)}
                className={`${inputClass} ${borderOf("validFrom")}`}
              />
            </Field>

            <Field label="Kết thúc" required error={errors.validTo}>
              <input
                type="datetime-local"
                value={values.validTo}
                onChange={(e) => setField("validTo", e.target.value)}
                className={`${inputClass} ${borderOf("validTo")}`}
              />
            </Field>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(e) => setField("isActive", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-teal-700"
            />
            Kích hoạt ngay
          </label>

          {preview && (
            <div className="rounded-xl border border-dashed border-teal-300 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-800">
              <span className="font-bold">Xem trước: </span>
              {preview}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 px-5 py-2 bg-[#0f766e] hover:bg-[#115e59] text-white rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-60 cursor-pointer"
            >
              {saving ? <RotateCw size={14} className="animate-spin" /> : <Save size={14} />}
              {editing ? "Lưu Thay Đổi" : "Tạo Mã"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
