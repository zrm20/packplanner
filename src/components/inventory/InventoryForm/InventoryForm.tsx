import { Formik } from 'formik';
import React from 'react';
import { View } from 'react-native';

import inventoryFormSchema from './InventoryForm.schema';
import useStyles from './InventoryForm.styles';
import ShowLiquidInput from './ShowLiquidInput';
import {
  coveragePrototypeEnabled,
  normalizeTag,
} from '../../myPack/CoveragePrototype/coveragePrototype';
import { useCategories } from '../../../hooks';
import {
  TextInput,
  WeightInput,
  PickerInput,
  FormikBackdrop,
  FormActions,
} from '../../formComponents';

interface InventoryFormProps {
  initialValues?: ItemFormData;
  onSubmit(values: ItemFormData): void;
  submitText?: string;
  suggestedTag?: string;
  onDelete?(): Promise<void>;
}

export default function InventoryForm(props: InventoryFormProps): JSX.Element {
  const styles = useStyles();
  const { categories } = useCategories();

  const initialValues: ItemFormData = props.initialValues || {
    brand: '',
    name: '',
    liquidCapacity: 0,
    weight: 0,
    category: '00', // defaults to miscCategory id
  };

  return (
    <Formik
      initialValues={{ ...initialValues, tagText: initialValues.tags?.join(', ') || '' }}
      onSubmit={async ({ tagText, ...values }) => {
        const tags = [...new Set(tagText.split(',').map(normalizeTag).filter(Boolean))];
        await props.onSubmit(coveragePrototypeEnabled ? { ...values, tags } : values);
      }}
      validationSchema={inventoryFormSchema}>
      <>
        <FormikBackdrop />
        <View style={styles.container}>
          <PickerInput
            name="category"
            label="Category"
            data={categories.map((cat) => ({ label: cat.label, value: cat.id }))}
          />

          <TextInput name="brand" label="Brand" />
          <TextInput name="name" label="Name" />
          <WeightInput name="weight" label="Weight" />

          <ShowLiquidInput />
          {coveragePrototypeEnabled && (
            <TextInput
              name="tagText"
              label="Tags"
              placeholder={props.suggestedTag || 'Separate tags with commas'}
              autoCapitalize="none"
            />
          )}
        </View>
        <FormActions
          submitText={props.submitText || 'Add item'}
          onDelete={props.onDelete}
          deleteMessage="Do you want to permanently delete this item?"
        />
      </>
    </Formik>
  );
}
