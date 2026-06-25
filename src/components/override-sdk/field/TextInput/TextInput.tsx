// import { Typography } from "@gov-react";



// import type { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';

// interface TextContentProps extends PConnProps {
//   content: string;
//   displayAs: 'Paragraph' | 'Heading 1' | 'Heading 2' | 'Heading 3' | 'Heading 4';
// }

// export default function TextContent(props: TextContentProps) {
//   type ExpectedDisplayAs = 'Paragraph' | 'Heading 1' | 'Heading 2' | 'Heading 3' | 'Heading 4';
//   type ExpectedVariants = 'body1' | 'h1' | 'h2' | 'h3' | 'h4';

//   const { content, displayAs }: {content: string;displayAs: ExpectedDisplayAs;} = props;

//   let theVariant: ExpectedVariants = 'body1';

//   switch (displayAs) {
//     case 'Paragraph':
//       theVariant = 'body1';
//       break;

//     case 'Heading 1':
//       theVariant = 'h1';
//       break;

//     case 'Heading 2':
//       theVariant = 'h2';
//       break;

//     case 'Heading 3':
//       theVariant = 'h3';
//       break;

//     case 'Heading 4':
//       theVariant = 'h4';
//       break;

//     default:
//       console.error(`TextContent got an expected displayAs prop: ${displayAs}`);
//       break;
//   }

//   return <Typography variant={theVariant}>{content}</Typography>;
// }


import { useState, useEffect } from 'react';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import { insertInstruction, deleteInstruction, updateNewInstuctions } from '@pega/react-sdk-components/lib/components/helpers/instructions-utils';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';

