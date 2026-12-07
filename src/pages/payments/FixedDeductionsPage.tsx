import { useMemo, useState } from 'react';
import { Button, Card, DatePicker, Form, Input, InputNumber, Modal, Popconfirm, Segmented, Select, Table, Tag, Tooltip, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { useCustomersQuery } from '../../hooks/useCustomers';
import { useEmployeesByCustomerQuery } from '../../hooks/useEmployees';
import { useDeductionTypesQuery } from '../../hooks/useDeductionTypes';
import {
  useCreateFixedDeduction,
  useDeleteFixedDeduction,
  useFixedDeductionsQuery,
  useStopFixedDeduction,
  useUpdateFixedDeduction,
} from '../../hooks/useFixedDeductions';
import type { FixedDeduction, FixedDeductionStatus } from '../../types/models';

function formatCurrency(value: number | null | undefined): string {
  return `₹${(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(value: string | null | undefined): string {
  return value ? dayjs(value).format('D MMM YYYY') : '—';
}

const labelStyle = {
  fontSize: 11,
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  letterSpacing: 0.5,
  color: '#475569',
  marginBottom: 6,
};

const STATUS_TAG: Record<FixedDeductionStatus, { color: string; label: string }> = {
  ACTIVE: { color: 'success', label: 'Active' },
  UPCOMING: { color: 'processing', label: 'Upcoming' },
  ENDED: { color: 'default', label: 'Ended' },
};

type StatusFilter = 'ALL' | FixedDeductionStatus;

interface FormValues {
  employeeId: number;
  deductionTypeId: number;
  monthlyAmount: number;
  startDate: Dayjs;
  endDate?: Dayjs | null;
  remarks?: string;
}

/**
 * Recurring monthly deductions such as hostel or transport. Each payroll run charges
 * the monthly amount prorated by calendar days for the days it's active in that period.
 */
export function FixedDeductionsPage() {
  const [customerId, setCustomerId] = useState<number | undefined>();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ACTIVE');
  const [editing, setEditing] = useState<FixedDeduction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [initialValues, setInitialValues] = useState<Partial<FormValues>>({});
  const [stopping, setStopping] = useState<FixedDeduction | null>(null);
  const [stopDate, setStopDate] = useState<Dayjs>(dayjs());
  const [form] = Form.useForm<FormValues>();

  const { data: customers = [] } = useCustomersQuery();
  const customerOptions = useMemo(
    () => customers.filter((c) => !!c.id).map((c) => ({ value: c.id as number, label: c.name })),
    [customers]
  );

  const { data: employees = [] } = useEmployeesByCustomerQuery(customerId);
  const employeeOptions = useMemo(
    () =>
      employees
        .filter((e) => !!e.id)
        .map((e) => ({ value: e.id as number, label: e.personalDetails?.name ?? `Employee #${e.id}` })),
    [employees]
  );

  const { data: deductionTypes = [] } = useDeductionTypesQuery();
  const deductionTypeOptions = useMemo(
    () => deductionTypes.filter((t) => t.isActive !== false).map((t) => ({ value: t.id, label: t.name })),
    [deductionTypes]
  );

  const { data: fixedDeductions = [], isFetching } = useFixedDeductionsQuery(customerId);
  const visible = statusFilter === 'ALL' ? fixedDeductions : fixedDeductions.filter((f) => f.status === statusFilter);
  const activeMonthlyTotal = fixedDeductions.filter((f) => f.status === 'ACTIVE').reduce((s, f) => s + f.monthlyAmount, 0);

  const createMutation = useCreateFixedDeduction();
  const updateMutation = useUpdateFixedDeduction();
  const stopMutation = useStopFixedDeduction();
  const deleteMutation = useDeleteFixedDeduction();

  // Once payroll has charged it, only the end date and remarks can change.
  const locked = !!editing?.charged;

  function openAdd() {
    setEditing(null);
    setInitialValues({ startDate: dayjs(), endDate: null });
    setModalOpen(true);
  }

  function openEdit(row: FixedDeduction) {
    setEditing(row);
    setInitialValues({
      employeeId: row.employeeId,
      deductionTypeId: row.deductionTypeId,
      monthlyAmount: row.monthlyAmount,
      startDate: dayjs(row.startDate),
      endDate: row.endDate ? dayjs(row.endDate) : null,
      remarks: row.remarks ?? undefined,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    const values = await form.validateFields();
    const request = {
      employeeId: values.employeeId,
      deductionTypeId: values.deductionTypeId,
      monthlyAmount: values.monthlyAmount,
      startDate: values.startDate.format('YYYY-MM-DD'),
      endDate: values.endDate ? values.endDate.format('YYYY-MM-DD') : null,
      remarks: values.remarks?.trim() || undefined,
    };
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, request });
        message.success('Fixed deduction updated.');
      } else {
        await createMutation.mutateAsync(request);
        message.success('Fixed deduction added.');
      }
      setModalOpen(false);
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? 'Failed to save fixed deduction.');
    }
  }

  function openStop(row: FixedDeduction) {
    setStopping(row);
    // Default to today, but never before the start date or what payroll has already charged.
    let d = dayjs();
    if (d.isBefore(dayjs(row.startDate))) d = dayjs(row.startDate);
    if (row.chargedUpTo && d.isBefore(dayjs(row.chargedUpTo))) d = dayjs(row.chargedUpTo);
    setStopDate(d);
  }

  async function handleStop() {
    if (!stopping) return;
    try {
      await stopMutation.mutateAsync({ id: stopping.id, endDate: stopDate.format('YYYY-MM-DD') });
      message.success('Fixed deduction stopped.');
      setStopping(null);
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? 'Failed to stop fixed deduction.');
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteMutation.mutateAsync(id);
      message.success('Fixed deduction removed.');
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? 'Failed to remove fixed deduction.');
    }
  }

  const columns = [
    { title: 'Employee', dataIndex: 'employeeName', key: 'employeeName', render: (v?: string | null) => v ?? '—' },
    { title: 'Deduction Type', dataIndex: 'deductionTypeName', key: 'deductionTypeName' },
    {
      title: 'Monthly Amount',
      dataIndex: 'monthlyAmount',
      key: 'monthlyAmount',
      align: 'right' as const,
      render: formatCurrency,
    },
    { title: 'Start Date', dataIndex: 'startDate', key: 'startDate', render: formatDate },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (v?: string | null) => (v ? formatDate(v) : <span style={{ color: '#9ca3af' }}>Ongoing</span>),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_: unknown, row: FixedDeduction) => {
        const tag = STATUS_TAG[row.status];
        return (
          <Tooltip title={row.chargedUpTo ? `Charged in payroll up to ${formatDate(row.chargedUpTo)}` : 'Not charged yet'}>
            <Tag color={tag.color}>{tag.label}</Tag>
          </Tooltip>
        );
      },
    },
    { title: 'Remarks', dataIndex: 'remarks', key: 'remarks', render: (v?: string | null) => v || '—' },
    {
      title: 'Action',
      key: 'action',
      align: 'right' as const,
      render: (_: unknown, row: FixedDeduction) => (
        <>
          <Button type="text" size="small" icon={<EditOutlined />} title="Edit" onClick={() => openEdit(row)} />
          {row.status !== 'ENDED' && (
            <Button type="text" size="small" icon={<StopOutlined />} title="Stop" onClick={() => openStop(row)} />
          )}
          {!row.charged && (
            <Popconfirm title="Remove this fixed deduction?" onConfirm={() => handleDelete(row.id)}>
              <Button type="text" size="small" icon={<DeleteOutlined />} style={{ color: '#ef4444' }} title="Delete" />
            </Popconfirm>
          )}
        </>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Fixed Deductions</h1>
        <p style={{ margin: '4px 0 0', color: '#9ca3af' }}>
          Recurring monthly deductions such as hostel or transport, prorated from the start date
        </p>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <div style={labelStyle}>
              Customer <span style={{ color: '#ef4444' }}>*</span>
            </div>
            <Select
              value={customerId}
              onChange={setCustomerId}
              style={{ width: 220 }}
              placeholder="Select a customer"
              showSearch={{ optionFilterProp: 'label' }}
              options={customerOptions}
            />
          </div>
          <div>
            <div style={labelStyle}>Status</div>
            <Segmented<StatusFilter>
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'ACTIVE', label: 'Active' },
                { value: 'UPCOMING', label: 'Upcoming' },
                { value: 'ENDED', label: 'Ended' },
                { value: 'ALL', label: 'All' },
              ]}
            />
          </div>
          <Button type="primary" icon={<PlusOutlined />} disabled={!customerId} onClick={openAdd}>
            Add Fixed Deduction
          </Button>
        </div>
      </Card>

      {customerId && (
        <Card
          styles={{ body: { padding: 20 } }}
          title="Fixed Deductions"
          extra={
            <span style={{ color: '#475569' }}>
              Active monthly total: <strong>{formatCurrency(activeMonthlyTotal)}</strong>
            </span>
          }
        >
          <Table
            rowKey="id"
            loading={isFetching}
            dataSource={visible}
            columns={columns}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No fixed deductions.' }}
          />
        </Card>
      )}

      <Modal
        title={editing ? 'Edit Fixed Deduction' : 'Add Fixed Deduction'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText={editing ? 'Save' : 'Add'}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        destroyOnHidden
      >
        {locked && (
          <p style={{ color: '#b45309', marginTop: 0 }}>
            Payroll has already charged this up to {formatDate(editing?.chargedUpTo)}, so only the end date and remarks
            can change. To change the amount, stop it and add a new one.
          </p>
        )}
        <Form form={form} layout="vertical" preserve={false} initialValues={initialValues}>
          <Form.Item name="employeeId" label="Employee" rules={[{ required: true, message: 'Please select an employee.' }]}>
            <Select
              placeholder="Select an employee"
              showSearch={{ optionFilterProp: 'label' }}
              options={employeeOptions}
              disabled={locked}
            />
          </Form.Item>
          <Form.Item
            name="deductionTypeId"
            label="Deduction Type"
            rules={[{ required: true, message: 'Please select a deduction type.' }]}
          >
            <Select
              placeholder="e.g. Hostel, Transport"
              showSearch={{ optionFilterProp: 'label' }}
              options={deductionTypeOptions}
              disabled={locked}
            />
          </Form.Item>
          <Form.Item
            name="monthlyAmount"
            label="Monthly Amount (₹)"
            rules={[{ required: true, message: 'Please enter the monthly amount.' }]}
          >
            <InputNumber min={0.01} precision={2} style={{ width: '100%' }} placeholder="0.00" disabled={locked} />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="startDate"
              label="Start Date"
              style={{ flex: 1 }}
              rules={[{ required: true, message: 'Please select a start date.' }]}
            >
              <DatePicker style={{ width: '100%' }} format="D MMM YYYY" allowClear={false} disabled={locked} />
            </Form.Item>
            <Form.Item
              name="endDate"
              label="End Date"
              style={{ flex: 1 }}
              dependencies={['startDate']}
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value?: Dayjs | null) {
                    const start = getFieldValue('startDate') as Dayjs | undefined;
                    if (!value || !start || !value.isBefore(start, 'day')) return Promise.resolve();
                    return Promise.reject(new Error('End date cannot be before start date.'));
                  },
                }),
              ]}
            >
              <DatePicker style={{ width: '100%' }} format="D MMM YYYY" placeholder="Ongoing" />
            </Form.Item>
          </div>
          <p style={{ margin: '-8px 0 16px', color: '#9ca3af', fontSize: 12 }}>
            Partial months are prorated by calendar days, e.g. starting on the 16th of a 30-day month charges 15/30 of
            the monthly amount.
          </p>
          <Form.Item name="remarks" label="Remarks" rules={[{ max: 500, message: 'At most 500 characters.' }]}>
            <Input.TextArea rows={2} placeholder="Optional" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Stop Fixed Deduction"
        open={stopping !== null}
        onOk={handleStop}
        onCancel={() => setStopping(null)}
        okText="Stop"
        confirmLoading={stopMutation.isPending}
        destroyOnHidden
      >
        {stopping && (
          <>
            <p style={{ marginTop: 0 }}>
              {stopping.employeeName ?? 'Employee'} · {stopping.deductionTypeName} · {formatCurrency(stopping.monthlyAmount)}
              /month
            </p>
            <div style={labelStyle}>Last date it applies</div>
            <DatePicker
              value={stopDate}
              onChange={(v) => v && setStopDate(v)}
              format="D MMM YYYY"
              allowClear={false}
              style={{ width: '100%' }}
              disabledDate={(d) =>
                d.isBefore(dayjs(stopping.startDate), 'day') ||
                (!!stopping.chargedUpTo && d.isBefore(dayjs(stopping.chargedUpTo), 'day'))
              }
            />
          </>
        )}
      </Modal>
    </div>
  );
}
