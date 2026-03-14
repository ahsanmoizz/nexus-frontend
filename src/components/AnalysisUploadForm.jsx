import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, FileSpreadsheet, Filter, CheckCircle2, AlertCircle, Plus } from 'lucide-react';

const AnalysisUploadForm = () => {
    const [file, setFile] = useState(null);
    const [formData, setFormData] = useState({
        datasetName: '',
        colData: 'Pattern',
        colQuantity: 'Qty',
        colDate: 'Date',
        colTime: 'Time',
        colEventName: '',
        colUsername: '',
        fromDate: '',
        toDate: '',
        fromTime: '00:00',
        toTime: '23:59',
        existingFileId: ''
    });

    const [results, setResults] = useState([]);
    const [status, setStatus] = useState({ type: '', msg: '' });
    const [loading, setLoading] = useState(false);
    const [submittingEvent, setSubmittingEvent] = useState(null);
    const [historicalFiles, setHistoricalFiles] = useState([]);
    const [autoFillData, setAutoFillData] = useState({ eventName: '', username: '' });

    useEffect(() => {
        const fetchFiles = async () => {
            try {
                const res = await axios.get('https://student.curnce.com/api/analysis-files');
                setHistoricalFiles(res.data.data || []);
            } catch (err) {
                console.error("Failed to load historical files.");
            }
        };
        fetchFiles();
    }, []);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) setFile(e.target.files[0]);
    };

    const handleAnalyze = async (e) => {
        e.preventDefault();

        const hasFileOrId = file || formData.existingFileId;
        if (!hasFileOrId || !formData.datasetName || !formData.fromDate || !formData.toDate) {
            return setStatus({ type: 'error', msg: 'Missing file (or cached selection), dataset name, or date boundaries.' });
        }

        const payload = new FormData();
        payload.append('file', file);
        Object.keys(formData).forEach(key => payload.append(key, formData[key]));

        setLoading(true);
        setStatus({ type: '', msg: '' });

        try {
            const res = await axios.post('https://student.curnce.com/api/analyze-data', payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResults(res.data.data || []);
            setAutoFillData({
                eventName: res.data.mappedEventName || '',
                username: res.data.mappedUsername || ''
            });
            setStatus({ type: 'success', msg: `Analyzed ${res.data.totalParsedRows} rows. Found ${res.data.filteredMatches} exact matches.` });
        } catch (err) {
            setStatus({ type: 'error', msg: err.response?.data?.error || 'Analysis failed.' });
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveEvent = async (resultId, rowData) => {
        const eventName = autoFillData.eventName || prompt('Enter Event Name (e.g., Lollypop):');
        if (!eventName) return;
        const subName = autoFillData.username || prompt('Enter Professor Name (optional):');
        const timeRange = `${formData.fromTime}-${formData.toTime}`;

        setSubmittingEvent(resultId);

        // We package the single row into the selectedData array model.
        // Real-world apps might allow multi-selecting rows.
        const selectedData = [{
            combinationValues: rowData.generatedValue,
            imageLinks: rowData.imageLinks
        }];

        try {
            await axios.post('https://student.curnce.com/api/save-event', {
                eventName,
                subName,
                eventDate: formData.fromDate, // Mapping to start of the bounds
                timeRange,
                selectedData
            });
            alert('Event Saved Successfully to Calendar!');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to save event.');
        } finally {
            setSubmittingEvent(null);
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 animate-in fade-in zoom-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Column: Form Setup */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl">
                        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 mb-6">
                            <Filter className="text-indigo-400" size={22} />
                            Analysis Matrix
                        </h2>

                        <form onSubmit={handleAnalyze} className="space-y-5">

                            {/* File Upload OR Selector */}
                            <div className="space-y-3">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Source Spreadsheet</label>

                                <select
                                    name="existingFileId"
                                    value={formData.existingFileId}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-indigo-500 appearance-none"
                                >
                                    <option value="">-- Upload New File Below --</option>
                                    {historicalFiles.map(hf => (
                                        <option key={hf._id} value={hf._id}>
                                            {hf.originalName} (Cached: {new Date(hf.uploadedAt).toLocaleDateString()})
                                        </option>
                                    ))}
                                </select>

                                {!formData.existingFileId && (
                                    <div className="relative group cursor-pointer mt-2">
                                        <input
                                            type="file"
                                            accept=".csv, .xlsx, .xls"
                                            onChange={handleFileChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${file ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-600 bg-slate-900/50 group-hover:border-indigo-500/50 group-hover:bg-indigo-500/10'}`}>
                                            {file ? <FileSpreadsheet size={32} className="text-emerald-400 mb-2" /> : <Upload size={32} className="text-slate-400 mb-2 group-hover:text-indigo-400 transition-colors" />}
                                            <p className="text-sm font-medium text-slate-300">
                                                {file ? file.name : "Drop new Excel/CSV here"}
                                            </p>
                                            {!file && <p className="text-xs text-slate-500 mt-1">or click to browse</p>}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target Dataset</label>
                                <input name="datasetName" onChange={handleInputChange} placeholder="Saved Generator Name" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-500" />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pattern Col</label>
                                    <input name="colData" value={formData.colData} onChange={handleInputChange} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Qty Col</label>
                                    <input name="colQuantity" value={formData.colQuantity} onChange={handleInputChange} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none" />
                                </div>
                            </div>

                            <div className="p-4 bg-slate-900/50 border border-slate-700 rounded-2xl space-y-4">
                                <h3 className="text-sm font-semibold text-slate-300">TCAP Boundaries</h3>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-500">From Date</label>
                                        <input type="date" name="fromDate" onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-500">To Date</label>
                                        <input type="date" name="toDate" onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-500">From Time</label>
                                        <input type="time" name="fromTime" value={formData.fromTime} onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-500">To Time</label>
                                        <input type="time" name="toTime" value={formData.toTime} onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-2">
                                    <div className="space-y-1">
                                        <input name="colDate" value={formData.colDate} onChange={handleInputChange} placeholder="Date Col Name" className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                    <div className="space-y-1">
                                        <input name="colTime" value={formData.colTime} onChange={handleInputChange} placeholder="Time Col Name" className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                    <div className="space-y-1">
                                        <input name="colEventName" value={formData.colEventName} onChange={handleInputChange} placeholder="Event Name Col" className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                    <div className="space-y-1">
                                        <input name="colUsername" value={formData.colUsername} onChange={handleInputChange} placeholder="Username Col" className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200" />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-medium py-3 rounded-xl transition-all disabled:opacity-50"
                            >
                                {loading ? "Analyzing Matrix..." : "Run Analysis"}
                            </button>

                            {status.msg && (
                                <div className={`mt-4 p-3 rounded-lg text-sm flex items-start gap-2 ${status.type === 'error' ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                    {status.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
                                    <span>{status.msg}</span>
                                </div>
                            )}
                        </form>
                    </div>
                </div>

                {/* Right Column: Dynamic Results Table */}
                <div className="lg:col-span-8">
                    <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl h-full shadow-2xl overflow-hidden flex flex-col">
                        <div className="p-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-900/30">
                            <h3 className="font-semibold text-slate-200">Analysis Output</h3>
                            <span className="text-xs px-2.5 py-1 bg-slate-800 text-slate-400 rounded-full border border-slate-700">
                                {results.length} combinations
                            </span>
                        </div>

                        <div className="flex-1 overflow-auto p-2">
                            {results.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3 p-10">
                                    <FileSpreadsheet size={48} className="opacity-20" />
                                    <p>Run an analysis to view projected quantifications.</p>
                                </div>
                            ) : (
                                <div className="space-y-2 p-3">
                                    {results.map((resItem) => (
                                        <div key={resItem._id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-slate-600 transition-colors">
                                            <div className="flex flex-col gap-1.5 ml-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    {resItem.generatedValue.map((val, i) => (
                                                        <span key={i} className="px-2.5 py-1 bg-slate-800 text-slate-300 text-sm font-medium rounded-md border border-slate-700">
                                                            {val}
                                                        </span>
                                                    ))}
                                                </div>
                                                <span className="text-xs text-slate-500 ml-1 mt-1">
                                                    Total Hits: <strong className={resItem.currentValue > 0 ? "text-emerald-400" : "text-slate-400"}>{resItem.currentValue}</strong>
                                                </span>
                                            </div>

                                            <button
                                                onClick={() => handleSaveEvent(resItem._id, resItem)}
                                                disabled={submittingEvent === resItem._id}
                                                className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-blue-600 text-blue-400 hover:text-white text-sm font-medium rounded-xl border border-slate-700 hover:border-blue-500 transition-all shrink-0"
                                            >
                                                {submittingEvent === resItem._id ? (
                                                    <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
                                                ) : (
                                                    <><Plus size={16} /> Save to Calendar</>
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AnalysisUploadForm;
