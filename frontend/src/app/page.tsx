'use client';

import { ChangeEvent, DragEvent, useEffect, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis
} from 'recharts';

interface PredictionResult {
  filename: string;
  prediction: string;
  confidence: string;
}

interface DatasetStats {
  class_distribution: { name: string; value: number }[];
  feature_means: { technique: string; avg_zcr: number; avg_rms: number }[];
}

interface LiveHistoryItem {
  id: number;
  filename: string;
  prediction: string;
  confidence_value: number;
}

interface FeatureCorrelationItem {
  rms: number;
  zcr: number;
  technique: string;
}

interface MfccRangeItem {
  name: string;
  min: number;
  max: number;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'classifier' | 'dataset' | 'live'>('classifier');

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);

  const [datasetStats, setDatasetStats] = useState<DatasetStats | null>(null);
  const [liveHistory, setLiveHistory] = useState<LiveHistoryItem[]>([]);
  const [correlationData, setCorrelationData] = useState<FeatureCorrelationItem[]>([]);
  const [mfccRangesData, setMfccRangesData] = useState<MfccRangeItem[]>([]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b'];

  useEffect(() => {
    if (activeTab === 'dataset') {
      if (!datasetStats) {
        fetch('http://localhost:8000/analytics/training-dataset')
          .then(res => res.json())
          .then(data => setDatasetStats(data))
          .catch(() => setError("Nie udało się pobrać statystyk zbioru uczącego."));
      }
      if (correlationData.length === 0) {
        fetch('http://localhost:8000/analytics/features-correlation')
          .then(res => res.json())
          .then(data => setCorrelationData(data))
          .catch(() => setError("Nie udało się pobrać danych korelacji cech."));
      }
      if (mfccRangesData.length === 0) {
        fetch('http://localhost:8000/analytics/mfcc-ranges')
          .then(res => res.json())
          .then(data => setMfccRangesData(data))
          .catch(() => setError("Nie udało się pobrać zakresów MFCC."));
      }
    }
    if (activeTab === 'live') {
      fetch('http://localhost:8000/analytics/live-history')
        .then(res => res.json())
        .then(data => setLiveHistory(data))
        .catch(() => setError("Nie udało się pobrać historii live."));
    }
  }, [activeTab, datasetStats, correlationData.length, mfccRangesData.length]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError(null);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault(); e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIsDragActive(true);
    else if (e.type === "dragleave") setIsDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault(); e.stopPropagation(); setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith('.wav')) {
        setFile(droppedFile); setResult(null); setError(null);
      } else {
        setError("System obsługuje wyłącznie pliki w formacie .wav");
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true); setError(null); setResult(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8000/predict', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Błąd serwera podczas analizy.');
      const data: PredictionResult = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Brak połączenia z backendem.');
    } finally { setLoading(false); }
  };

  return (
    <div className="flex h-screen bg-zinc-50 font-sans dark:bg-black text-zinc-900 dark:text-zinc-50 overflow-hidden">
      
      <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-8 px-2">
            <span className="text-2xl">🎸</span>
            <h1 className="text-xl font-bold tracking-tight">NeuroChord</h1>
          </div>
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('classifier')}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'classifier' 
                  ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950' 
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              📊 Klasyfikator Audio
            </button>
            <button
              onClick={() => setActiveTab('dataset')}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'dataset' 
                  ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950' 
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              📚 Zbiór Treningowy
            </button>
            <button
              onClick={() => setActiveTab('live')}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'live' 
                  ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950' 
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              ⏱️ Monitor Live
            </button>
          </nav>
        </div>
        <div className="text-xs text-zinc-400 dark:text-zinc-500 px-2">
          v1.0.0 • ML Project
        </div>
      </aside>
      <main className="flex-1 p-10 overflow-y-auto">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400">
            ⚠️ {error}
          </div>
        )}

        {activeTab === 'classifier' && (
          <div className="max-w-xl mx-auto mt-12 bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <header className="mb-6">
              <h2 className="text-2xl font-bold">Analiza Sygnału W Czasie Rzeczywistym</h2>
              <p className="text-sm text-zinc-500 mt-1">Wgraj surową próbkę audio z gitary elektrycznej.</p>
            </header>

            <div
              onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer ${
                isDragActive ? 'border-zinc-900 bg-zinc-100 dark:border-zinc-50 dark:bg-zinc-800/50' : 'border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900'
              }`}
            >
              <input type="file" accept=".wav" onChange={handleFileChange} className="hidden" id="audio-input" />
              <label htmlFor="audio-input" className="cursor-pointer flex flex-col items-center">
                <span className="text-4xl mb-3">🎵</span>
                <p className="text-sm font-medium">{file ? `Wybrano: ${file.name}` : "Przeciągnij plik .wav lub kliknij"}</p>
              </label>
            </div>

            {file && (
              <button onClick={handleUpload} disabled={loading} className="mt-6 h-12 w-full rounded-full bg-zinc-950 text-sm font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 disabled:opacity-50">
                {loading ? 'Ekstrakcja cech w Librosie...' : 'Uruchom model ML'}
              </button>
            )}

            {result && (
              <div className="mt-8 p-6 rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/50">
                <h3 className="text-xs font-semibold uppercase text-zinc-400">Wynik inferencji:</h3>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-zinc-950 dark:text-zinc-50">{result.prediction}</span>
                  <span className="text-sm font-mono bg-zinc-200 px-3 py-1 rounded-full dark:bg-zinc-800">{result.confidence}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'dataset' && datasetStats && (
          <div className="space-y-8">
            <header>
              <h2 className="text-2xl font-bold">Struktura Zbioru Treningowego</h2>
              <p className="text-sm text-zinc-500">Metryki wyciągnięte z Dataset 2 (IDMT-SMT-GUITAR) podczas fazy inżynierii danych.</p>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-sm font-semibold mb-4 text-zinc-400">Zbalansowanie klas (Liczba próbek)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={datasetStats.class_distribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {datasetStats.class_distribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Wykres Słupkowy - Porównanie Cech */}
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-sm font-semibold mb-4 text-zinc-400">Średnia wartość Zero Crossing Rate (ZCR)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={datasetStats.feature_means}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="technique" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="avg_zcr" fill="#10b981" radius={[4, 4, 0, 0]} name="Średni ZCR" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-sm font-semibold mb-2 text-zinc-400">Przestrzeń Cech: Korelacja RMS vs ZCR</h3>
                <p className="text-xs text-zinc-500 mb-4">Wizualizacja skupień (klastrów) próbek audio w przestrzeni dwuwymiarowej.</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis type="number" dataKey="rms" name="Energia RMS" />
                      <YAxis type="number" dataKey="zcr" name="Wskaźnik ZCR" />
                      <ZAxis type="category" dataKey="technique" name="Technika" />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Legend />
                      <Scatter name="Palm Muting" data={correlationData.filter(d => d.technique === 'Palm Muting')} fill="#f59e0b" />
                      <Scatter name="Picked" data={correlationData.filter(d => d.technique === 'Picked')} fill="#10b981" />
                      <Scatter name="Fingerstyle" data={correlationData.filter(d => d.technique === 'Fingerstyle')} fill="#3b82f6" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-sm font-semibold mb-2 text-zinc-400">Rozpiętość Skali: Zakresy Współczynników MFCC</h3>
                <p className="text-xs text-zinc-500 mb-4">Wizualne uzasadnienie konieczności stosowania Standaryzacji (StandardScaler).</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={mfccRangesData} margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area dataKey="max" fill="#8884d8" stroke="#8884d8" fillOpacity={0.2} name="Maksymalna wartość" />
                      <Bar dataKey="min" barSize={10} fill="#f43f5e" name="Minimalna wartość" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'live' && (
          <div className="space-y-8">
            <header>
              <h2 className="text-2xl font-bold">Monitor Logów i Pewności Modelu</h2>
              <p className="text-sm text-zinc-500">Historia zapytań zarejestrowanych w pamięci RAM serwera FastAPI od startu usługi.</p>
            </header>

            {liveHistory.length === 0 ? (
              <div className="text-center py-20 text-zinc-400">
                Brak zarejestrowanych zapytań. Wgraj najpierw plik w zakładce Klasyfikator!
              </div>
            ) : (
              <div className="space-y-8">
                <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <h3 className="text-sm font-semibold mb-4 text-zinc-400 font-mono">Rozkład Pewności (Confidence Trend) [%]</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={liveHistory}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="id" name="Zapytanie nr" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="confidence_value" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5 }} name="Pewność %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-400 text-xs uppercase font-mono border-b border-zinc-200 dark:border-zinc-800">
                      <tr>
                        <th className="p-4">ID</th>
                        <th className="p-4">Nazwa Pliku</th>
                        <th className="p-4">Predykcja</th>
                        <th className="p-4 text-right">Pewność [%]</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {liveHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                          <td className="p-4 font-mono text-zinc-400">{item.id}</td>
                          <td className="p-4 font-medium truncate max-w-xs">{item.filename}</td>
                          <td className="p-4">
                            <span className="inline-flex px-2 py-1 rounded text-xs bg-zinc-100 dark:bg-zinc-800 font-medium">
                              {item.prediction}
                            </span>
                          </td>
                          <td className="p-4 text-right font-mono font-semibold text-blue-500">{item.confidence_value}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}