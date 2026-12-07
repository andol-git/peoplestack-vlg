import { useMemo, useState } from 'react';
import { Button, Card, DatePicker, Form, Input, InputNumber, Modal, Popconfirm, Select, Table, Tag, Tooltip, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { useCustomersQuery } from '../../hooks/useCustomers';
import { useEmployeesByCustomerQuery } from '../../hooks/useEmployees';
import { useDeductionTypesQuery } from '../../hooks/useDeductionTypes';
import {
  useCreateEmployeeDeduction,
  useDeleteEmployeeDeduction,
  useEmployeeDeductionsQuery,
  useUpdateEmployeeDeduction,
} from '../../hooks/useEmployeeDeductions';
import type { EmployeeDeduction } from '../../types/models';

function formatCurrency(value: number | null | undefined): string {
  return `₹${(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const labelStyle = {
  fontSize: 11,
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  letterSpacing: 0.5,
  color: '#475569',
  marginBottom: 6,
};

interface FormValues {
  employeeId: number;
  deductionTypeId: number;
  amount: number;
  deductionDate: Dayjs;
  remarks?: string;
}

/**
 * One-off deductions for an employee. Each is taken once, by the payroll run whose
 * period covers its date; after that it shows as Deducted and is locked.
 */
export function MiscDeductionsPage() {
  const [customerId, setCustomerId] = useState<number | undefined>();
  const [month, setMonth] = useState<Dayjs>(dayjs().startOf('month'));
  const [editing, setEditing] = useState<EmployeeDeduction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [initialValues, setInitialValues] = useState<Partial<FormValues>>({});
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

  const filters = customerId
    ? {
        customerId,
        fromDate: month.startOf('month').format('YYYY-MM-DD'),
        toDate: month.endOf('month').format('YYYY-MM-DD'),
      }
    : null;
  const { data: deductions = [], isFetching } = useEmployeeDeductionsQuery(filters);

  const createMutation = useCreateEmployeeDeduction();
  const updateMutation = useUpdateEmployeeDeduction();
  const deleteMutation = useDeleteEmployeeDeduction();

  const pendingTotal = deductions.filter((d) => d.status === 'PENDING').reduce((sum, d) => sum + d.amount, 0);

  function openAdd() {
    setEditing(null);
    // Default to today when viewing the current month, otherwise the 1st of the viewed month.
    const defaultDate = month.isSame(dayjs(), 'month') ? dayjs() : month.startOf('month');
    setInitialValues({ deductionDate: defaultDate });
    setModalOpen(true);
  }

  function openEdit(row: EmployeeDeduction) {
    setEditing(row);
    setInitialValues({
      employeeId: row.employeeId,
      deductionTypeId: row.deductionTypeId,
      amount: row.amount,
      deductionDate: dayjs(row.deductionDate),
      remarks: row.remarks ?? undefined,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    const values = await form.validateFields();
    const request = {
      employeeId: values.employeeId,
      deductionTypeId: values.deductionTypeId,
      amount: values.amount,
      deductionDate: values.deductionDate.format('YYYY-MM-DD'),
      remarks: values.remarks?.trim() || undefined,
    };
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, request });
        message.success('Deduction updated.');
      } else {
        await createMutation.mutateAsync(request);
        message.success('Deduction added.');
      }
      setModalOpen(false);
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? 'Failed to save deduction.');
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteMutation.mutateAsync(id);
      message.success('Deduction removed.');
    } catch (err: any) {
      message.error(err?.response?.data?.message ?? 'Failed to remove deduction.');
    }
  }

  const columns = [
    {
      title: 'Date',
      dataIndex: 'deductionDate',
      key: 'deductionDate',
      render: (v: string) => dayjs(v).format('D MMM YYYY'),
    },
    { title: 'Employee', dataIndex: 'employeeName', key: 'employeeName', render: (v?: string | null) => v ?? '—' },
    { title: 'Deduction Type', dataIndex: 'deductionTypeName', key: 'deductionTypeName' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'right' as const, render: formatCurrency },
    { title: 'Remarks', dataIndex: 'remarks', key: 'remarks', render: (v?: string | null) => v || '—' },
    {
      title: 'Status',
      key: 'status',
      render: (_: unknown, row: EmployeeDeduction) =>
        row.status === 'DEDUCTED' ? (
          <Tooltip title={row.payrollRunFromDate ? `Payroll run ${row.payrollRunFromDate} to ${row.payrollRunToDate}` : undefined}>
            <Tag color="success">Deducted</Tag>
          </Tooltip>
        ) : (
          <Tag color="processing">Pending</Tag>
        ),
    },
    {
      title: 'Action',
      key: 'action',
      align: 'right' as const,
      render: (_: unknown, row: EmployeeDeduction) =>
        row.status === 'PENDING' ? (
          <>
            <Button type="text" size="small" icon={<EditOutlined />} title="Edit" onClick={() => openEdit(row)} />
            <Popconfirm title="Remove this deduction?" onConfirm={() => handleDelete(row.id)}>
              <Button type="text" size="small" icon={<DeleteOutlined />} style={{ color: '#ef4444' }} title="Delete" />
            </Popconfirm>
          </>
        ) : null,
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Miscellaneous Deductions</h1>
        <p style={{ margin: '4px 0 0', color: '#9ca3af' }}>
          One-time deductions, taken from the payroll run that covers the deduction date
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
            <div style={labelStyle}>Month</div>
            <DatePicker
              picker="month"
              value={month}
              onChange={(v) => v && setMonth(v.startOf('month'))}
              format="MMM YYYY"
              style={{ width: 160 }}
              allowClear={false}
            />
          </div>
          <Button type="primary" icon={<PlusOutlined />} disabled={!customerId} onClick={openAdd}>
            Add Deduction
          </Button>
        </div>
      </Card>

      {customerId && (
        <Card
          styles={{ body: { padding: 20 } }}
          title={`Deductions · ${month.format('MMMM YYYY')}`}
          extra={<span style={{ color: '#475569' }}>Pending total: <strong>{formatCurrency(pendingTotal)}</strong></span>}
        >
          <Table
            rowKey="id"
            loading={isFetching}
            dataSource={deductions}
            columns={columns}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No deductions for this month.' }}
          />
        </Card>
      )}

      <Modal
        title={editing ? 'Edit Deduction' : 'Add Deduction'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText={editing ? 'Save' : 'Add'}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" preserve={false} initialValues={initialValues}>
          <Form.Item name="employeeId" label="Employee" rules={[{ required: true, message: 'Please select an employee.' }]}>
            <Select placeholder="Select an employee" showSearch={{ optionFilterProp: 'label' }} options={employeeOptions} />
          </Form.Item>
          <Form.Item
            name="deductionTypeId"
            label="Deduction Type"
            rules={[{ required: true, message: 'Please select a deduction type.' }]}
          >
            <Select placeholder="Select a deduction type" showSearch={{ optionFilterProp: 'label' }} options={deductionTypeOptions} />
          </Form.Item>
          <Form.Item name="amount" label="Amount (₹)" rules={[{ required: true, message: 'Please enter an amount.' }]}>
            <InputNumber min={0.01} precision={2} style={{ width: '100%' }} placeholder="0.00" />
          </Form.Item>
          <Form.Item
            name="deductionDate"
            label="Deduction Date"
            extra="Deducted in the payroll run whose period includes this date."
            rules={[{ required: true, message: 'Please select a date.' }]}
          >
            <DatePicker style={{ width: '100%' }} format="D MMM YYYY" allowClear={false} />
          </Form.Item>
          <Form.Item name="remarks" label="Remarks" rules={[{ max: 500, message: 'At most 500 characters.' }]}>
            <Input.TextArea rows={2} placeholder="Optional" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