interface CheckboxProps extends Omit<PConnFieldProps, 'value'> {
  value?: boolean;
  caption?: string;
  trueLabel?: string;
  falseLabel?: string;
  selectionMode?: string;
  datasource?: any;
  selectionKey?: string;
  selectionList?: any;
  primaryField: string;
  readonlyContextList: any;
  referenceList: string;
  variant?: string;
  hideFieldLabels: boolean;
  additionalProps: any;
  imagePosition: string;
  imageSize: string;
  showImageDescription: string;
  renderMode: string;
  image: string;
}
export default function CheckboxComponent(props: CheckboxProps) {
  // Get emitted components from map (so we can get any override that may exist)
  const FieldValueList = getComponentFromMap('FieldValueList');
  const SelectableCard = getComponentFromMap('SelectableCard');
  const {
    getPConnect,
    label,
    caption,
    value,
    readOnly,
    testId,
    required,
    disabled,
    status,
    helperText,
    validatemessage,
    displayMode,
    hideLabel,
    trueLabel,
    falseLabel,
    selectionMode,
    datasource,
    selectionKey,
    selectionList,
    primaryField,
    referenceList,
    readonlyContextList: selectedvalues,
    variant,
    hideFieldLabels,
    additionalProps,
    imagePosition,
    imageSize,
    showImageDescription,
    renderMode,
    image
  } = props;
  const readOnlyMode = renderMode === 'ReadOnly' || displayMode === 'DISPLAY_ONLY' || readOnly;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [theSelectedButton, setSelectedButton] = useState(value);
  const helperTextToDisplay = validatemessage || helperText;
  const thePConn = getPConnect();
  const actionsApi = thePConn.getActionsApi();
  const propName = (thePConn.getStateProps() as any).value;
  const [checked, setChecked] = useState<any>(false);
  useEffect(() => {
    // This update theSelectedButton which will update the UI to show the selected button correctly
    setChecked(value);
  }, [value]);
  useEffect(() => {
    if (referenceList?.length > 0 && !readOnlyMode) {
      thePConn.setReferenceList(selectionList);
      updateNewInstuctions(thePConn, selectionList);
    }
  }, [thePConn]);
  useEffect(() => {
    // This update theSelectedButton which will update the UI to show the selected button correctly
    setSelectedButton(value);
  }, [value]);
  if (displayMode === 'DISPLAY_ONLY') {
    return <FieldValueList name={hideLabel ? '' : caption} value={value ? trueLabel : falseLabel} />;
  }
  if (displayMode === 'STACKED_LARGE_VAL') {
    return <FieldValueList name={hideLabel ? '' : caption} value={value ? trueLabel : falseLabel} variant='stacked' />;
  }
  const handleChange = event => {
    handleEvent(actionsApi, 'changeNblur', propName, event.target.checked);
  };
  const handleBlur = event => {
    thePConn.getValidationApi().validate(event.target.checked);
  };
  const handleCheckboxChange = (event, item) => {
    if (event.target.checked) {
      insertInstruction(thePConn, selectionList, selectionKey, primaryField, item);
    } else {
      deleteInstruction(thePConn, selectionList, selectionKey, item);
    }
    thePConn.clearErrorMessages({
      property: selectionList
    });
  };
  const actions = thePConn.getActionsApi();
  const commonProps = {
    ...additionalProps,
    className: 'standard',
    disabled,
    readOnly,
    onClick: (actions as any).onClick
  };
  if (variant === 'card') {
    return <div>
        <h4 className='mt-0 mb-0'>{label}</h4>
        <div className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,40ch),1fr))] auto-rows-fr gap-2'>
          <SelectableCard {...commonProps} testId={testId} displayMode={displayMode} dataSource={datasource} getPConnect={getPConnect} readOnly={renderMode === 'ReadOnly' || displayMode === 'DISPLAY_ONLY' || readOnly} onChange={e => {
          e.stopPropagation();
          const recordKey = selectionKey?.split('.').pop();
          const selectedItem = datasource?.source?.find(item => item[recordKey as any] === e.target.id) ?? {};
          handleCheckboxChange(e, {
            id: selectedItem[recordKey as any],
            primary: selectedItem[recordKey as any]
          });
        }} onBlur={() => {
          thePConn.getValidationApi().validate(selectedvalues, selectionList);
        }} hideFieldLabels={hideFieldLabels} recordKey={selectionKey?.split('.').pop()} cardLabel={primaryField.split('.').pop()} image={{
          imagePosition,
          imageSize,
          showImageDescription,
          imageField: image?.split('.').pop(),
          imageDescription: (thePConn?.getRawMetadata()?.config as any).imageDescription?.split('.').pop()
        }} readOnlyList={selectedvalues} type='checkbox' showNoValue={(renderMode === 'ReadOnly' || readOnly || displayMode === 'DISPLAY_ONLY') && selectedvalues.length === 0} />
          
        </div>
      </div>;
  }
  const handleChangeMultiMode = (event, element) => {
    if (event.target.checked) {
      insertInstruction(thePConn, selectionList, selectionKey, primaryField, {
        id: element.key,
        primary: element.text ?? element.value
      });
    } else {
      deleteInstruction(thePConn, selectionList, selectionKey, {
        id: element.key,
        primary: element.text ?? element.value
      });
    }
    thePConn.clearErrorMessages({
      property: selectionList,
      category: '',
      context: ''
    });
  };
  let theCheckbox;
  const listOfCheckboxes: any = [];
  if (selectionMode === 'multi') {
    const listSourceItems = datasource?.source ?? [];
    const dataField: any = selectionKey?.split?.('.')[1];
    listSourceItems.forEach((element, index) => {
      listOfCheckboxes.push(<label key={index} className='inline-flex items-center gap-2'>
          <input type='checkbox' checked={selectedvalues?.some?.(data => data[dataField] === element.key)} onChange={event => handleChangeMultiMode(event, element)} onBlur={() => {
          thePConn.getValidationApi().validate(selectedvalues, selectionList);
        }} data-testid={`${testId}:${element.value}`} className='h-4 w-4' />
          
          <span>{element.text ?? element.value}</span>
        </label>);
    });
    theCheckbox = <div className='flex flex-col'>{listOfCheckboxes}</div>;
  } else {
    theCheckbox = <label className='inline-flex items-center gap-2' data-test-id={testId}>
        <input type='checkbox' checked={checked} onChange={!readOnly ? handleChange : undefined} onBlur={!readOnly ? handleBlur : undefined} value={value ? 'true' : 'false'} disabled={disabled} readOnly={readOnly} className='h-4 w-4' />
      
        <span>{caption}</span>
      </label>;
  }
  return <div className='flex flex-col gap-1'>
      {!hideLabel && <label className='text-sm font-medium'>
          {label}
          {required ? <span className='ml-1 text-red-600'>*</span> : null}
        </label>}
      <div className={status === 'error' ? 'text-red-600' : ''}>{theCheckbox}</div>
      <div className={`text-sm ${status === 'error' ? 'text-red-600' : 'text-gray-600'}`}>{helperTextToDisplay}</div>
    </div>;
}