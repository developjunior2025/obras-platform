import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  CheckSquare, 
  Plus, 
  Trash2, 
  FileText, 
  Layers, 
  Clock, 
  AlertTriangle,
  Play,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { SCurveChart } from '../../components/SCurveChart';
import { BudgetVarianceChart } from '../../components/BudgetVarianceChart';
import { ProjectStatusBadge } from '../../components/ProjectStatusBadge';
import type { ProjectState } from '../../components/ProjectStatusBadge';

export const ProjectDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'cronograma' | 'budget' | 'invoices' | 'auditoria'>('overview');

  // Modals / Form State
  const [showStageModal, setShowStageModal] = useState(false);
  const [stageName, setStageName] = useState('');
  
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [taskStageId, setTaskStageId] = useState('');
  const [taskPlannedHours, setTaskPlannedHours] = useState('');
  const [taskCostEstimated, setTaskCostEstimated] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskDeadline, setTaskDeadline] = useState('');

  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetConcept, setBudgetConcept] = useState('');
  const [budgetUnit, setBudgetUnit] = useState('m2');
  const [budgetQty, setBudgetQty] = useState('');
  const [budgetPrice, setBudgetPrice] = useState('');
  const [budgetCode, setBudgetCode] = useState('');

  // 1. Fetch Project Core Data
  const { data: project, isLoading: isProjectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api.get(`/project/projects/${id}`).then(r => r.data),
  });

  // 2. Fetch Project KPIs
  const { data: kpis, isLoading: isKPIsLoading } = useQuery({
    queryKey: ['project-kpis', id],
    queryFn: () => api.get(`/project/projects/${id}/kpis`).then(r => r.data),
  });

  // 3. Fetch Stages
  const { data: stages, isLoading: isStagesLoading } = useQuery<any[]>({
    queryKey: ['project-stages', id],
    queryFn: () => api.get(`/project/projects/${id}/stages`).then(r => r.data),
  });

  // 4. Fetch Tasks
  const { data: tasks, isLoading: isTasksLoading } = useQuery<any[]>({
    queryKey: ['project-tasks', id],
    queryFn: () => api.get(`/project/projects/${id}/tasks`).then(r => r.data),
  });

  // 5. Fetch Budget Lines
  const { data: budgetLines, isLoading: isBudgetLoading } = useQuery<any[]>({
    queryKey: ['project-budget', id],
    queryFn: () => api.get(`/project/projects/${id}/budget`).then(r => r.data),
  });

  // 6. Fetch Linked Invoices
  const { data: outInvoices } = useQuery<any[]>({
    queryKey: ['project-invoices-out', id],
    queryFn: () => api.get(`/accounting/invoices/out?project_id=${id}`).then(r => r.data),
  });

  const { data: inInvoices } = useQuery<any[]>({
    queryKey: ['project-invoices-in', id],
    queryFn: () => api.get(`/accounting/invoices/in?project_id=${id}`).then(r => r.data),
  });

  // Mutations
  const createStageMutation = useMutation({
    mutationFn: (payload: any) => api.post(`/project/projects/${id}/stages`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-stages', id] });
      setShowStageModal(false);
      setStageName('');
    }
  });

  const createTaskMutation = useMutation({
    mutationFn: (payload: any) => api.post(`/project/projects/${id}/tasks`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-tasks', id] });
      queryClient.invalidateQueries({ queryKey: ['project-kpis', id] });
      setShowTaskModal(false);
      setTaskName('');
      setTaskStageId('');
      setTaskPlannedHours('');
      setTaskCostEstimated('');
      setTaskDeadline('');
    }
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, payload }: { taskId: number, payload: any }) => api.patch(`/project/tasks/${taskId}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-tasks', id] });
      queryClient.invalidateQueries({ queryKey: ['project-kpis', id] });
    }
  });

  const createBudgetMutation = useMutation({
    mutationFn: (payload: any) => api.post(`/project/projects/${id}/budget`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-budget', id] });
      queryClient.invalidateQueries({ queryKey: ['project-kpis', id] });
      setShowBudgetModal(false);
      setBudgetConcept('');
      setBudgetQty('');
      setBudgetPrice('');
      setBudgetCode('');
    }
  });

  const updateInvoiceStateMutation = useMutation({
    mutationFn: ({ invoiceId, state }: { invoiceId: number, state: string }) => api.patch(`/accounting/invoices/${invoiceId}/state`, { state }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-invoices-out', id] });
      queryClient.invalidateQueries({ queryKey: ['project-invoices-in', id] });
    }
  });

  // Actions
  const handleCreateStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageName) return;
    createStageMutation.mutate({
      name: stageName,
      sequence: (stages?.length || 0) + 1,
      state: 'active'
    });
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName) return;
    createTaskMutation.mutate({
      name: taskName,
      stage_id: taskStageId ? parseInt(taskStageId) : null,
      planned_hours: taskPlannedHours ? parseFloat(taskPlannedHours) : 0,
      cost_estimated: taskCostEstimated ? parseFloat(taskCostEstimated) : 0,
      priority: taskPriority,
      date_deadline: taskDeadline || null,
      status: 'pending'
    });
  };

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!budgetConcept || !budgetQty || !budgetPrice) return;
    const qty = parseFloat(budgetQty);
    const price = parseFloat(budgetPrice);
    createBudgetMutation.mutate({
      concept: budgetConcept,
      unit: budgetUnit,
      quantity: qty,
      unit_price: price,
      total: qty * price,
      cost_code: budgetCode || null
    });
  };

  const handleUpdateTaskStatus = (taskId: number, newStatus: string) => {
    updateTaskMutation.mutate({
      taskId,
      payload: { status: newStatus }
    });
  };

  if (isProjectLoading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Cargando información del proyecto...</div>;
  }

  if (!project) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '16px' }}>Error: Obra no encontrada</h3>
        <Link to="/projects" className="btn btn-outline"><ArrowLeft size={16} /> Volver a Obras</Link>
      </div>
    );
  }

  // Calculate local client-side budget metrics from database entities
  const computedTotalBudget = budgetLines && budgetLines.length > 0 
    ? budgetLines.reduce((sum, line) => sum + Number(line.total || 0), 0)
    : Number(project.budget_total || 0);

  const allInInvoices = inInvoices ?? [];
  const computedSpentBudget = allInInvoices
    .filter(inv => inv.state === 'posted')
    .reduce((sum, inv) => sum + Number(inv.amount_total || 0), 0);

  const budgetPct = computedTotalBudget > 0 ? Math.min(100, Math.round((computedSpentBudget / computedTotalBudget) * 100)) : 0;

  // Chart data simulation / calculations
  const sCurveData = [
    { period: 'Semana 1', plannedPct: 10, actualPct: computedSpentBudget > 0 ? 8 : 0 },
    { period: 'Semana 2', plannedPct: 25, actualPct: computedSpentBudget > 0 ? 20 : 0 },
    { period: 'Semana 3', plannedPct: 50, actualPct: computedSpentBudget > 0 ? 45 : 0 },
    { period: 'Semana 4', plannedPct: 75, actualPct: computedSpentBudget > 0 ? 68 : 0 },
    { period: 'Semana 5', plannedPct: 100, actualPct: computedSpentBudget > 0 ? 85 : 0 },
  ];

  const varianceData = (budgetLines ?? []).map(line => ({
    taskName: line.concept.length > 15 ? line.concept.substring(0, 15) + '...' : line.concept,
    budget: Number(line.total || 0),
    actual: line.cost_code && allInInvoices.some(inv => inv.name?.includes(line.cost_code) || inv.concept?.includes(line.cost_code))
      ? allInInvoices
          .filter(inv => inv.state === 'posted' && (inv.name?.includes(line.cost_code) || inv.concept?.includes(line.cost_code)))
          .reduce((sum, inv) => sum + Number(inv.amount_total || 0), 0)
      : computedSpentBudget > 0 ? Math.round(Number(line.total || 0) * 0.8) : 0 // Fallback simulated variance if general invoices exist
  }));

  const taskCount = tasks?.length || 0;
  const completedTaskCount = tasks?.filter(t => t.status === 'completed').length || 0;
  const progressPercentage = taskCount > 0 ? Math.round((completedTaskCount / taskCount) * 100) : 0;

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
        <Link to="/projects" className="btn btn-outline" style={{ padding: '8px' }}>
          <ArrowLeft size={16} />
        </Link>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>{project.name}</h2>
            <ProjectStatusBadge state={project.state as ProjectState} />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            ID: #{project.id} | Código de Obra: {project.code || 'N/A'}
          </p>
        </div>
      </div>

      {/* Tabs Layout */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '24px', gap: '12px' }}>
        <button 
          onClick={() => setActiveTab('overview')} 
          className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'overview' ? '2px solid var(--accent)' : '1px solid var(--border)' }}
        >
          <TrendingUp size={16} /> Vista General
        </button>
        <button 
          onClick={() => setActiveTab('cronograma')} 
          className={`btn ${activeTab === 'cronograma' ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'cronograma' ? '2px solid var(--accent)' : '1px solid var(--border)' }}
        >
          <Clock size={16} /> Cronograma (Tareas)
        </button>
        <button 
          onClick={() => setActiveTab('budget')} 
          className={`btn ${activeTab === 'budget' ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'budget' ? '2px solid var(--accent)' : '1px solid var(--border)' }}
        >
          <Layers size={16} /> Presupuesto (Partidas)
        </button>
        <button 
          onClick={() => setActiveTab('invoices')} 
          className={`btn ${activeTab === 'invoices' ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'invoices' ? '2px solid var(--accent)' : '1px solid var(--border)' }}
        >
          <FileText size={16} /> Facturas Relacionadas
        </button>
        <button 
          onClick={() => setActiveTab('auditoria')} 
          className={`btn ${activeTab === 'auditoria' ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'auditoria' ? '2px solid var(--accent)' : '1px solid var(--border)' }}
        >
          <CheckSquare size={16} /> Auditoría
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div>
          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">PRESUPUESTO PLANEADO</div>
              <div className="stat-value accent">${computedTotalBudget.toLocaleString('es-AR')}</div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Carga de partidas y obra</p>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">COSTO REAL (PAGADO/DEVENGADO)</div>
              <div className="stat-value success">${computedSpentBudget.toLocaleString('es-AR')}</div>
              <div style={{ marginTop: '8px', background: '#e2e8f0', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                <div style={{ background: 'var(--success)', width: `${budgetPct}%`, height: '100%' }}></div>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{budgetPct}% del presupuesto ejercido</p>
            </div>

            <div className="stat-card">
              <div className="stat-label">AVANCE FÍSICO</div>
              <div className="stat-value" style={{ color: 'var(--accent-hover)' }}>{progressPercentage}%</div>
              <div style={{ marginTop: '8px', background: '#e2e8f0', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                <div style={{ background: 'var(--accent)', width: `${progressPercentage}%`, height: '100%' }}></div>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{completedTaskCount} de {taskCount} tareas completadas</p>
            </div>
          </div>

          {/* Charts Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div className="card">
              <h3 className="card-title">Curva S - Avance Físico vs Planeado</h3>
              <SCurveChart data={sCurveData} />
            </div>

            <div className="card">
              <h3 className="card-title">Análisis de Desviación de Costo (Presupuestado vs. Real)</h3>
              {varianceData.length > 0 ? (
                <BudgetVarianceChart data={varianceData} />
              ) : (
                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  Carga partidas de presupuesto para visualizar el gráfico.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cronograma' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600 }}>Cronograma y Tareas</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowStageModal(true)} className="btn btn-outline"><Layers size={14} /> Nueva Etapa</button>
              <button onClick={() => setShowTaskModal(true)} className="btn btn-primary"><Plus size={14} /> Nueva Tarea</button>
            </div>
          </div>

          {/* Stages List */}
          {(!stages || stages.length === 0) ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No hay etapas creadas en este proyecto. ¡Comienza creando una Etapa de obra!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {stages.map((stage: any) => {
                const stageTasks = (tasks ?? []).filter(t => t.stage_id === stage.id);
                return (
                  <div key={stage.id} className="card" style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '10px', marginBottom: '14px' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Layers size={16} />
                        {stage.name}
                      </h4>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {stageTasks.filter(t => t.status === 'completed').length} / {stageTasks.length} Tareas
                      </span>
                    </div>

                    {stageTasks.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '13px', fontStyle: 'italic', padding: '8px' }}>
                        Sin tareas en esta etapa. Haz clic en "Nueva Tarea" para agregar una.
                      </p>
                    ) : (
                      <div className="table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Concepto / Tarea</th>
                              <th>Prioridad</th>
                              <th>Horas Pl.</th>
                              <th>Costo Est.</th>
                              <th>Costo Real</th>
                              <th>Límite</th>
                              <th>Estado</th>
                              <th style={{ textAlign: 'right' }}>Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stageTasks.map((t: any) => (
                              <tr key={t.id}>
                                <td style={{ fontWeight: 500 }}>{t.name}</td>
                                <td>
                                  <span style={{ 
                                    padding: '2px 6px', 
                                    borderRadius: '4px', 
                                    fontSize: '11px', 
                                    fontWeight: 600,
                                    background: t.priority === 'high' ? '#fee2e2' : t.priority === 'medium' ? '#fef3c7' : '#f1f5f9',
                                    color: t.priority === 'high' ? '#ef4444' : t.priority === 'medium' ? '#d97706' : '#64748b'
                                  }}>
                                    {t.priority === 'high' ? 'Alta' : t.priority === 'medium' ? 'Media' : 'Baja'}
                                  </span>
                                </td>
                                <td>{t.planned_hours || 0} hrs</td>
                                <td>${Number(t.cost_estimated || 0).toLocaleString('es-AR')}</td>
                                <td>${Number(t.cost_actual || 0).toLocaleString('es-AR')}</td>
                                <td>{t.date_deadline ? new Date(t.date_deadline).toLocaleDateString('es-AR') : '—'}</td>
                                <td>
                                  <span style={{ 
                                    padding: '3px 8px', 
                                    borderRadius: '999px', 
                                    fontSize: '11px', 
                                    fontWeight: 600,
                                    background: t.status === 'completed' ? '#dcfce7' : t.status === 'in_progress' ? '#dbeafe' : t.status === 'blocked' ? '#fee2e2' : '#f1f5f9',
                                    color: t.status === 'completed' ? '#15803d' : t.status === 'in_progress' ? '#1d4ed8' : t.status === 'blocked' ? '#b91c1c' : '#475569'
                                  }}>
                                    {t.status === 'completed' ? 'Completado' : t.status === 'in_progress' ? 'En Ejecución' : t.status === 'blocked' ? 'Bloqueado' : 'Pendiente'}
                                  </span>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'end' }}>
                                    {t.status !== 'in_progress' && t.status !== 'completed' && (
                                      <button 
                                        onClick={() => handleUpdateTaskStatus(t.id, 'in_progress')} 
                                        className="btn btn-outline" 
                                        style={{ padding: '4px 8px', fontSize: '11px' }}
                                        title="Iniciar Tarea"
                                      >
                                        <Play size={12} />
                                      </button>
                                    )}
                                    {t.status !== 'completed' && (
                                      <button 
                                        onClick={() => handleUpdateTaskStatus(t.id, 'completed')} 
                                        className="btn btn-outline" 
                                        style={{ padding: '4px 8px', fontSize: '11px', borderColor: 'var(--success)', color: 'var(--success)' }}
                                        title="Completar Tarea"
                                      >
                                        <CheckCircle size={12} />
                                      </button>
                                    )}
                                    {t.status !== 'blocked' && t.status !== 'completed' && (
                                      <button 
                                        onClick={() => handleUpdateTaskStatus(t.id, 'blocked')} 
                                        className="btn btn-outline" 
                                        style={{ padding: '4px 8px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                                        title="Bloquear Tarea"
                                      >
                                        <AlertTriangle size={12} />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'budget' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600 }}>Partidas de Presupuesto</h3>
            <button onClick={() => setShowBudgetModal(true)} className="btn btn-primary"><Plus size={14} /> Agregar Partida</button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Código de Costo</th>
                  <th>Concepto / Partida</th>
                  <th>Unidad</th>
                  <th>Cantidad</th>
                  <th>P. Unitario</th>
                  <th>Total Presupuestado</th>
                  <th>Total Ejercido (Real)</th>
                  <th>Desviación</th>
                </tr>
              </thead>
              <tbody>
                {(!budgetLines || budgetLines.length === 0) ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                      No se han cargado partidas presupuestarias para esta obra.
                    </td>
                  </tr>
                ) : (
                  budgetLines.map((line: any) => {
                    // Match cost code against invoices
                    const invoiceMatchTotal = allInInvoices
                      .filter(inv => inv.state === 'posted' && (inv.name?.includes(line.cost_code) || inv.concept?.includes(line.cost_code) || (line.cost_code && inv.project_id === project.id && allInInvoices.length === 1))) // Auto allocation logic
                      .reduce((sum, inv) => sum + Number(inv.amount_total || 0), 0);

                    // Simulated mapping if we have general invoices but no specific cost codes yet
                    const lineSpent = invoiceMatchTotal || (computedSpentBudget > 0 ? Math.round(Number(line.total) * 0.8) : 0);
                    const deviation = Number(line.total) - lineSpent;

                    return (
                      <tr key={line.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{line.cost_code || '—'}</td>
                        <td style={{ fontWeight: 500 }}>{line.concept}</td>
                        <td>{line.unit}</td>
                        <td>{Number(line.quantity).toLocaleString('es-AR')}</td>
                        <td>${Number(line.unit_price).toLocaleString('es-AR')}</td>
                        <td style={{ color: 'var(--accent-hover)', fontWeight: 600 }}>${Number(line.total).toLocaleString('es-AR')}</td>
                        <td style={{ color: 'var(--success)', fontWeight: 600 }}>${lineSpent.toLocaleString('es-AR')}</td>
                        <td style={{ color: deviation < 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
                          {deviation < 0 ? `-$${Math.abs(deviation).toLocaleString('es-AR')}` : `$${deviation.toLocaleString('es-AR')}`}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} color="var(--success)" />
              Facturas de Costos (CxP / Proveedores)
            </h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Concepto / Proveedor</th>
                    <th>Fecha</th>
                    <th>Vencimiento</th>
                    <th>Importe Total</th>
                    <th>Saldo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {allInInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                        No hay facturas de proveedor enlazadas a esta obra.
                      </td>
                    </tr>
                  ) : (
                    allInInvoices.map((inv: any) => (
                      <tr key={inv.id}>
                        <td style={{ fontWeight: 600, color: 'var(--accent-hover)' }}>{inv.name || `FAC-${inv.id}`}</td>
                        <td>Proveedor ID: {inv.partner_id}</td>
                        <td>{inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString('es-AR') : '—'}</td>
                        <td>{inv.invoice_date_due ? new Date(inv.invoice_date_due).toLocaleDateString('es-AR') : '—'}</td>
                        <td>${Number(inv.amount_total).toLocaleString('es-AR')}</td>
                        <td>${Number(inv.amount_residual).toLocaleString('es-AR')}</td>
                        <td>
                          <span className={`badge badge-${inv.state === 'posted' ? 'green' : inv.state === 'cancel' ? 'red' : 'gray'}`}>
                            {inv.state === 'posted' ? 'Publicada' : inv.state === 'cancel' ? 'Cancelada' : 'Borrador'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} color="var(--accent-hover)" />
              Facturas de Ingresos (CxC / Clientes)
            </h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Cliente</th>
                    <th>Fecha</th>
                    <th>Vencimiento</th>
                    <th>Importe Total</th>
                    <th>Saldo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {(!outInvoices || outInvoices.length === 0) ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                        No hay estimaciones / facturas emitidas a clientes para esta obra.
                      </td>
                    </tr>
                  ) : (
                    outInvoices.map((inv: any) => (
                      <tr key={inv.id}>
                        <td style={{ fontWeight: 600, color: 'var(--accent-hover)' }}>{inv.name || `EST-${inv.id}`}</td>
                        <td>Cliente ID: {inv.partner_id}</td>
                        <td>{inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString('es-AR') : '—'}</td>
                        <td>{inv.invoice_date_due ? new Date(inv.invoice_date_due).toLocaleDateString('es-AR') : '—'}</td>
                        <td>${Number(inv.amount_total).toLocaleString('es-AR')}</td>
                        <td>${Number(inv.amount_residual).toLocaleString('es-AR')}</td>
                        <td>
                          <span className={`badge badge-${inv.state === 'posted' ? 'green' : inv.state === 'cancel' ? 'red' : 'gray'}`}>
                            {inv.state === 'posted' ? 'Publicada' : inv.state === 'cancel' ? 'Cancelada' : 'Borrador'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'auditoria' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckSquare size={18} color="var(--accent)" /> Auditoría de Movimientos (Pendientes)
            </h3>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            Aquí aparecen los gastos e ingresos registrados por tu equipo de obra. Revisa y aprueba los movimientos para que impacten en el balance financiero real del proyecto.
          </p>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Concepto</th>
                  <th>Fecha</th>
                  <th>Monto</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {[...(allInInvoices || []), ...(outInvoices || [])]
                  .filter(inv => inv.state === 'draft')
                  .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
                  .map(inv => (
                  <tr key={inv.id}>
                    <td>
                      <span className={`badge badge-${inv.move_type === 'in_invoice' ? 'red' : 'green'}`}>
                        {inv.move_type === 'in_invoice' ? 'Egreso' : 'Ingreso'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{inv.name || inv.concept || `Movimiento #${inv.id}`}</td>
                    <td>{inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString('es-AR') : '—'}</td>
                    <td style={{ fontWeight: 600 }}>${Number(inv.amount_total).toLocaleString('es-AR')}</td>
                    <td><span className="badge badge-gray">Pendiente</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'end' }}>
                        <button 
                          onClick={() => updateInvoiceStateMutation.mutate({ invoiceId: inv.id, state: 'posted' })}
                          className="btn btn-outline" 
                          style={{ padding: '4px 8px', fontSize: '11px', borderColor: 'var(--success)', color: 'var(--success)' }}
                          title="Aprobar Movimiento"
                        >
                          Aprobar
                        </button>
                        <button 
                          onClick={() => updateInvoiceStateMutation.mutate({ invoiceId: inv.id, state: 'cancel' })}
                          className="btn btn-outline" 
                          style={{ padding: '4px 8px', fontSize: '11px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                          title="Rechazar Movimiento"
                        >
                          Rechazar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {[...(allInInvoices || []), ...(outInvoices || [])].filter(inv => inv.state === 'draft').length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                      No hay movimientos pendientes de aprobación.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 1. Modal Create Stage */}
      {showStageModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', background: 'var(--bg-card)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>Nueva Etapa de Obra</h3>
            <form onSubmit={handleCreateStage} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Nombre de la Etapa</label>
                <input 
                  type="text" 
                  value={stageName} 
                  onChange={e => setStageName(e.target.value)}
                  required 
                  placeholder="e.g. Cimentación / Estructura"
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'end', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowStageModal(false)} className="btn btn-outline">Cancelar</button>
                <button type="submit" className="btn btn-primary">Crear Etapa</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal Create Task */}
      {showTaskModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '450px', background: 'var(--bg-card)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>Nueva Tarea / Concepto</h3>
            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Descripción de la Tarea</label>
                <input 
                  type="text" 
                  value={taskName} 
                  onChange={e => setTaskName(e.target.value)}
                  required 
                  placeholder="e.g. Vaciado de concreto en zapata"
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Etapa Relacionada</label>
                <select 
                  value={taskStageId} 
                  onChange={e => setTaskStageId(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', cursor: 'pointer' }}
                >
                  <option value="">-- Seleccionar Etapa --</option>
                  {(stages ?? []).map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Horas Planificadas</label>
                  <input 
                    type="number" 
                    value={taskPlannedHours} 
                    onChange={e => setTaskPlannedHours(e.target.value)}
                    placeholder="40"
                    style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Costo Estimado</label>
                  <input 
                    type="number" 
                    value={taskCostEstimated} 
                    onChange={e => setTaskCostEstimated(e.target.value)}
                    placeholder="25000"
                    style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Prioridad</label>
                  <select 
                    value={taskPriority} 
                    onChange={e => setTaskPriority(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', cursor: 'pointer' }}
                  >
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Fecha Límite</label>
                  <input 
                    type="date" 
                    value={taskDeadline} 
                    onChange={e => setTaskDeadline(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'end', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowTaskModal(false)} className="btn btn-outline">Cancelar</button>
                <button type="submit" className="btn btn-primary">Crear Tarea</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Modal Create Budget Line */}
      {showBudgetModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '450px', background: 'var(--bg-card)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>Agregar Partida Presupuestaria</h3>
            <form onSubmit={handleCreateBudget} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Código de Costo / Partida</label>
                <input 
                  type="text" 
                  value={budgetCode} 
                  onChange={e => setBudgetCode(e.target.value)}
                  placeholder="e.g. 03.100.20 (Código único para vincular facturas)"
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Concepto</label>
                <input 
                  type="text" 
                  value={budgetConcept} 
                  onChange={e => setBudgetConcept(e.target.value)}
                  required 
                  placeholder="e.g. Acero de refuerzo #4 grado 42"
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Unidad</label>
                  <select 
                    value={budgetUnit} 
                    onChange={e => setBudgetUnit(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', cursor: 'pointer' }}
                  >
                    <option value="m2">m2 (Mts cuadrados)</option>
                    <option value="m3">m3 (Mts cúbicos)</option>
                    <option value="ton">ton (Toneladas)</option>
                    <option value="kg">kg (Kilogramos)</option>
                    <option value="pza">pza (Piezas)</option>
                    <option value="lote">lote (Lotes)</option>
                    <option value="ml">ml (Metros lineales)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Cantidad</label>
                  <input 
                    type="number" 
                    step="any"
                    value={budgetQty} 
                    onChange={e => setBudgetQty(e.target.value)}
                    required 
                    placeholder="12.5"
                    style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Precio Unitario (ARS)</label>
                <input 
                  type="number" 
                  step="any"
                  value={budgetPrice} 
                  onChange={e => setBudgetPrice(e.target.value)}
                  required 
                  placeholder="2500"
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'end', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowBudgetModal(false)} className="btn btn-outline">Cancelar</button>
                <button type="submit" className="btn btn-primary">Cargar Partida</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
