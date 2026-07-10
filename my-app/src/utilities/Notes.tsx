import { useEffect, useState, type FormEvent } from 'react';

type NotesProps = {
    onSave?: (note: string) => void | Promise<void>;
    onClose?: () => void;
    title?: string;
    initialValue?: string;
};

const Notes = ({ onSave, onClose, title = 'Notes', initialValue = '' }: NotesProps) => {
    const [note, setNote] = useState('');
    const [saveError, setSaveError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setNote(initialValue);
        setSaveError(null);
    }, [initialValue]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSaving(true);
        setSaveError(null);

        try {
            await onSave?.(note);
            onClose?.();
        } catch {
            setSaveError('Unable to save note.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="notes-card" aria-label={title}>
            <div className="notes-header">
                <h2>{title}</h2>
            </div>

            <form className="notes-form" onSubmit={handleSubmit}>
                <label className="notes-label" htmlFor="notes-text">
                    Your note
                </label>
                <textarea
                    id="notes-text"
                    className="notes-textarea"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Write something here..."
                    rows={6}
                />

                <div className="notes-actions">
                    <button className="notes-save-button" type="submit" disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save'}
                    </button>
                    {onClose && (
                        <button className="notes-close-button" type="button" onClick={onClose}>
                            Close
                        </button>
                    )}
                    {saveError && <span className="notes-error">{saveError}</span>}
                </div>
            </form>
        </section>
    );
};

export default Notes;
