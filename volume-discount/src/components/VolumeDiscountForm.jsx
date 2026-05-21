import React, { useCallback, useState } from 'react';
import { useForm, useFieldArray, Controller, useWatch } from 'react-hook-form';
import {
  Card,
  TextField,
  Select,
  Button,
  Icon,
  Banner,
  Spinner,
} from '@shopify/polaris';
import { DeleteIcon, ArrowLeftIcon, PlusCircleIcon } from '@shopify/polaris-icons';
import PreviewPanel from './PreviewPanel';

const DISCOUNT_TYPE_OPTIONS = [
  { label: 'None', value: 'none' },
  { label: '% discount', value: 'percent' },
  { label: 'Discount / each', value: 'each' },
];

const DEFAULT_OPTIONS = [
  {
    title: 'Single',
    subtitle: 'Standard price',
    label: '',
    quantity: '1',
    discountType: 'none',
    amount: '',
  },
  {
    title: 'Duo',
    subtitle: 'Save 10%',
    label: 'Popular',
    quantity: '2',
    discountType: 'percent',
    amount: '10',
  },
];

function VolumeDiscountForm() {
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm({
    defaultValues: {
      campaign: 'Volume discount #2',
      title: 'Buy more and save',
      description: 'Apply for all products in store',
      options: DEFAULT_OPTIONS,
    },
    mode: 'onSubmit',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'options',
  });

  // Watch all form values for live preview
  const watchedValues = useWatch({ control });

  const handleAddOption = useCallback(() => {
    const currentOptions = watchedValues.options || [];
    const lastOption = currentOptions[currentOptions.length - 1];
    const lastQuantity = lastOption ? parseInt(lastOption.quantity) || 0 : 0;

    append({
      title: '',
      subtitle: '',
      label: '',
      quantity: String(lastQuantity + 1),
      discountType: 'none',
      amount: '',
    });
  }, [append, watchedValues.options]);

  const handleRemoveOption = useCallback(
    (index) => {
      if (fields.length <= 1) {
        return; // Prevent removing the last option
      }
      remove(index);
    },
    [remove, fields.length]
  );

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      // Mock API call
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign: data.campaign,
          title: data.title,
          description: data.description,
          options: data.options.map((opt) => ({
            title: opt.title,
            subtitle: opt.subtitle,
            label: opt.label,
            quantity: Number(opt.quantity),
            discountType: opt.discountType,
            amount: opt.discountType !== 'none' ? Number(opt.amount) : null,
          })),
        }),
      });

      if (response.ok) {
        setToast('Volume discount saved successfully!');
        setTimeout(() => setToast(null), 3000);
      }
    } catch (error) {
      setToast('Failed to save. Please try again.');
      setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const onError = (formErrors) => {
    console.log('Validation errors:', formErrors);
  };

  return (
    <div className="page-wrapper">
      {/* Toast */}
      {toast && <div className="toast-overlay">{toast}</div>}

      {/* Page Header */}
      <div className="page-header">
        <Button icon={ArrowLeftIcon} variant="plain" accessibilityLabel="Go back" />
        <h1>Create volume discount</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onError)}>
        <div className="page-layout">
          {/* Left Column - Form */}
          <div className="form-section">
            {/* General Section */}
            <div className="general-card">
              <h2>General</h2>
              <div className="general-fields">
                <Controller
                  name="campaign"
                  control={control}
                  rules={{ required: 'Campaign name is required' }}
                  render={({ field, fieldState }) => (
                    <TextField
                      label="Campaign"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      error={fieldState.error?.message}
                      autoComplete="off"
                    />
                  )}
                />
                <Controller
                  name="title"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      label="Title"
                      value={field.value}
                      onChange={field.onChange}
                      autoComplete="off"
                    />
                  )}
                />
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      label="Description"
                      value={field.value}
                      onChange={field.onChange}
                      autoComplete="off"
                    />
                  )}
                />
              </div>
            </div>

            {/* Volume Discount Rule Section */}
            <div className="volume-rule-card">
              <h2>Volume discount rule</h2>

              <div className="options-list">
                {fields.map((field, index) => (
                  <OptionCard
                    key={field.id}
                    index={index}
                    control={control}
                    errors={errors}
                    onRemove={() => handleRemoveOption(index)}
                    canDelete={fields.length > 1}
                  />
                ))}
              </div>

              {errors.options?.root && (
                <p className="options-error">{errors.options.root.message}</p>
              )}

              <div style={{ marginTop: '20px' }}>
                <button
                  type="button"
                  className="add-option-btn"
                  onClick={handleAddOption}
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
                    <circle cx="10" cy="10" r="9" fill="white" />
                    <path
                      d="M10 6a.75.75 0 0 1 .75.75v2.5h2.5a.75.75 0 0 1 0 1.5h-2.5v2.5a.75.75 0 0 1-1.5 0v-2.5h-2.5a.75.75 0 0 1 0-1.5h2.5v-2.5A.75.75 0 0 1 10 6Z"
                      fill="#d72c0d"
                    />
                  </svg>
                  Add option
                </button>
              </div>
            </div>

            {/* Save Button */}
            <div className="save-area">
              <Button variant="primary" submit loading={saving} size="large">
                Save
              </Button>
            </div>
          </div>

          {/* Right Column - Preview */}
          <div className="preview-card">
            <Card>
              <PreviewPanel
                title={watchedValues.title}
                description={watchedValues.description}
                options={watchedValues.options || []}
              />
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}

