import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import 'devextreme/dist/css/dx.fluent.blue.light.css';
import './App.css';
import {
    Form,
    SimpleItem,
    GroupItem,
    ButtonItem,
    NumericRule,
    EmailRule
} from 'devextreme-react/form';
import type { FieldDataChangedEvent } from 'devextreme/ui/form';
import type { RowPreparedEvent } from 'devextreme/ui/data_grid';
import DataGrid, { Column, Button as GridButton } from 'devextreme-react/data-grid';
import Notes from './utilities/Notes';

type CustomerTaxRequest = {
    FirstName: string;
    LastName: string;
    Email: string;
    AnnualCtc: number;
};

type Customer = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    annualCtc: number;
    tds: number;
    annualIncome: number;
    monthlyIncome: number;
    notes?: string | null;
};

const submitButtonOptions = {
    text: 'Save',
    useSubmitBehavior: true
};

const App = () => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [formData, setFormData] = useState<CustomerTaxRequest>({
        FirstName: '',
        LastName: '',
        Email: '',
        AnnualCtc: 0
    });
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const [uploadMessage, setUploadMessage] = useState<string | null>(null);
    const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
    const [activeNote, setActiveNote] = useState('');
    const [isNotesOpen, setIsNotesOpen] = useState(false);
    const [isNotesLoading, setIsNotesLoading] = useState(false);
    const dismissedPreviewCustomerKeyRef = useRef<string | null>(null);
    const [notePreview, setNotePreview] = useState<{
        customerKey: string;
        note: string;
        top: number;
        left: number;
        placement: 'left' | 'right';
    } | null>(null);

    const handleRowPrepared = (e: RowPreparedEvent<Customer>) => {
        if (e.rowType !== 'data' || !e.data || !e.rowElement) {
            return;
        }

        const customer = e.data as Customer;
        const customerKey = `customer-note:${customer.id}`;
        const note = (customer.notes ?? '').trim();

        if (!note) {
            e.rowElement.onmouseenter = null;
            e.rowElement.onmouseleave = null;
            e.rowElement.classList.remove('customer-row-has-note', 'customer-row-active', 'customer-row-inactive');
            return;
        }

        const showPreview = (event: MouseEvent) => {
            if (dismissedPreviewCustomerKeyRef.current === customerKey) {
                return;
            }

            const rowElement = event.currentTarget as HTMLElement;
            const rect = rowElement.getBoundingClientRect();
            const popupWidth = 320;
            const gap = 12;
            const spaceOnRight = window.innerWidth - rect.right;
            const placement: 'left' | 'right' = spaceOnRight >= popupWidth + gap ? 'right' : 'left';
            const left =
                placement === 'right'
                    ? rect.right + gap
                    : Math.max(gap, rect.left - popupWidth - gap);
            const top = Math.max(gap, Math.min(rect.top, window.innerHeight - 220));

            setNotePreview((current) => {
                if (
                    current &&
                    current.customerKey === customerKey &&
                    current.note === note &&
                    current.top === top &&
                    current.left === left &&
                    current.placement === placement
                ) {
                    return current;
                }

                return {
                    customerKey,
                    note,
                    top,
                    left,
                    placement
                };
            });
            e.rowElement.classList.add('customer-row-active');
            e.rowElement.classList.remove('customer-row-inactive');
        };

        const hidePreview = () => {
            setNotePreview((current) => {
                if (!current || current.customerKey !== customerKey) {
                    return current;
                }

                return null;
            });
            dismissedPreviewCustomerKeyRef.current = null;
            e.rowElement.classList.remove('customer-row-active');
            e.rowElement.classList.add('customer-row-inactive');
        };

        e.rowElement.onmouseenter = showPreview;
        e.rowElement.onmouseleave = hidePreview;
        e.rowElement.classList.add('customer-row-has-note', 'customer-row-inactive');
    };

    const loadCustomers = async () => {
        const response = await fetch('/api/CustomerTax/GetAll');

        if (!response.ok) {
            throw new Error('Failed to load customers.');
        }

        const data = (await response.json()) as Customer[];
        setCustomers(data);
    };

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                await loadCustomers();
            } catch {
                setError('Failed to load customers.');
            }
        };

        fetchCustomers();
    }, []);

    const handleFieldDataChanged = (e: FieldDataChangedEvent) => {
        if (!e.dataField) {
            return;
        }

        const fieldName = e.dataField as keyof CustomerTaxRequest;
        const nextValue = e.value as CustomerTaxRequest[typeof fieldName];

        setFormData((current) => ({
            ...current,
            [fieldName]: nextValue
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        try {
            const response = await fetch('/api/CustomerTax', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                throw new Error('Failed to send the data');
            }

            await loadCustomers();
        } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Unable to save customer.');
        }
    };

    const uploadFile = async (file: File) => {
        setError(null);
        setUploadMessage(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/Storage/upload', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || 'Failed to upload the file.');
            }

            setUploadMessage(`${file.name} uploaded to blob storage and queued for Service Bus.`);
        } catch (uploadError) {
            setError(uploadError instanceof Error ? uploadError.message : 'Unable to upload the file.');
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const fileName = file.name.toLowerCase();
        if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
            setError('Please choose an Excel file with .xls or .xlsx extension.');
            event.target.value = '';
            return;
        }

        setSelectedFileName(file.name);
        await uploadFile(file);
        event.target.value = '';
    };

    const openNotesForCustomer = async (customer: Customer) => {
        setActiveCustomer(customer);
        setIsNotesOpen(true);
        setIsNotesLoading(true);

        try {
            const response = await fetch(`/api/CustomerTax/${customer.id}/notes`);

            if (!response.ok) {
                throw new Error('Failed to load notes.');
            }

            const note = (await response.json()) as string;
            setActiveNote(note);
            setActiveCustomer((current) => (current ? { ...current, notes: note } : current));
        } catch {
            setActiveNote(customer.notes ?? '');
            setError('Failed to load notes.');
        } finally {
            setIsNotesLoading(false);
        }
    };

    const closeNotes = () => {
        setIsNotesOpen(false);
        setActiveCustomer(null);
        setActiveNote('');
        dismissedPreviewCustomerKeyRef.current = null;
    };

    const closeNotePreview = () => {
        dismissedPreviewCustomerKeyRef.current = notePreview?.customerKey ?? null;
        setNotePreview(null);
    };

    const saveCustomerNote = async (note: string) => {
        if (!activeCustomer) {
            return;
        }

        const response = await fetch(`/api/CustomerTax/${activeCustomer.id}/notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ notes: note })
        });

        if (!response.ok) {
            throw new Error('Failed to save note.');
        }

        setActiveNote(note);
        setActiveCustomer((current) => (current ? { ...current, notes: note } : current));
        setCustomers((current) =>
            current.map((customer) =>
                customer.id === activeCustomer.id ? { ...customer, notes: note } : customer
            )
        );
    };

    return (
        <div className="app-shell">
            <div className="content-card">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden-file-input"
                    onChange={handleFileChange}
                />
                <form onSubmit={handleSubmit}>
                    <Form
                        formData={formData}
                        colCount={2}
                        onFieldDataChanged={handleFieldDataChanged}
                    >
                        <GroupItem caption="Personal Information" colCount={2}>
                            <SimpleItem dataField="FirstName" isRequired={true} />
                            <SimpleItem dataField="LastName" isRequired={true} />
                            <SimpleItem dataField="Email" isRequired={true}>
                                <EmailRule />
                            </SimpleItem>
                            <SimpleItem dataField="AnnualCtc" isRequired={true}>
                                <NumericRule />
                            </SimpleItem>
                        </GroupItem>
                        <ButtonItem buttonOptions={submitButtonOptions} />
                        <ButtonItem buttonOptions={{ text: 'Import', onClick: handleImportClick, useSubmitBehavior: false }} />
                    </Form>
                </form>

                <div className="upload-status">
                    {selectedFileName && <p>Selected file: {selectedFileName}</p>}
                    {uploadMessage && <p className="success-message">{uploadMessage}</p>}
                    {error && <p className="error-message">{error}</p>}
                </div>

                <div className="grid-wrap">
                    <DataGrid
                        dataSource={customers}
                        keyExpr="id"
                        showBorders={true}
                        rowAlternationEnabled={true}
                        columnAutoWidth={true}
                        onRowPrepared={handleRowPrepared}
                    >
                        <Column dataField="firstName" caption="First Name" />
                        <Column dataField="lastName" caption="Last Name" />
                        <Column dataField="email" caption="Email" />
                        <Column dataField="annualCtc" caption="Annual CTC" dataType="number" />
                        <Column dataField="tds" caption="TDS" dataType="number" />
                        <Column dataField="annualIncome" caption="Annual Income" dataType="number" />
                        <Column dataField="monthlyIncome" caption="Monthly Income" dataType="number" />
                        <Column type="buttons" caption="Actions" width={90}>
                            <GridButton
                                render={(cellInfo) => {
                                    const customer = cellInfo.data as Customer | undefined;

                                    if (!customer) {
                                        return null;
                                    }

                                    return (
                                        <button
                                            type="button"
                                            className="customer-action-trigger dx-button dx-button-mode-text dx-widget"
                                            aria-label="Add Notes"
                                            onClick={() => {
                                                void openNotesForCustomer(customer);
                                            }}
                                        >
                                            <span className="dx-button-content">
                                                <span className="dx-icon dx-icon-overflow" />
                                            </span>
                                        </button>
                                    );
                                }}
                            />
                        </Column>
                    </DataGrid>
                </div>
            </div>

            {isNotesOpen && activeCustomer && (
                <div className="notes-modal-backdrop" role="presentation" onClick={closeNotes}>
                    <div
                        className="notes-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="customer-notes-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="notes-modal-header">
                            <div>
                                <h2 id="customer-notes-title">
                                    Notes for {activeCustomer.firstName} {activeCustomer.lastName}
                                </h2>
                                <p>{activeCustomer.email}</p>
                            </div>
                        </div>
                        <Notes
                            title="Add Note"
                            initialValue={activeNote}
                            onSave={saveCustomerNote}
                            onClose={closeNotes}
                        />
                        {isNotesLoading && <p className="notes-loading">Loading note...</p>}
                    </div>
                </div>
            )}

            {notePreview && (
                <div
                    className={`note-preview note-preview--${notePreview.placement}`}
                    data-state={notePreview ? 'active' : 'inactive'}
                    style={{
                        top: `${notePreview.top}px`,
                        left: `${notePreview.left}px`
                    }}
                    role="tooltip"
                    aria-live="polite"
                >
                    <button
                        type="button"
                        className="note-preview__close"
                        aria-label="Close note preview"
                        onClick={closeNotePreview}
                    >
                        ×
                    </button>
                    <div className="note-preview__body">{notePreview.note}</div>
                </div>
            )}
        </div>
    );
};

export default App;
