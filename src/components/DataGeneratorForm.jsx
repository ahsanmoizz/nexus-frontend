import React, { useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { Plus, Trash2, Settings2, Database, AlertCircle, CheckCircle2, FileSpreadsheet } from 'lucide-react';

const DataGeneratorForm = () => {
    const [datasetName, setDatasetName] = useState('');
    const [generationType, setGenerationType] = useState('permutation');
    const [isRepeated, setIsRepeated] = useState(false);
    const [length, setLength] = useState(3);

    const [items, setItems] = useState([{ value: '', image: '' }]);
    const [status, setStatus] = useState({ type: '', msg: '' });
    const [loading, setLoading] = useState(false);

    const handleAddItem = () => {
        setItems([...items, { value: '', image: '' }]);
    };

    const handleRemoveItem = (index) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const handleItemChange = (index, field, val) => {
        const newItems = [...items];
        newItems[index][field] = val;
        setItems(newItems);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setStatus({ type: '', msg: '' });
        const reader = new FileReader();

        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

                const newItems = [];
                data.forEach(row => {
                    if (row && row.length > 0 && row[0] !== undefined && String(row[0]).trim() !== '') {
                        if (String(row[0]).toLowerCase() === 'value' || String(row[0]).toLowerCase() === 'pattern') {
                            return;
                        }
                        newItems.push({
                            value: String(row[0]).trim(),
                            image: row[1] ? String(row[1]).trim() : ''
                        });
                    }
                });

                if (newItems.length > 0) {
                    setItems(newItems);
                    setStatus({ type: 'success', msg: `Successfully imported ${newItems.length} valid rows from spreadsheet.` });
                } else {
                    setStatus({ type: 'error', msg: 'Could not find any valid data rows in the uploaded file.' });
                }

            } catch (err) {
                console.error(err);
                setStatus({ type: 'error', msg: 'Error parsing spreadsheet. Please ensure it is a valid Excel or CSV file.' });
            }
            e.target.value = null;
        };
        reader.readAsBinaryString(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', msg: '' });

        if (!datasetName) return setStatus({ type: 'error', msg: 'Dataset Name is required.' });

        // Filter out empties
        const rawItems = items.map(i => i.value).filter(val => val.trim() !== '');
        const images = items.map(i => i.image);

        if (rawItems.length === 0) {
            return setStatus({ type: 'error', msg: 'At least one valid item must be provided.' });
        }

        setLoading(true);
        try {
            const payload = {
                datasetName,
                rawItems,
                images,
                generationType,
                isRepeated,
                length: Number(length)
            };

            const res = await axios.post('https://student.curnce.com/api/generate-data', payload);
            setStatus({ type: 'success', msg: `Success! Generated ${res.data.totalCombinationsMade} combinations.` });

            // Reset form on success
            setDatasetName('');
            setItems([{ value: '', image: '' }]);
        } catch (error) {
            setStatus({
                type: 'error',
                msg: error.response?.data?.error || 'Failed to generate dataset. Network error.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 animate-in fade-in zoom-in duration-500">
            <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-slate-900/50 p-6 border-b border-slate-700/50">
                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400 flex items-center gap-3">
                        <Database className="text-blue-400" />
                        Raw Data Matrix Generator
                    </h2>
                    <p className="text-slate-400 mt-2 text-sm">
                        Define your foundational variables and imagery. The generative engine will calculate and store every mathematical possibility.
                    </p>
                </div>

                {/* Status Alerts */}
                {status.msg && (
                    <div className={`p-4 mx-6 mt-6 rounded-xl flex items-center gap-3 text-sm font-medium ${status.type === 'error'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                        {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                        {status.msg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="p-6 space-y-8">

                    {/* Metadata Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Unique Dataset Name</label>
                            <input
                                type="text"
                                value={datasetName}
                                onChange={(e) => setDatasetName(e.target.value)}
                                placeholder="e.g. Master_Dataset_A"
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Output Structure</label>
                            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900/50 rounded-xl border border-slate-700">
                                {['permutation', 'combination', 'exact'].map(type => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setGenerationType(type)}
                                        className={`py-2 px-3 text-xs font-semibold rounded-lg capitalize transition-all ${generationType === type
                                            ? 'bg-blue-500 text-white shadow-lg'
                                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                                            }`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/30 p-5 rounded-2xl border border-slate-800">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                                    <Settings2 size={16} className="text-indigo-400" />
                                    Allow Duplicate Selections
                                </label>
                                <p className="text-xs text-slate-500">e.g. [A, A, A]</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={isRepeated} onChange={() => setIsRepeated(!isRepeated)} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                            </label>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Sequence Length</label>
                            <input
                                type="number"
                                min="1" max="15"
                                value={length}
                                onChange={(e) => setLength(e.target.value)}
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>

                    {/* Arrays Builder */}
                    <div className="space-y-4 pt-4 border-t border-slate-700/50">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <h3 className="text-lg font-semibold text-slate-200">Values & Assets Mapper</h3>

                            <div className="flex flex-wrap items-center gap-3">
                                {/* File Upload Button wrapper */}
                                <div className="relative overflow-hidden group">
                                    <input
                                        type="file"
                                        accept=".csv, .xlsx, .xls"
                                        onChange={handleFileUpload}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        title="Import from Excel/CSV"
                                    />
                                    <button type="button" className="flex items-center gap-2 text-sm bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded-lg transition-all">
                                        <FileSpreadsheet size={16} /> Auto-Import (Excel/CSV)
                                    </button>
                                </div>

                                <div className="h-5 w-px bg-slate-700 hidden sm:block"></div>

                                <button
                                    type="button"
                                    onClick={handleAddItem}
                                    className="flex items-center gap-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-600 transition-colors"
                                >
                                    <Plus size={16} /> Add Row
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <div key={index} className="flex items-center gap-3">
                                    <div className="flex-1 space-y-1">
                                        <input
                                            type="text"
                                            placeholder={`Value (e.g. A)`}
                                            value={item.value}
                                            onChange={(e) => handleItemChange(index, 'value', e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:border-indigo-500 outline-none placeholder:text-slate-600"
                                        />
                                    </div>
                                    <div className="flex-1 space-y-1 relative">
                                        <input
                                            type="url"
                                            placeholder="Image URL (optional)"
                                            value={item.image}
                                            onChange={(e) => handleItemChange(index, 'image', e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-4 pr-10 py-3 text-slate-200 focus:border-indigo-500 outline-none placeholder:text-slate-600"
                                        />
                                        {item.image && (
                                            <div className="absolute right-2 top-2 h-8 w-8 rounded-lg overflow-hidden border border-slate-700 bg-slate-800">
                                                <img src={item.image} alt="preview" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveItem(index)}
                                        disabled={items.length === 1}
                                        className="p-3 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 rounded-xl border border-rose-500/20 disabled:opacity-30 transition-all"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-4 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <span className="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full"></span>
                                    Computing Matrix...
                                </span>
                            ) : "Generate Database Collection"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default DataGeneratorForm;
