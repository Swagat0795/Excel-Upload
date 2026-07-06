import { useEffect, useState, type FormEvent } from 'react';
import 'devextreme/dist/css/dx.fluent.blue.light.css';
import {
    Form,
    SimpleItem,
    GroupItem,
    ButtonItem,
    NumericRule,
    EmailRule
} from 'devextreme-react/form';
import type { FieldDataChangedEvent } from 'devextreme/ui/form';
import { DataGrid } from 'devextreme-react';

type CustomerTaxRequest = {
    FirstName: string;
    LastName: string;
    Email: string;
    AnnualCtc: number;
};

type Customer = {
    firstName: string;
    lastName: string;
    email: string;
    annualCtc: number;
    tds: number;
    annualIncome: number;
    monthlyIncome: number;
};

const submitButtonOptions = {
    text: 'Save',
    useSubmitBehavior: true
};

const App = () => {
    const [formData, setFormData] = useState<CustomerTaxRequest>({
        FirstName: '',
        LastName: '',
        Email: '',
        AnnualCtc: 0
    });
    const [loading, setLoading] = useState(false);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [error, setError] = useState<string | null>(null);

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
        setLoading(true);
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
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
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
                    <ButtonItem buttonOptions={{ ...submitButtonOptions, text: loading ? 'Saving...' : 'Save' }} />
                    <ButtonItem buttonOptions={{ text: 'Import', onClick: () => { alert('Imported'); } }} />
                </Form>
            </form>

         <div className="App">
            <DataGrid
                dataSource={customers}
                keyExpr="firstName">
            </DataGrid>
        </div>
        </div>
    );
};

export default App;
