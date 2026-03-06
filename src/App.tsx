import React, { useState, useEffect, useRef } from 'react';
import { Pill, Activity, Clock, Calendar, Pencil, X, Check, Save, Search, History, Plus, Home, ChevronLeft, Trash2, PlusCircle, Database, Edit3, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Medicamento {
  nome: string;
  dosagem: string;
  frequencia: string;
  duracao: string;
  finalidade: string;
}

interface TratamentoSalvo {
  id: string;
  nome: string;
  data: string;
  dataFim?: string;
  medicamentos: Medicamento[];
  status?: 'active' | 'finished';
}

export default function App() {
  const [view, setView] = useState<'home' | 'create' | 'history' | 'medications' | 'details'>('home');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editedMedication, setEditedMedication] = useState<Medicamento | null>(null);
  
  // New state for saving and history
  const [tratamentoNome, setTratamentoNome] = useState('');
  const [tratamentoDataInicio, setTratamentoDataInicio] = useState(new Date().toISOString().split('T')[0]);
  const [tratamentoDataFim, setTratamentoDataFim] = useState('');
  const [tratamentosSalvos, setTratamentosSalvos] = useState<TratamentoSalvo[]>([]);
  const [termoBusca, setTermoBusca] = useState('');
  const [selectedTreatment, setSelectedTreatment] = useState<TratamentoSalvo | null>(null);
  const [isEditingTreatment, setIsEditingTreatment] = useState(false);
  const [erro, setErro] = useState('');

  // State for Medication Registry
  const [medicamentosCadastrados, setMedicamentosCadastrados] = useState<string[]>([]);
  const [novoMedicamentoNome, setNovoMedicamentoNome] = useState('');
  
  // State for Manual Addition in Create View
  const [novosMedicamentos, setNovosMedicamentos] = useState<Medicamento[]>([]);
  const [showManualAdd, setShowManualAdd] = useState(true); // Default to open for manual flow
  const [manualMed, setManualMed] = useState<Medicamento>({
    nome: '',
    dosagem: '',
    frequencia: '',
    duracao: '',
    finalidade: ''
  });

  const nameInputRef = useRef<HTMLInputElement>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedTratamentos = localStorage.getItem('tratamentos_medicos');
    if (savedTratamentos) {
      try {
        setTratamentosSalvos(JSON.parse(savedTratamentos));
      } catch (e) {
        console.error("Erro ao carregar tratamentos salvos", e);
      }
    }

    const savedMedications = localStorage.getItem('medicamentos_cadastrados');
    if (savedMedications) {
      try {
        setMedicamentosCadastrados(JSON.parse(savedMedications));
      } catch (e) {
        console.error("Erro ao carregar medicamentos cadastrados", e);
      }
    }
  }, []);

  const cadastrarMedicamento = () => {
    if (!novoMedicamentoNome.trim()) return;
    const nome = novoMedicamentoNome.trim();
    if (medicamentosCadastrados.includes(nome)) {
      alert("Medicamento já cadastrado!");
      return;
    }
    const novos = [...medicamentosCadastrados, nome].sort();
    setMedicamentosCadastrados(novos);
    localStorage.setItem('medicamentos_cadastrados', JSON.stringify(novos));
    setNovoMedicamentoNome('');
  };

  const removerMedicamentoCadastrado = (nome: string) => {
    const novos = medicamentosCadastrados.filter(m => m !== nome);
    setMedicamentosCadastrados(novos);
    localStorage.setItem('medicamentos_cadastrados', JSON.stringify(novos));
  };

  const handleEdit = (index: number, med: Medicamento) => {
    setEditingIndex(index);
    setEditedMedication({ ...med });
  };

  const handleSaveEdit = (index: number) => {
    if (!editedMedication) return;
    const updated = [...novosMedicamentos];
    updated[index] = editedMedication;
    setNovosMedicamentos(updated);
    setEditingIndex(null);
    setEditedMedication(null);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditedMedication(null);
  };

  const handleChangeEdit = (field: keyof Medicamento, value: string) => {
    if (!editedMedication) return;
    setEditedMedication({ ...editedMedication, [field]: value });
  };

  const handleManualAdd = () => {
    if (!manualMed.nome) return;
    
    const newMed = { ...manualMed };
    setNovosMedicamentos([...novosMedicamentos, newMed]);
    
    // Reset manual form but keep it open for rapid entry
    setManualMed({
      nome: '',
      dosagem: '',
      frequencia: '',
      duracao: '',
      finalidade: ''
    });

    // Keep focus on name input
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 0);
  };

  const removerMedicamentoLista = (index: number) => {
    const updated = novosMedicamentos.filter((_, i) => i !== index);
    setNovosMedicamentos(updated);
  };

  const salvarTratamento = () => {
    if (novosMedicamentos.length === 0 || !tratamentoNome.trim()) return;

    if (tratamentoDataFim && tratamentoDataInicio && tratamentoDataFim < tratamentoDataInicio) {
      setErro("A data de término não pode ser anterior à data de início.");
      return;
    }
    
    setErro('');

    const dataInicio = tratamentoDataInicio 
      ? new Date(tratamentoDataInicio).toISOString() 
      : new Date().toISOString();

    const dataFim = tratamentoDataFim
      ? new Date(tratamentoDataFim).toISOString()
      : undefined;

    if (isEditingTreatment && selectedTreatment) {
      // Update existing treatment
      const updatedTratamentos = tratamentosSalvos.map(t => {
        if (t.id === selectedTreatment.id) {
          return {
            ...t,
            nome: tratamentoNome,
            data: dataInicio,
            dataFim: dataFim,
            medicamentos: novosMedicamentos
          };
        }
        return t;
      });
      
      setTratamentosSalvos(updatedTratamentos);
      localStorage.setItem('tratamentos_medicos', JSON.stringify(updatedTratamentos));
      
      // Update selected treatment view
      const updatedTreatment = updatedTratamentos.find(t => t.id === selectedTreatment.id);
      if (updatedTreatment) setSelectedTreatment(updatedTreatment);
      
      setIsEditingTreatment(false);
      setView('details');
    } else {
      // Create new treatment
      const novoTratamento: TratamentoSalvo = {
        id: crypto.randomUUID(),
        nome: tratamentoNome,
        data: dataInicio,
        dataFim: dataFim,
        medicamentos: novosMedicamentos,
        status: 'active'
      };

      const novosTratamentos = [novoTratamento, ...tratamentosSalvos];
      setTratamentosSalvos(novosTratamentos);
      localStorage.setItem('tratamentos_medicos', JSON.stringify(novosTratamentos));
      
      // Return to home and clear
      setView('home');
      setNovosMedicamentos([]);
      setTratamentoNome('');
      setTratamentoDataInicio(new Date().toISOString().split('T')[0]);
      setTratamentoDataFim('');
      setManualMed({
        nome: '',
        dosagem: '',
        frequencia: '',
        duracao: '',
        finalidade: ''
      });
    }
  };

  const excluirTratamento = (id: string) => {
    const novosTratamentos = tratamentosSalvos.filter(t => t.id !== id);
    setTratamentosSalvos(novosTratamentos);
    localStorage.setItem('tratamentos_medicos', JSON.stringify(novosTratamentos));
    if (view === 'details') setView('home');
  };

  const encerrarTratamento = (id: string) => {
    const novosTratamentos = tratamentosSalvos.map(t => {
      if (t.id === id) {
        return { 
          ...t, 
          status: 'finished' as const,
          dataFim: new Date().toISOString()
        };
      }
      return t;
    });
    setTratamentosSalvos(novosTratamentos);
    localStorage.setItem('tratamentos_medicos', JSON.stringify(novosTratamentos));
    if (view === 'details') setView('home');
  };

  const reativarTratamento = (id: string) => {
    const novosTratamentos = tratamentosSalvos.map(t => {
      if (t.id === id) {
        const { dataFim, ...rest } = t;
        return { 
          ...rest, 
          status: 'active' as const
        };
      }
      return t;
    });
    setTratamentosSalvos(novosTratamentos);
    localStorage.setItem('tratamentos_medicos', JSON.stringify(novosTratamentos));
    
    // Update selected treatment and view
    const updatedTreatment = novosTratamentos.find(t => t.id === id);
    if (updatedTreatment) {
      setSelectedTreatment(updatedTreatment);
      setView('details');
    }
  };

  const startNewTreatment = () => {
    setNovosMedicamentos([]);
    setTratamentoNome('');
    setTratamentoDataInicio(new Date().toISOString().split('T')[0]);
    setTratamentoDataFim('');
    setIsEditingTreatment(false);
    setSelectedTreatment(null);
    setView('create');
    setShowManualAdd(true);
  };

  const openTreatmentDetails = (tratamento: TratamentoSalvo) => {
    setSelectedTreatment(tratamento);
    setIsEditingTreatment(false);
    setView('details');
  };

  const startEditingTreatment = () => {
    if (!selectedTreatment) return;
    setTratamentoNome(selectedTreatment.nome);
    setTratamentoDataInicio(selectedTreatment.data.split('T')[0]);
    setTratamentoDataFim(selectedTreatment.dataFim ? selectedTreatment.dataFim.split('T')[0] : '');
    setNovosMedicamentos([...selectedTreatment.medicamentos]);
    setIsEditingTreatment(true);
    setView('create');
  };

  const tratamentosFiltrados = tratamentosSalvos.filter(t => {
    const termo = termoBusca.toLowerCase();
    if (t.nome.toLowerCase().includes(termo)) return true;
    return t.medicamentos.some(m => m.nome.toLowerCase().includes(termo));
  });

  const tratamentosAtivos = tratamentosSalvos.filter(t => t.status !== 'finished');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
            <div className="bg-emerald-600 p-2 rounded-lg">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Medi<span className="text-emerald-600">Track</span>
            </h1>
          </div>
          
          <nav className="flex bg-slate-100 p-1 rounded-lg overflow-x-auto">
            <button
              onClick={() => setView('home')}
              className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                view === 'home' 
                  ? 'bg-white text-emerald-700 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Início</span>
              </div>
            </button>
            <button
              onClick={() => setView('medications')}
              className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                view === 'medications' 
                  ? 'bg-white text-emerald-700 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                <span className="hidden sm:inline">Remédios</span>
              </div>
            </button>
            <button
              onClick={() => {
                setTermoBusca('');
                setView('history');
              }}
              className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                view === 'history' 
                  ? 'bg-white text-emerald-700 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">Histórico</span>
              </div>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* HOME VIEW */}
        {view === 'home' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Tratamentos em Curso</h2>
                <p className="text-slate-500 mt-1">Seus tratamentos ativos e prescrições recentes.</p>
              </div>
              <button
                onClick={startNewTreatment}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium transition-all shadow-sm hover:shadow-md active:scale-95"
              >
                <PlusCircle className="w-5 h-5" />
                Novo Tratamento
              </button>
            </div>

            {tratamentosAtivos.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <div className="bg-emerald-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Pill className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">Nenhum tratamento ativo</h3>
                <p className="text-slate-500 max-w-md mx-auto mb-6">
                  Comece adicionando uma nova receita ou relato médico para acompanhar seus medicamentos de forma organizada.
                </p>
                <button
                  onClick={startNewTreatment}
                  className="text-emerald-600 font-medium hover:text-emerald-700 hover:underline"
                >
                  Criar meu primeiro tratamento &rarr;
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {tratamentosAtivos.map((tratamento) => (
                  <div key={tratamento.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 hover:border-emerald-200 transition-all hover:shadow-md flex flex-col">
                    <div className="p-5 border-b border-slate-100 flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-900 line-clamp-1" title={tratamento.nome}>
                          {tratamento.nome}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(tratamento.data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                        </p>
                      </div>
                      <div className="bg-emerald-100 text-emerald-700 p-2 rounded-lg">
                        <Activity className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="p-5 flex-grow space-y-3">
                      {tratamento.medicamentos.slice(0, 3).map((med, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0"></div>
                          <span className="text-slate-700 font-medium truncate">{med.nome}</span>
                          <span className="text-slate-400 text-xs ml-auto">{med.dosagem}</span>
                        </div>
                      ))}
                      {tratamento.medicamentos.length > 3 && (
                        <p className="text-xs text-slate-400 pl-4">
                          + {tratamento.medicamentos.length - 3} outros medicamentos
                        </p>
                      )}
                    </div>
                    <div className="p-4 bg-slate-50 rounded-b-2xl border-t border-slate-100 flex justify-between items-center">
                      <button 
                        onClick={() => openTreatmentDetails(tratamento)}
                        className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
                      >
                        Ver detalhes
                      </button>
                      <button 
                        onClick={() => encerrarTratamento(tratamento.id)}
                        className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-600 transition-colors px-2 py-1 rounded hover:bg-emerald-50"
                        title="Encerrar tratamento"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Encerrar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MEDICATIONS REGISTRY VIEW */}
        {view === 'medications' && (
          <div className="space-y-8">
            <button 
              onClick={() => setView('home')}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-4"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar para Início
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Add New Medication */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Cadastrar Novo</h2>
                  <form onSubmit={(e) => { e.preventDefault(); cadastrarMedicamento(); }} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Medicamento</label>
                      <input
                        type="text"
                        value={novoMedicamentoNome}
                        onChange={(e) => setNovoMedicamentoNome(e.target.value)}
                        placeholder="Ex: Dipirona Sódica"
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!novoMedicamentoNome.trim()}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      Cadastrar
                    </button>
                  </form>
                </div>
                
                <div className="bg-emerald-50 p-4 rounded-xl text-sm text-emerald-800 border border-emerald-100">
                  <p className="flex gap-2">
                    <Activity className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>
                      Cadastre os medicamentos mais usados para facilitar o preenchimento manual nos tratamentos e evitar erros de digitação.
                    </span>
                  </p>
                </div>
              </div>

              {/* List of Medications */}
              <div className="lg:col-span-2">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Medicamentos Cadastrados ({medicamentosCadastrados.length})</h2>
                {medicamentosCadastrados.length === 0 ? (
                  <div className="bg-slate-50 rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                    Nenhum medicamento cadastrado ainda.
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="divide-y divide-slate-100">
                      {medicamentosCadastrados.map((med, idx) => (
                        <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="bg-emerald-100 p-1.5 rounded-md text-emerald-700">
                              <Pill className="w-4 h-4" />
                            </div>
                            <span className="font-medium text-slate-900">{med}</span>
                          </div>
                          <button
                            onClick={() => removerMedicamentoCadastrado(med)}
                            className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all"
                            title="Remover"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CREATE TREATMENT VIEW (MANUAL) */}
        {view === 'create' && (
          <div className="space-y-6">
            <button 
              onClick={() => {
                if (isEditingTreatment) {
                  setView('details');
                  setIsEditingTreatment(false);
                } else {
                  setView('home');
                }
              }}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-4"
            >
              <ChevronLeft className="w-4 h-4" />
              {isEditingTreatment ? 'Cancelar Edição' : 'Voltar para Início'}
            </button>

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                  {isEditingTreatment ? 'Editar Tratamento' : 'Novo Tratamento'}
                </h2>
                <p className="text-slate-500">
                  {isEditingTreatment 
                    ? 'Atualize os detalhes e medicamentos do tratamento.'
                    : 'Adicione os medicamentos e detalhes do tratamento manualmente.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Form */}
              <div className="lg:col-span-1 space-y-6">
                {/* Treatment Name Input */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nome do Tratamento</label>
                    <input
                      type="text"
                      value={tratamentoNome}
                      onChange={(e) => setTratamentoNome(e.target.value)}
                      placeholder="Ex: Gripe Inverno 2023"
                      className="w-full p-3 border border-slate-200 rounded-xl text-base focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Data de Início</label>
                    <input
                      type="date"
                      value={tratamentoDataInicio}
                      onChange={(e) => {
                        setTratamentoDataInicio(e.target.value);
                        setErro('');
                      }}
                      className="w-full p-3 border border-slate-200 rounded-xl text-base focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                  
                  {isEditingTreatment && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Data de Término (Opcional)</label>
                      <input
                        type="date"
                        min={tratamentoDataInicio}
                        value={tratamentoDataFim}
                        onChange={(e) => {
                          setTratamentoDataFim(e.target.value);
                          setErro('');
                        }}
                        className={`w-full p-3 border rounded-xl text-base focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${erro ? 'border-red-300 bg-red-50' : 'border-slate-200'}`}
                      />
                      {erro && (
                        <p className="text-red-500 text-xs mt-1">{erro}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Add Medication Form */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-200 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
                  <h3 className="font-semibold text-slate-900 flex items-center gap-2 mb-4">
                    <PlusCircle className="w-5 h-5 text-emerald-600" />
                    Adicionar Medicamento
                  </h3>
                  
                  <form onSubmit={(e) => { e.preventDefault(); handleManualAdd(); }} className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-slate-500 mb-1 block">Nome</label>
                      <input
                        ref={nameInputRef}
                        list="medications-list"
                        type="text"
                        value={manualMed.nome}
                        onChange={(e) => setManualMed({...manualMed, nome: e.target.value})}
                        placeholder="Selecione ou digite..."
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                      <datalist id="medications-list">
                        {medicamentosCadastrados.map((med, idx) => (
                          <option key={idx} value={med} />
                        ))}
                      </datalist>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Dosagem</label>
                        <input
                          type="text"
                          value={manualMed.dosagem}
                          onChange={(e) => setManualMed({...manualMed, dosagem: e.target.value})}
                          placeholder="Ex: 500mg"
                          className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Finalidade</label>
                        <input
                          type="text"
                          value={manualMed.finalidade}
                          onChange={(e) => setManualMed({...manualMed, finalidade: e.target.value})}
                          placeholder="Ex: Dor"
                          className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Frequência</label>
                        <input
                          type="text"
                          value={manualMed.frequencia}
                          onChange={(e) => setManualMed({...manualMed, frequencia: e.target.value})}
                          placeholder="Ex: 8/8h"
                          className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Duração</label>
                        <input
                          type="text"
                          value={manualMed.duracao}
                          onChange={(e) => setManualMed({...manualMed, duracao: e.target.value})}
                          placeholder="Ex: 5 dias"
                          className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!manualMed.nome}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm active:scale-95 mt-2"
                    >
                      Adicionar à Lista
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: List */}
              <div className="lg:col-span-2 flex flex-col h-full">
                <div className="bg-slate-100 rounded-2xl p-1 min-h-[500px] border border-slate-200/60 flex flex-col h-full">
                  {novosMedicamentos.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 text-center flex-grow">
                      <div className="bg-white p-4 rounded-full mb-4 shadow-sm">
                        <Pill className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="font-medium text-slate-600">Lista vazia</p>
                      <p className="text-sm mt-1">Adicione medicamentos usando o formulário ao lado.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 p-3 flex-grow overflow-y-auto">
                      {novosMedicamentos.map((med, idx) => (
                        <div key={idx} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:border-emerald-200 transition-colors group relative">
                          {editingIndex === idx && editedMedication ? (
                            // Edit Mode
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="text-xs font-medium text-slate-500">Nome</label>
                                  <input
                                    type="text"
                                    value={editedMedication.nome}
                                    onChange={(e) => handleChangeEdit('nome', e.target.value)}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs font-medium text-slate-500">Dosagem</label>
                                  <input
                                    type="text"
                                    value={editedMedication.dosagem}
                                    onChange={(e) => handleChangeEdit('dosagem', e.target.value)}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                  />
                                </div>
                              </div>
                              
                              <div>
                                <label className="text-xs font-medium text-slate-500">Finalidade</label>
                                <input
                                  type="text"
                                  value={editedMedication.finalidade}
                                  onChange={(e) => handleChangeEdit('finalidade', e.target.value)}
                                  className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="text-xs font-medium text-slate-500">Frequência</label>
                                  <input
                                    type="text"
                                    value={editedMedication.frequencia}
                                    onChange={(e) => handleChangeEdit('frequencia', e.target.value)}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs font-medium text-slate-500">Duração</label>
                                  <input
                                    type="text"
                                    value={editedMedication.duracao}
                                    onChange={(e) => handleChangeEdit('duracao', e.target.value)}
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                  />
                                </div>
                              </div>

                              <div className="flex justify-end gap-2 mt-2">
                                <button
                                  onClick={handleCancelEdit}
                                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                                  title="Cancelar"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleSaveEdit(idx)}
                                  className="p-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg transition-colors"
                                  title="Salvar"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            // View Mode
                            <>
                              <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => handleEdit(idx, med)}
                                  className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                  title="Editar"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removerMedicamentoLista(idx)}
                                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Remover"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="flex items-start justify-between mb-3 pr-16">
                                <div className="flex items-center gap-3">
                                  <div className="bg-emerald-100 p-2 rounded-lg text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                    <Pill className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-slate-900">{med.nome}</h3>
                                    <p className="text-sm text-slate-500">{med.dosagem}</p>
                                  </div>
                                </div>
                                <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-md uppercase tracking-wide">
                                  {med.finalidade}
                                </span>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                  <Clock className="w-4 h-4 text-slate-400" />
                                  <span>{med.frequencia}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                  <Calendar className="w-4 h-4 text-slate-400" />
                                  <span>{med.duracao}</span>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="p-4 bg-white border-t border-slate-200 rounded-b-2xl mt-auto">
                    <div className="flex items-center justify-between gap-4">
                      <div className="text-sm text-slate-500">
                        {novosMedicamentos.length} item(s) na lista
                      </div>
                      <button
                        onClick={salvarTratamento}
                        disabled={novosMedicamentos.length === 0 || !tratamentoNome.trim()}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-all shadow-sm hover:shadow-md active:scale-95"
                      >
                        <Save className="w-5 h-5" />
                        {isEditingTreatment ? 'Atualizar Tratamento' : 'Salvar Tratamento'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TREATMENT DETAILS VIEW */}
        {view === 'details' && selectedTreatment && (
          <div className="space-y-6">
            <button 
              onClick={() => setView('home')}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-4"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar para Início
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-900">{selectedTreatment.nome}</h2>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      Início: {new Date(selectedTreatment.data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      {selectedTreatment.dataFim && (
                        <> • Fim: {new Date(selectedTreatment.dataFim).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Pill className="w-4 h-4" />
                      {selectedTreatment.medicamentos.length} medicamentos
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {selectedTreatment.status === 'finished' ? (
                    <button
                      onClick={() => reativarTratamento(selectedTreatment.id)}
                      className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      <Activity className="w-4 h-4" />
                      Reativar
                    </button>
                  ) : (
                    <button
                      onClick={startEditingTreatment}
                      className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      Editar
                    </button>
                  )}
                  <button
                    onClick={() => excluirTratamento(selectedTreatment.id)}
                    className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Excluir
                  </button>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Medicamentos Prescritos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedTreatment.medicamentos.map((med, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:border-emerald-100 transition-colors">
                      <div className="bg-emerald-100 p-2 rounded-lg text-emerald-700 mt-0.5">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-slate-900">{med.nome}</span>
                          <span className="text-[10px] uppercase tracking-wide bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded-full">
                            {med.finalidade}
                          </span>
                        </div>
                        <p className="text-sm text-emerald-700 font-medium mb-2">{med.dosagem}</p>
                        <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {med.frequencia}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {med.duracao}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* HISTORY VIEW */}
        {view === 'history' && (
          <div className="space-y-6">
            <button 
              onClick={() => setView('home')}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-4"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar para Início
            </button>

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 mb-2">Histórico Completo</h2>
                <p className="text-slate-500">
                  Busque por tratamentos passados ou medicamentos específicos.
                </p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
                placeholder="Buscar por nome do tratamento ou medicamento..."
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-base"
              />
            </div>

            {/* Results List */}
            <div className="grid gap-6">
              {tratamentosFiltrados.length === 0 ? (
                <div className="text-center py-12 text-slate-400 bg-slate-100 rounded-2xl border border-slate-200/60">
                  <History className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Nenhum tratamento encontrado.</p>
                </div>
              ) : (
                tratamentosFiltrados.map((tratamento) => (
                  <div key={tratamento.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-900">{tratamento.nome}</h3>
                        <p className="text-xs text-slate-500">
                          Início em {new Date(tratamento.data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                          {tratamento.dataFim && (
                            <> • Fim em {new Date(tratamento.dataFim).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {tratamento.status === 'finished' ? (
                          <span className="bg-slate-100 text-slate-600 text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Encerrado
                          </span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-700 text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            Em andamento
                          </span>
                        )}
                        <span className="bg-slate-100 text-slate-600 text-xs font-medium px-2 py-1 rounded-full">
                          {tratamento.medicamentos.length} meds
                        </span>
                        {tratamento.status === 'finished' && (
                          <button 
                            onClick={() => reativarTratamento(tratamento.id)}
                            className="text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Reativar
                          </button>
                        )}
                        <button 
                          onClick={() => openTreatmentDetails(tratamento)}
                          className="text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Ver detalhes
                        </button>
                      </div>
                    </div>
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {tratamento.medicamentos.map((med, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/30 transition-colors">
                          <div className="bg-emerald-100 p-1.5 rounded-md text-emerald-700 mt-0.5">
                            <Pill className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-slate-900 text-sm">{med.nome}</span>
                              <span className="text-[10px] uppercase tracking-wide bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                                {med.finalidade}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                              <p>Dosagem: {med.dosagem}</p>
                              <p>Como tomar: {med.frequencia} por {med.duracao}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
