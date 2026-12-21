import { Button, Spin, Table, Row, Col, Input, Tabs, Select } from "antd";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OpportunityModal } from "../../src/components/OpportunityModal.tsx";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../store";
import { getSheetDataParam } from "../service/appServiceBackend.ts";
import { ModalTitle, OpportunityFieldData, OpportunityType, PaymentsFieldData, PaymentsType, Stage } from "../constants/appConstant.ts";
import { Product } from "../constants/dictionaries.ts";
import '../App.css';
import { Toast } from "antd-mobile";
import { MenuComp } from "../components/Menu.tsx";
import { PaymentProgreesBar } from "../components/PaymentProgressBar.tsx";
import { opportunityMeta, paymentsMeta } from "./AllApplicationMeta.tsx";
import { setOpportunity } from "../slices/opportunitySlice.ts";
import { setQuote } from "../slices/quoteSlice.ts";
import { setContact } from "../slices/contactSlice.ts";

const OPTY_TABS = {
  APARTS: 'Квартиры',
  STORAGE: 'Склады',
  TERMINATED: 'Расторгнутые',
  PAYMENTS: 'Платежи',
};

const TERMINATED_STAGE = 'Расторгли';
const APARTMENT_PRODUCTS = new Set<string>([
  String(Product.Rent170),
  String(Product.Rent180),
  String(Product.Rent185),
  String(Product.Rent190),
]);
const STORAGE_PRODUCTS = new Set<string>([
  String(Product.StorageS),
  String(Product.StorageL),
  String(Product.StorageM),
]);

export const Opportunity: React.FC = () => {
  const { Option } = Select;
  const dispatch: AppDispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalPayment, setIsModalPayment] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = React.useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>(OPTY_TABS.APARTS);
  const date = new Date();
  const currentMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState<string | null>(currentMonth);
  const isCalledRef = useRef(false);
  const optyData = useSelector((state: RootState) => state.opportunity.opportunity) as unknown as OpportunityType[];
  const paymentsData = useSelector((state: RootState) => state.quote.quote) as unknown as PaymentsType[];

  const months = Array.from(new Set(paymentsData.map((item) => {
    const paymentDate = new Date(item[PaymentsFieldData.Created]);
    return `${paymentDate.getFullYear()}-${String(paymentDate.getMonth() + 1).padStart(2, '0')}`;
  }))).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const filteredPayments = selectedMonth
    ? paymentsData.filter((item) => {
        const paymentDate = new Date(item[PaymentsFieldData.Created]);
        const month = `${paymentDate.getFullYear()}-${String(paymentDate.getMonth() + 1).padStart(2, '0')}`;
        return month === selectedMonth;
      })
    : paymentsData;

  useEffect(() => {
    if (!isCalledRef.current) {
      setLoading(true);
      getSheetDataParam()
      .then((response) => {
        dispatch(setOpportunity(response?.opportunities));
        dispatch(setQuote(response?.quote));
        dispatch(setContact(response?.contact));
      })
      .finally(() => {
        setLoading(false)
      });
      isCalledRef.current = true;
    }
  }, [dispatch]);

  const filteredData = useMemo(() => {
    const tabFiltered = optyData.filter((item) => {
      const stage = item[OpportunityFieldData.Stage];
      const product = item[OpportunityFieldData.Product];

      if (activeTab === OPTY_TABS.APARTS) {
        return stage === Stage.Signed && APARTMENT_PRODUCTS.has(product);
      }

      if (activeTab === OPTY_TABS.STORAGE) {
        return stage === Stage.Signed && STORAGE_PRODUCTS.has(product);
      }

      return stage === TERMINATED_STAGE;
    });

    if (!searchText) return tabFiltered;
    return tabFiltered.filter(item =>
      item[OpportunityFieldData.ApartNum]?.toString().toLowerCase().includes(searchText.toLowerCase()) ||
      item[OpportunityFieldData.FullName]?.toString().toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText, optyData, activeTab]);

  const actions = {
    handleSearch: (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchText(e.target.value);
    },
    handleRowClick: (record: any) => {
      setSelectedRecord(record);
      setIsModalOpen(true);
    },
    handleTabChange: (key: string) => {
      setActiveTab(key);
    },
  };

  return (
    <>
      <Spin spinning={loading}>
        <Table
          rowKey={activeTab === OPTY_TABS.PAYMENTS ? 'ID' : 'uid'}
          scroll={{ x: 395 }}
          title={() => <>
            <Row align="middle" gutter={15}>
              <Col flex="auto" style={{ maxWidth: '111px' }}>
                <MenuComp/>
              </Col>
              <Col>
                <strong>{activeTab === OPTY_TABS.PAYMENTS ? ModalTitle.Payments : ModalTitle.AllOpportunity}</strong>
              </Col>
              {activeTab === OPTY_TABS.PAYMENTS ? (
                <Col>
                  <Select
                    placeholder="Фильтр по месяцу"
                    style={{ width: 200 }}
                    allowClear
                    onChange={(value) => setSelectedMonth(value)}
                    value={selectedMonth}
                  >
                    {months.map((month) => <Option key={month} value={month}>{month}</Option>)}
                  </Select>
                </Col>
              ) : (
                <Col>
                  <Input
                    placeholder="Поиск по номеру квартиры..."
                    value={searchText}
                    onChange={actions.handleSearch}
                    style={{ width: 150 }}
                  />
                </Col>
              )}
            </Row>
            <Row align="middle" gutter={15}>
              <PaymentProgreesBar
                setIsPaymentModal={setIsModalPayment}
                isPaymentModal={isModalPayment}
              />
              {activeTab !== OPTY_TABS.PAYMENTS && <Col>
                <Button
                  type="primary"
                  onClick={() => {
                    setLoading(true);
                    getSheetDataParam()
                    .then((response) => {
                      dispatch(setOpportunity(response?.opportunities));
                      dispatch(setQuote(response?.quote));
                      dispatch(setContact(response?.contact));
                    })
                    .finally(() => {
                      setLoading(false)
                      Toast.show({content: 'Договора обновлены!', duration: 3000 });
                    });
                  }}
                >
                  Обновить
                </Button>
              </Col>}
            </Row>
            <Tabs
              activeKey={activeTab}
              onChange={actions.handleTabChange}
              items={[
                { key: OPTY_TABS.APARTS, label: OPTY_TABS.APARTS },
                { key: OPTY_TABS.STORAGE, label: OPTY_TABS.STORAGE },
                { key: OPTY_TABS.TERMINATED, label: OPTY_TABS.TERMINATED },
                { key: OPTY_TABS.PAYMENTS, label: OPTY_TABS.PAYMENTS },
              ]}
            />
          </>}
          columns={activeTab === OPTY_TABS.PAYMENTS ? paymentsMeta : opportunityMeta}
          dataSource={activeTab === OPTY_TABS.PAYMENTS
            ? [...filteredPayments].sort((a, b) =>
                new Date(b[PaymentsFieldData.Created]).getTime() - new Date(a[PaymentsFieldData.Created]).getTime()
              )
            : filteredData}
          size='middle'
          pagination={{
            position: ['bottomCenter'],
            pageSize: 30
          }}
          onRow={activeTab === OPTY_TABS.PAYMENTS ? undefined : (record) => ({
            onClick: () => actions.handleRowClick(record),
          })}
        />
      </Spin>
      <OpportunityModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        record={selectedRecord}
      />
    </>
  );
}