/* ============================================
   Option Card Sub-Component
   ============================================ */
function OptionCard({ index, control, errors, onRemove, canDelete }) {
  // Watch the discount type for this specific option
  const discountType = useWatch({
    control,
    name: `options.${index}.discountType`,
  });

  const showAmount = discountType !== 'none';
  const amountSuffix = discountType === 'percent' ? '%' : '$';

  return (
    <div className="option-card">
      <div className="option-header">
        <span className="option-badge">Option {index + 1}</span>
        {canDelete && (
          <button
            type="button"
            className="delete-btn"
            onClick={onRemove}
            title="Delete option"
          >
            <Icon source={DeleteIcon} />
          </button>
        )}
      </div>

      {/* Row 1: Title, Subtitle, Label */}
      <div className="option-fields-row">
        <Controller
          name={`options.${index}.title`}
          control={control}
          rules={{ required: 'Title is required' }}
          render={({ field, fieldState }) => (
            <TextField
              label="Title"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoComplete="off"
            />
          )}
        />
        <Controller
          name={`options.${index}.subtitle`}
          control={control}
          render={({ field }) => (
            <TextField
              label="Subtitle"
              value={field.value}
              onChange={field.onChange}
              autoComplete="off"
            />
          )}
        />
        <Controller
          name={`options.${index}.label`}
          control={control}
          render={({ field }) => (
            <TextField
              label="Label (optional)"
              value={field.value}
              onChange={field.onChange}
              autoComplete="off"
            />
          )}
        />
      </div>

      {/* Row 2: Quantity, Discount Type, Amount */}
      <div className="option-fields-row-2">
        <Controller
          name={`options.${index}.quantity`}
          control={control}
          rules={{
            required: 'Quantity is required',
            pattern: {
              value: /^\d+$/,
              message: 'Must be a number',
            },
          }}
          render={({ field, fieldState }) => (
            <TextField
              label="Quantity"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoComplete="off"
            />
          )}
        />
        <Controller
          name={`options.${index}.discountType`}
          control={control}
          render={({ field }) => (
            <Select
              label="Discount type"
              options={DISCOUNT_TYPE_OPTIONS}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        {showAmount && (
          <Controller
            name={`options.${index}.amount`}
            control={control}
            rules={{
              required: 'Amount is required',
              pattern: {
                value: /^\d+(\.\d+)?$/,
                message: 'Must be a number',
              },
            }}
            render={({ field, fieldState }) => (
              <TextField
                label="Amount"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                suffix={amountSuffix}
                autoComplete="off"
              />
            )}
          />
        )}
      </div>
    </div>
  );
}

export default VolumeDiscountForm;
