import { useState } from 'react';
import { Alert, Button, Card, Col, Descriptions, Form, InputNumber, Row, Skeleton, message } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  useCreateEmployeeSalaryDetail,
  useEmployeeSalaryQuery,
  useUpdateEmployeeSalaryDetail,
} from '../hooks/useEmployeeSalaryDetails';
import { apiErrorMessage } from '../utils/apiError';

interface Props {
  employeeId: number;
  customerId?: number;
}

interface FormValues {
  basic: number;
  hra?: number | null;
  da?: number | null;
  others?: number | null;
}

const OPTIONAL_COMPONENTS = [
  ['hra', 'HRA'],
  ['da', 'DA'],
  ['others', 'Others'],
] as const;

// null means "not set", distinct from an explicit 0.
function formatAmount(value: number | null | undefined): string {
  if (value == null) return '—';
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function EmployeeSalarySection({ employeeId, customerId }: Props) {
  const { data: salary, isLoading, isError } = useEmployeeSalaryQuery(employeeId);
  const createMutation = useCreateEmployeeSalaryDetail();
  const updateMutation = useUpdateEmployeeSalaryDetail();
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm<FormValues>();

  async function handleSave() {
    const values = await form.validateFields().catch(() => null);
    if (!values) return;
    const payload = {
      employeeId,
      basic: values.basic,
      hra: values.hra ?? undefined,
      da: values.da ?? undefined,
      others: values.others ?? undefined,
    };
    try {
      if (salary) {
        await updateMutation.mutateAsync({ id: salary.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      message.success('Updated successfully.');
      setEditing(false);
    } catch (err) {
      message.error(apiErrorMessage(err, 'Update failed.'));
    }
  }

  // Salary rows belong to a customer, so the first one can't be added without it.
  const needsCustomer = !salary && !customerId;

  const extra = editing ? (
    <>
      <Button size="small" onClick={() => setEditing(false)} style={{ marginRight: 8 }}>
        Cancel
      </Button>
      <Button size="small" type="primary" loading={createMutation.isPending || updateMutation.isPending} onClick={handleSave}>
        Save
      </Button>
    </>
  ) : (
    <Button
      size="small"
      icon={salary ? <EditOutlined /> : <PlusOutlined />}
      disabled={isLoading || isError || needsCustomer}
      onClick={() => setEditing(true)}
    >
      {salary ? 'Edit' : 'Add Salary'}
    </Button>
  );

  function renderBody() {
    if (isLoading) return <Skeleton active paragraph={{ rows: 1 }} />;
    if (isError) return <Alert type="error" showIcon title="Salary details could not be loaded." />;
    if (editing) {
      return (
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={{ basic: salary?.basic, hra: salary?.hra, da: salary?.da, others: salary?.others }}
        >
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item
                label="Basic"
                name="basic"
                rules={[
                  { required: true, message: 'Basic is required' },
                  { type: 'number', min: 0.01, message: 'Basic must be greater than 0' },
                ]}
              >
                <InputNumber style={{ width: '100%' }} min={0} precision={2} prefix="₹" placeholder="e.g. 18000" />
              </Form.Item>
            </Col>
            {OPTIONAL_COMPONENTS.map(([name, label]) => (
              <Col span={6} key={name}>
                <Form.Item label={`${label} (optional)`} name={name}>
                  <InputNumber style={{ width: '100%' }} min={0} precision={2} prefix="₹" placeholder="Enter amount" />
                </Form.Item>
              </Col>
            ))}
          </Row>
        </Form>
      );
    }
    if (!salary) {
      return (
        <span style={{ color: '#9ca3af' }}>
          {needsCustomer ? 'Select a customer in Basic Info to add salary details.' : 'No salary has been set for this employee.'}
        </span>
      );
    }
    return (
      <Descriptions column={2}>
        <Descriptions.Item label="Basic">{formatAmount(salary.basic)}</Descriptions.Item>
        {OPTIONAL_COMPONENTS.map(([name, label]) => (
          <Descriptions.Item label={label} key={name}>{formatAmount(salary[name])}</Descriptions.Item>
        ))}
      </Descriptions>
    );
  }

  return (
    <Card title="Salary Details" style={{ marginTop: 16 }} extra={extra}>
      {renderBody()}
    </Card>
  );
}
