import { Col } from "antd";
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store.ts";
import { ProgressBar } from "antd-mobile";
import {
  OpportunityFieldData,
  OpportunityType,
  PaymentsFieldData,
  PaymentsType,
  Stage,
} from "../constants/appConstant.ts";
import { Product } from "../constants/dictionaries.ts";
import { PaymentProgreesModal } from "./PaymentProgressModal.tsx";

interface PaymentProgreesBarProps {
  setIsPaymentModal: (isOpen: boolean) => void;
  isPaymentModal: boolean;
}

const APARTMENT_PRODUCTS = new Set([
  String(Product.Rent170),
  String(Product.Rent180),
  String(Product.Rent185),
  String(Product.Rent190),
]);
const STORAGE_PRODUCTS = new Set([
  String(Product.StorageS),
  String(Product.StorageM),
  String(Product.StorageL),
]);
const DEPOSIT_PRODUCTS = new Set([String(Product.Deposit), String(Product.Return)]);

export const PaymentProgreesBar: React.FC<PaymentProgreesBarProps> = ({
  setIsPaymentModal,
  isPaymentModal,
}) => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const optyData = useSelector(
    (state: RootState) => state.opportunity.opportunity as unknown as OpportunityType[]
  );
  const quotesData = useSelector(
    (state: RootState) => state.quote.quote as unknown as PaymentsType[]
  );
  const activeContracts = optyData.filter(
    (item) => item[OpportunityFieldData.Stage] === Stage.Signed
  );
  const apartmentContracts = activeContracts.filter((item) =>
    APARTMENT_PRODUCTS.has(String(item[OpportunityFieldData.Product]))
  );
  const storageContracts = activeContracts.filter((item) =>
    STORAGE_PRODUCTS.has(String(item[OpportunityFieldData.Product]))
  );
  const currentMonthPayments = quotesData.filter((item) => {
    const payDate = new Date(item[PaymentsFieldData.Created]);
    const isCurrentMonth = payDate.getMonth() === currentMonth && payDate.getFullYear() === currentYear;
    const isDeposit = DEPOSIT_PRODUCTS.has(String(item[PaymentsFieldData.Product]));
    return isCurrentMonth && !isDeposit;
  });

  const countPaidContracts = (contracts: OpportunityType[]) => {
    const contractIds = new Set(
      contracts.map((contract) => String(contract[OpportunityFieldData.Id]))
    );
    return new Set(
      currentMonthPayments
        .map((payment) => String(payment[PaymentsFieldData.OptyId]))
        .filter((optyId) => contractIds.has(optyId))
    ).size;
  };

  const renderProgress = (label: string, contracts: OpportunityType[]) => {
    const total = contracts.length;
    const paid = countPaidContracts(contracts);
    const percent = total === 0 ? 0 : (paid / total) * 100;

    return (
      <div
        key={label}
        style={{ width: "100%" }}
      >
        <ProgressBar
          percent={percent}
          text={`${label}: ${paid}/${total} (${Math.floor(percent)}%)`}
          style={{
            "--text-width": "165px",
            "--fill-color": "linear-gradient(to right, var(--adm-color-warning), var(--adm-color-success))",
          }}
        />
      </div>
    );
  };

  return (
    <Col flex="auto">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsPaymentModal(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsPaymentModal(true);
          }
        }}
        style={{ display: "flex", flexDirection: "column", gap: 8, cursor: "pointer" }}
      >
        {renderProgress("Кварт.", apartmentContracts)}
        {renderProgress("Склад.", storageContracts)}
      </div>
      <PaymentProgreesModal
        setIsPaymentModal={setIsPaymentModal}
        isPaymentModal={isPaymentModal}
        payments={currentMonthPayments}
      />
    </Col>
  );
};
