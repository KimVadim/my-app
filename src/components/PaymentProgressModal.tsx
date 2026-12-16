import { Badge, Tag } from "antd";
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import { Card, Divider, Popup, ProgressCircle } from "antd-mobile";
import {
  OpportunityFieldData,
  OpportunityType,
  PaymentsFieldData,
  PaymentsType,
  Stage,
} from "../constants/appConstant.ts";
import { MODAL_TEXT, Product } from "../constants/dictionaries.ts";
import dayjs from "dayjs";

interface PaymentProgreesProps {
  setIsPaymentModal: (isOpen: boolean) => void;
  isPaymentModal: boolean;
  payments: any;
  paymentsCount: number;
  optyActiveCount: number;
  optyAllCount?: number;
}

const APARTMENT_PRODUCTS = new Set([
  String(Product.Rent170),
  String(Product.Rent180),
  String(Product.Rent185),
  String(Product.Rent190),
]);
const STORAGE_PRODUCTS = new Set([
  String(Product.StorageS),
  String(Product.StorageL),
  String(Product.StorageM),
]);

type UnitGroupProps = {
  title: string;
  unitNumbers: string[];
  min: number;
  max: number;
  paymentCounts: Record<string, number>;
  paymentDays: Record<string, string>;
};

const UnitGroup: React.FC<UnitGroupProps> = ({
  title,
  unitNumbers,
  min,
  max,
  paymentCounts,
  paymentDays,
}) => {
  const units = unitNumbers.filter((unit) => {
    const number = Number(unit);
    return Number.isFinite(number) && number >= min && number <= max;
  });

  return (
    <section style={{ marginBottom: 8 }}>
      <Divider
        contentPosition="left"
        style={{ color: "#1677ff", borderColor: "#98bff6", margin: "8px 0" }}
      >
        {title}
      </Divider>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          columnGap: 2,
          rowGap: 4,
        }}
      >
        {units.map((unit) => {
          const paymentDay = paymentDays[unit];
          const dayOfMonth = paymentDay && dayjs(paymentDay).isValid()
            ? dayjs(paymentDay).date()
            : null;
          const paymentCount = paymentCounts[unit] || 0;

          return (
            <div
              key={`${title}-${unit}`}
              style={{
                display: "inline-flex",
                flexDirection: "column",
                alignItems: "center",
                minWidth: 34,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  lineHeight: "12px",
                  height: 12,
                  color: dayOfMonth === null ? "#999" : dayOfMonth <= 15 ? "#4fc116" : "#497732",
                  fontWeight: 600,
                }}
              >
                {dayOfMonth === null ? "\u00A0" : String(dayOfMonth).padStart(2, "0")}
              </span>
              <Badge
                count={paymentCount > 1 ? paymentCount : null}
                size="small"
                offset={[-5, 0]}
              >
                <Tag
                  color={paymentCount > 0 ? "green" : "rgba(188, 179, 178, 1)"}
                  style={{ marginInlineEnd: 0, paddingInline: 5 }}
                >
                  {unit}
                </Tag>
              </Badge>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const PaymentProgreesModal: React.FC<PaymentProgreesProps> = ({
  setIsPaymentModal,
  isPaymentModal,
  payments,
  paymentsCount,
  optyActiveCount,
}) => {
  const optyData = useSelector(
    (state: RootState) => state.opportunity.opportunity as unknown as OpportunityType[]
  );
  const paymentList: PaymentsType[] = Array.isArray(payments) ? payments : [];
  const activeOpportunities = optyData.filter(
    (item) => item[OpportunityFieldData.Stage] === Stage.Signed
  );

  const apartmentContracts = activeOpportunities.filter((item) =>
    APARTMENT_PRODUCTS.has(String(item[OpportunityFieldData.Product]))
  );
  const storageContracts = activeOpportunities.filter((item) =>
    STORAGE_PRODUCTS.has(String(item[OpportunityFieldData.Product]))
  );

  const getUnitData = (contracts: OpportunityType[]) => {
    const contractById = new Map(
      contracts.map((contract) => [
        String(contract[OpportunityFieldData.Id]),
        contract,
      ])
    );
    const unitNumbers = new Set<string>();
    const paymentDays: Record<string, string> = {};
    const paymentCounts: Record<string, number> = {};

    contracts.forEach((contract) => {
      const unit = String(contract[OpportunityFieldData.ApartNum] ?? "");
      if (!unit || unit === MODAL_TEXT.NotFound) return;

      unitNumbers.add(unit);
      const paymentDay = contract[OpportunityFieldData.PaymentDate];
      if (paymentDay) paymentDays[unit] = paymentDay;
    });

    paymentList.forEach((payment) => {
      const contract = contractById.get(String(payment[PaymentsFieldData.OptyId]));
      const unit = contract?.[OpportunityFieldData.ApartNum];
      if (unit !== undefined && unit !== null && String(unit)) {
        const unitKey = String(unit);
        paymentCounts[unitKey] = (paymentCounts[unitKey] || 0) + 1;
      }
    });

    return {
      unitNumbers: Array.from(unitNumbers).sort((a, b) => Number(a) - Number(b)),
      paymentDays,
      paymentCounts,
    };
  };

  const apartments = getUnitData(apartmentContracts);
  const storages = getUnitData(storageContracts);
  const paymentPercent = Math.min((paymentsCount / 27) * 100, 100);
  const activePercent = Math.min((optyActiveCount / 27) * 100, 100);

  return (
    <Popup
      visible={isPaymentModal}
      showCloseButton
      position="top"
      onClose={() => setIsPaymentModal(false)}
      onMaskClick={() => setIsPaymentModal(false)}
    >
      <div
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "12px 12px 20px",
          display: "flex",
          justifyContent: "center",
          maxHeight: "85vh",
          overflowY: "auto",
        }}
      >
        <Card style={{ width: "100%", maxWidth: 480, boxSizing: "border-box" }}>
          <UnitGroup title="1 этаж плат." min={10} max={19} {...apartments} />
          <UnitGroup title="2 этаж плат." min={20} max={29} {...apartments} />
          <UnitGroup title="3 этаж плат." min={30} max={39} {...apartments} />

          <Divider
            contentPosition="left"
            style={{ color: "#1677ff", borderColor: "#98bff6", margin: "12px 0 8px" }}
          >
            Склады
          </Divider>
          <UnitGroup title="Склады 1–6" min={1} max={6} {...storages} />
          <UnitGroup title="Склады 7–12" min={7} max={12} {...storages} />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 12,
              justifyItems: "center",
              marginTop: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ProgressCircle
                percent={paymentPercent}
                style={{ "--fill-color": "var(--adm-color-success)" }}
              >
                {paymentsCount}/плт
              </ProgressCircle>
              <b style={{ fontSize: 12 }}>{Math.floor(paymentPercent)}% общ/плт</b>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ProgressCircle
                percent={activePercent}
                style={{ "--fill-color": "var(--adm-color-success)" }}
              >
                {optyActiveCount}/зак
              </ProgressCircle>
              <b style={{ fontSize: 12 }}>{Math.floor(activePercent)}% общ/зак</b>
            </div>
          </div>
        </Card>
      </div>
    </Popup>
  );
};
