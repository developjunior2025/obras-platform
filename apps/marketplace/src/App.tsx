import { useState, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { 
  Search, 
  Star, 
  MapPin, 
  MessageSquare, 
  Send, 
  ArrowRight, 
  CheckCircle, 
  Briefcase, 
  ShieldCheck, 
  Hammer,
  Clock,
  ChevronRight,
  FileText,
  Map as MapIcon,
  List,
  User
} from 'lucide-react';

interface Service {
  name: string;
  price: string;
  img?: string;
  description?: string;
}

interface Review {
  user: string;
  rating: number;
  comment: string;
  date: string;
}

interface Contractor {
  id: number;
  name: string;
  rating: number;
  reviewCount: number;
  category: string;
  img: string;
  description: string;
  location: string;
  city: string; // CDMX, Monterrey, Guadalajara, Querétaro
  coordinates: { x: number; y: number; lat: number; lng: number }; // Simulated map coords + real Lat/Lng
  services: Service[];
  reviews: Review[];
}

interface QuoteRequest {
  id: string;
  contractorName: string;
  projectName: string;
  description: string;
  budget: string;
  startDate: string;
  status: 'pending' | 'accepted' | 'rejected';
  dateSubmitted: string;
}

interface ActiveWork {
  id: string;
  projectName: string;
  progress: number;
  contractorName: string;
  budget: string;
  hasIeric: boolean;
}

const DEFAULT_QUOTES: QuoteRequest[] = [
  {
    id: 'Q-8F2D9A',
    contractorName: 'Excavaciones & Cimentaciones del Norte',
    projectName: 'Fundaciones Edificio Coghlan',
    description: 'Excavación profunda y nivelación de terreno para cimientos de edificio de 5 pisos.',
    budget: '1500000',
    startDate: '2026-06-15',
    status: 'pending',
    dateSubmitted: '18/05/2026'
  },
  {
    id: 'Q-3B5E1C',
    contractorName: 'Estructuras Metálicas Alfa',
    projectName: 'Tinglado Galpón Lanús',
    description: 'Montaje de estructura metálica y techado de chapa para depósito logístico.',
    budget: '3200000',
    startDate: '2026-07-01',
    status: 'accepted',
    dateSubmitted: '10/05/2026'
  }
];

const DEFAULT_ACTIVE_WORKS: ActiveWork[] = [
  {
    id: 'W-001',
    projectName: 'Remodelación Oficinas Alvear',
    progress: 30,
    contractorName: 'Estructuras Metálicas Alfa',
    budget: '3200000',
    hasIeric: true
  },
  {
    id: 'W-002',
    projectName: 'Fundaciones Edificio Coghlan',
    progress: 0,
    contractorName: 'Excavaciones & Cimentaciones del Norte',
    budget: '1500000',
    hasIeric: false
  }
];

const DEFAULT_CONVERSATIONS = [
  {
    id: 1,
    contractorName: 'Estructuras Metálicas Alfa',
    lastMessage: 'Hola, recibimos tu solicitud para el galpón de Lanús. Ya aprobamos el presupuesto preliminar.',
    date: 'Hace 2 horas',
    unread: true,
    messages: [
      { sender: 'client', text: 'Hola, ¿cómo andan? Quería saber si tienen disponibilidad para empezar en julio.', date: '10/05/2026 14:00' },
      { sender: 'contractor', text: 'Hola. Sí, tenemos disponibilidad. Envianos los planos de las bases para poder cotizar con exactitud.', date: '10/05/2026 15:30' },
      { sender: 'client', text: 'Excelente, ahí te adjunto los planos por mail. El presupuesto estimado es de $3.2M.', date: '10/05/2026 16:00' },
      { sender: 'contractor', text: 'Perfecto, ya lo revisamos. Presupuesto preliminar aprobado. Agendamos inicio para el 1 de julio.', date: 'Hoy 11:20' }
    ]
  },
  {
    id: 2,
    contractorName: 'Excavaciones & Cimentaciones del Norte',
    lastMessage: 'Necesitamos coordinar una visita técnica al terreno de Coghlan la próxima semana.',
    date: 'Ayer',
    unread: false,
    messages: [
      { sender: 'client', text: 'Solicité una cotización para la excavación en Coghlan.', date: '18/05/2026 09:00' },
      { sender: 'contractor', text: 'Hola Juan. Recibimos la solicitud. ¿El terreno tiene construcciones previas a demoler?', date: '18/05/2026 10:15' },
      { sender: 'client', text: 'No, está completamente limpio y listo para excavar.', date: '18/05/2026 11:00' },
      { sender: 'contractor', text: 'Excelente. Necesitamos coordinar una visita técnica al terreno de Coghlan la próxima semana para medir dureza.', date: 'Ayer 16:45' }
    ]
  }
];




const MAP_STYLES = [
  { "elementType": "geometry", "stylers": [{ "color": "#f5f5f5" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#f5f5f5" }] },
  { "featureType": "administrative.land_parcel", "elementType": "labels.text.fill", "stylers": [{ "color": "#bdbdbd" }] },
  { "featureType": "poi", "elementType": "geometry", "stylers": [{ "color": "#eeeeee" }] },
  { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#ffffff" }] },
  { "featureType": "road.arterial", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#dadada" }] },
  { "featureType": "road.highway", "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#e0e7ff" }] },
  { "featureType": "water", "elementType": "labels.text.fill", "stylers": [{ "color": "#9e9e9e" }] }
];

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const MAP_CENTER = {
  lat: -38.4161,
  lng: -63.6167
};

function App() {
  const queryClient = useQueryClient();
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  // Load contractors from the real API
  const { data: contractors = [] } = useQuery<Contractor[]>({
    queryKey: ['marketplace-contractors'],
    queryFn: () =>
      fetch('http://localhost:3000/marketplace/contractors')
        .then(r => r.json()),
  });

  const [activeTab, setActiveTab] = useState<'contractors' | 'services' | 'dashboard'>(() => {
    const path = window.location.pathname;
    if (path.includes('services')) return 'services';
    if (path.includes('dashboard')) return 'dashboard';
    return 'contractors';
  });

  // Highlighted service in modal
  const [selectedServiceHighlight, setSelectedServiceHighlight] = useState<string>('');

  // Keep URL in sync
  const handleTabChange = (tab: 'contractors' | 'services' | 'dashboard') => {
    setActiveTab(tab);
    window.history.pushState(null, '', tab === 'contractors' ? '/' : `/${tab}`);
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.includes('services')) setActiveTab('services');
      else if (path.includes('dashboard')) setActiveTab('dashboard');
      else setActiveTab('contractors');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Chat Conversations
  const [conversations, setConversations] = useState<any[]>([]);

  const [activeChatId, setActiveChatId] = useState<number>(1);
  const [chatInput, setChatInput] = useState('');
  const [dashboardTab, setDashboardTab] = useState<'quotes' | 'messages'>('quotes');
  
  // Airbnb Search Filters
  const [searchLocation, setSearchLocation] = useState<string>('Todos');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showMap, setShowMap] = useState<boolean>(true);
  const [hoveredContractorId, setHoveredContractorId] = useState<number | null>(null);

  // Dropdown UI states
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Navigation & Auth
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState<{ name?: string; login: string; vat?: string } | null>(() => {
    const saved = localStorage.getItem('consumer_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error al iniciar sesión');
      }
      localStorage.setItem('consumer_user', JSON.stringify(data.user));
      localStorage.setItem('consumer_token', data.access_token);
      setUser(data.user);
      setSuccess('¡Sesión iniciada con éxito!');
      setTimeout(() => {
        setShowLogin(false);
        setSuccess('');
        setEmail('');
        setPassword('');
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  // Details Modal
  const [activeContractor, setActiveContractor] = useState<Contractor | null>(null);
  
  // Quote form state
  const [quoteSent, setQuoteSent] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    projectName: '',
    description: '',
    budget: '',
    startDate: '',
    prefilledService: ''
  });

  // Active Works List
  const [activeWorks, setActiveWorks] = useState<ActiveWork[]>([]);

  // Submitted Quotes List
  const [submittedQuotes, setSubmittedQuotes] = useState<QuoteRequest[]>([]);

  // Load user data dynamically on mount to refresh session
  useEffect(() => {
    const token = localStorage.getItem('consumer_token');
    if (token) {
      fetch('http://localhost:3000/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(userData => {
        const updatedUser = {
          id: userData.id,
          login: userData.login,
          name: userData.name,
          vat: userData.vat,
          actor_type: userData.actor_type
        };
        localStorage.setItem('consumer_user', JSON.stringify(updatedUser));
        setUser(updatedUser);
      })
      .catch(() => {
        // Stale or invalid token
      });
    }
  }, []);

  // Initialize user-scoped lists on login / change
  useEffect(() => {
    if (!user) {
      setSubmittedQuotes([]);
      setActiveWorks([]);
      setConversations([]);
      return;
    }

    const quotesKey = `consumer_quotes_${user.login}`;
    const savedQuotes = localStorage.getItem(quotesKey);
    if (savedQuotes) {
      setSubmittedQuotes(JSON.parse(savedQuotes));
    } else {
      if (user.login === 'consumer@obras.com') {
        setSubmittedQuotes(DEFAULT_QUOTES);
        localStorage.setItem(quotesKey, JSON.stringify(DEFAULT_QUOTES));
      } else {
        setSubmittedQuotes([]);
      }
    }

    const worksKey = `consumer_works_${user.login}`;
    const savedWorks = localStorage.getItem(worksKey);
    if (savedWorks) {
      setActiveWorks(JSON.parse(savedWorks));
    } else {
      if (user.login === 'consumer@obras.com') {
        setActiveWorks(DEFAULT_ACTIVE_WORKS);
        localStorage.setItem(worksKey, JSON.stringify(DEFAULT_ACTIVE_WORKS));
      } else {
        setActiveWorks([]);
      }
    }

    const convKey = `consumer_conversations_${user.login}`;
    const savedConv = localStorage.getItem(convKey);
    if (savedConv) {
      setConversations(JSON.parse(savedConv));
    } else {
      if (user.login === 'consumer@obras.com') {
        setConversations(DEFAULT_CONVERSATIONS);
        localStorage.setItem(convKey, JSON.stringify(DEFAULT_CONVERSATIONS));
      } else {
        setConversations([]);
      }
    }
  }, [user]);

  // Save changes to user-scoped storage
  useEffect(() => {
    if (user) {
      localStorage.setItem(`consumer_quotes_${user.login}`, JSON.stringify(submittedQuotes));
    }
  }, [submittedQuotes, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`consumer_works_${user.login}`, JSON.stringify(activeWorks));
    }
  }, [activeWorks, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`consumer_conversations_${user.login}`, JSON.stringify(conversations));
    }
  }, [conversations, user]);

  const [showQuotesList, setShowQuotesList] = useState(false);

  // Review Form state
  const [reviewForm, setReviewForm] = useState({
    user: '',
    rating: 5,
    comment: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, login: email, password, actor_type: 'consumer' }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error al registrarse');
      }

      setSuccess('¡Registro completado con éxito! Ahora puedes iniciar sesión.');
      setName('');
      setEmail('');
      setPassword('');
      setTimeout(() => {
        setShowRegister(false);
        setSuccess('');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSendQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeContractor) return;

    const newQuote: QuoteRequest = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      contractorName: activeContractor.name,
      projectName: quoteForm.projectName,
      description: quoteForm.prefilledService 
        ? `[Servicio solicitado: ${quoteForm.prefilledService}] ${quoteForm.description}`
        : quoteForm.description,
      budget: quoteForm.budget,
      startDate: quoteForm.startDate,
      status: 'pending',
      dateSubmitted: new Date().toLocaleDateString('es-AR'),
    };

    setSubmittedQuotes(prev => [newQuote, ...prev]);

    // Automatically create or append to chat conversation with this contractor
    const existingConv = conversations.find(c => c.contractorName.toLowerCase() === activeContractor.name.toLowerCase());
    const timestamp = new Date().toLocaleDateString('es-AR') + ' ' + new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    
    if (existingConv) {
      setConversations(prev => prev.map(c => {
        if (c.id === existingConv.id) {
          return {
            ...c,
            lastMessage: `He enviado una solicitud de cotización para: ${quoteForm.projectName}.`,
            date: 'Hace un momento',
            unread: false,
            messages: [
              ...c.messages,
              { sender: 'client', text: `He enviado una solicitud de cotización para: ${quoteForm.projectName}.\nDetalle: ${quoteForm.description}\nPresupuesto: $${Number(quoteForm.budget).toLocaleString('es-AR')} ARS`, date: timestamp }
            ]
          };
        }
        return c;
      }));
    } else {
      const newConv = {
        id: Date.now(),
        contractorName: activeContractor.name,
        lastMessage: `He enviado una solicitud de cotización para: ${quoteForm.projectName}.`,
        date: 'Hace un momento',
        unread: false,
        messages: [
          { sender: 'client', text: `Hola. He enviado una solicitud de cotización para: ${quoteForm.projectName}.\nDetalle: ${quoteForm.description}\nPresupuesto: $${Number(quoteForm.budget).toLocaleString('es-AR')} ARS`, date: timestamp }
        ]
      };
      setConversations(prev => [newConv, ...prev]);
    }

    setQuoteSent(true);
    setTimeout(() => {
      setQuoteSent(false);
      setQuoteForm({ projectName: '', description: '', budget: '', startDate: '', prefilledService: '' });
    }, 4000);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeContractor || !reviewForm.user || !reviewForm.comment) return;

    const newReview: Review = {
      user: reviewForm.user,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
      date: new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })
    };

    // Optimistic local update while we wait for a future reviews API
    const updatedReviews = [newReview, ...(activeContractor.reviews || [])];
    const totalRating = updatedReviews.reduce((sum, r) => sum + r.rating, 0);
    const newAvg = parseFloat((totalRating / updatedReviews.length).toFixed(1));

    setActiveContractor({
      ...activeContractor,
      reviews: updatedReviews,
      rating: newAvg,
      reviewCount: updatedReviews.length
    });
    setReviewForm({ user: '', rating: 5, comment: '' });
    // Invalidate so next load fetches fresh data
    queryClient.invalidateQueries({ queryKey: ['marketplace-contractors'] });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    setConversations(prev => prev.map(c => {
      if (c.id === activeChatId) {
        const newMsg = {
          sender: 'client',
          text: chatInput,
          date: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
        };
        return {
          ...c,
          lastMessage: chatInput,
          date: 'Ahora',
          unread: false,
          messages: [...c.messages, newMsg]
        };
      }
      return c;
    }));
    setChatInput('');
  };

  // Filter contractors (API data may not have services array; guard with ?? [])
  const filteredContractors = useMemo(() => {
    return contractors.filter(c => {
      const matchesCategory = selectedCategory === 'Todos' || c.category === selectedCategory;
      const matchesLocation = searchLocation === 'Todos' || c.city === searchLocation;
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.services ?? []).some(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesLocation && matchesSearch;
    });
  }, [contractors, selectedCategory, searchLocation, searchQuery]);

  // Extract all services mapped to their contractors
  const allServices = useMemo(() => {
    const list: { contractor: Contractor; service: Service }[] = [];
    contractors.forEach(c => {
      (c.services ?? []).forEach(s => {
        const matchesCategory = selectedCategory === 'Todos' || c.category === selectedCategory;
        const matchesLocation = searchLocation === 'Todos' || c.city === searchLocation;
        const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              c.name.toLowerCase().includes(searchQuery.toLowerCase());
        if (matchesCategory && matchesLocation && matchesSearch) {
          list.push({ contractor: c, service: s });
        }
      });
    });
    return list;
  }, [contractors, selectedCategory, searchLocation, searchQuery]);

  const cities = ['Todos', 'CABA', 'Córdoba', 'Rosario', 'Mendoza', 'Tucumán', 'La Plata', 'Mar del Plata', 'Salta', 'Santa Fe', 'San Juan'];
  const categories = ['Todos', 'Excavación', 'Estructuras', 'Instalaciones', 'Acabados'];

  const openContractorWithService = (contractor: Contractor, serviceName?: string) => {
    setActiveContractor(contractor);
    if (serviceName) {
      setSelectedServiceHighlight(serviceName);
      setQuoteForm(prev => ({
        ...prev,
        prefilledService: serviceName,
        description: `Me interesa contratar el servicio de: ${serviceName}. `
      }));
    } else {
      setSelectedServiceHighlight('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500/10 overflow-x-hidden">
      
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center shadow-md">
                <Hammer className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-xl text-slate-900 tracking-tight">
                Obras <span className="text-indigo-600">Market</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <button 
                onClick={() => { handleTabChange('contractors'); }} 
                className={`transition-all px-3 py-2 text-sm font-semibold flex items-center gap-1.5 ${activeTab === 'contractors' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
              >
                🏢 Contratistas
              </button>
              <button 
                onClick={() => { handleTabChange('services'); }} 
                className={`transition-all px-3 py-2 text-sm font-semibold flex items-center gap-1.5 ${activeTab === 'services' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
              >
                🛠️ Productos y Servicios
              </button>
              <button 
                onClick={() => { handleTabChange('dashboard'); }}
                className={`transition-all px-3 py-2 text-sm font-semibold flex items-center gap-1.5 relative ${activeTab === 'dashboard' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
              >
                📊 Mi Panel
                {submittedQuotes.length > 0 && (
                  <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-indigo-600 text-[10px] text-white font-bold flex items-center justify-center rounded-full">
                    {submittedQuotes.length}
                  </span>
                )}
              </button>
            </div>

            <div className="flex gap-4 items-center">
              <a href="http://localhost:5175" className="text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors border border-slate-200 rounded-full px-4 py-1.5 bg-slate-100/50 hover:bg-slate-100">
                Portal Contratistas
              </a>
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-700">Hola, {user.name || user.login}</span>
                  <button 
                    onClick={() => {
                      localStorage.removeItem('consumer_user');
                      localStorage.removeItem('consumer_token');
                      setUser(null);
                    }} 
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 border border-slate-200 rounded-full px-3 py-1.5 hover:bg-slate-100 transition-all"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      setEmail('');
                      setPassword('');
                      setShowLogin(true);
                      setShowRegister(false);
                    }} 
                    className="text-slate-600 hover:text-indigo-600 px-3 py-2 text-xs font-bold transition-all"
                  >
                    Iniciar Sesión
                  </button>
                  <button 
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      setName('');
                      setEmail('');
                      setPassword('');
                      setShowRegister(true);
                      setShowLogin(false);
                    }} 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-full text-xs font-bold transition-all hover:scale-105"
                  >
                    Registrarse
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Airbnb style Floating Search Header */}
      {activeTab !== 'dashboard' && (
        <div className="bg-white py-10 border-b border-slate-200 px-4">
          <div className="max-w-4xl mx-auto">
            
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Directorio Profesional de Construcción</h1>
              <p className="text-slate-500 text-sm mt-1">Busca por ciudad, especialidad y cotiza directamente con el proveedor ideal.</p>
            </div>

            {/* Airbnb Search Pill */}
            <div className="bg-white border border-slate-200 rounded-2xl md:rounded-full p-2 grid grid-cols-1 md:grid-cols-4 gap-2 shadow-lg relative">
              
              {/* Where / Ubicación */}
              <div className="relative px-5 py-2 border-b md:border-b-0 md:border-r border-slate-100 cursor-pointer hover:bg-slate-50 rounded-xl md:rounded-l-full transition-all"
                   onClick={() => { setShowLocationDropdown(!showLocationDropdown); setShowCategoryDropdown(false); }}>
                <span className="block text-[10px] text-indigo-600 font-extrabold uppercase tracking-wider">¿Dónde buscas?</span>
                <span className="text-sm text-slate-800 font-semibold block mt-0.5">
                  {searchLocation === 'Todos' ? 'Cualquier ciudad' : `${searchLocation}, Argentina`}
                </span>
                
                {showLocationDropdown && (
                  <div className="absolute left-0 right-0 mt-3 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 animate-fade-in max-h-60 overflow-y-auto">
                    {cities.map(city => (
                      <button 
                        key={city}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSearchLocation(city);
                          setShowLocationDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-xs rounded-lg transition-colors flex items-center justify-between text-slate-700 hover:text-slate-950 font-medium"
                      >
                        <span>{city === 'Todos' ? 'Todas las ciudades' : city}</span>
                        {searchLocation === city && <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Category / Categoría */}
              <div className="relative px-5 py-2 border-b md:border-b-0 md:border-r border-slate-100 cursor-pointer hover:bg-slate-50 rounded-xl transition-all"
                   onClick={() => { setShowCategoryDropdown(!showCategoryDropdown); setShowLocationDropdown(false); }}>
                <span className="block text-[10px] text-indigo-600 font-extrabold uppercase tracking-wider">Especialidad</span>
                <span className="text-sm text-slate-800 font-semibold block mt-0.5">{selectedCategory === 'Todos' ? 'Todas' : selectedCategory}</span>
                
                {showCategoryDropdown && (
                  <div className="absolute left-0 right-0 mt-3 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 animate-fade-in max-h-60 overflow-y-auto">
                    {categories.map(cat => (
                      <button 
                        key={cat}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCategory(cat);
                          setShowCategoryDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-xs rounded-lg transition-colors flex items-center justify-between text-slate-700 hover:text-slate-950 font-medium"
                      >
                        <span>{cat}</span>
                        {selectedCategory === cat && <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Keyword / Qué buscas */}
              <div className="px-5 py-2 flex flex-col justify-center">
                <span className="block text-[10px] text-indigo-600 font-extrabold uppercase tracking-wider">¿Qué necesitas?</span>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="e.g. Excavadora, yeso..." 
                  className="bg-transparent border-0 outline-none text-sm text-slate-800 placeholder-slate-400 w-full mt-0.5 font-medium"
                />
              </div>

              {/* Search Trigger Button */}
              <div className="flex items-center justify-end pr-2 pl-2">
                <button className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl md:rounded-full px-6 py-3 flex items-center justify-center gap-2 font-bold shadow-md transition-all hover:scale-105">
                  <Search className="w-4 h-4" /> Buscar
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Main Container: Map/List View Options */}
      {/* Main Container: Map/List View Options */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' ? (
          /* CLIENT DASHBOARD */
          <div className="space-y-8 animate-fade-in">
            {!user ? (
              /* If customer is not logged in */
              <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-12 text-center max-w-2xl mx-auto shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-650"></div>
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo-600 shadow-inner">
                  <User className="w-8 h-8" />
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">Accedé a tu Panel de Control</h2>
                <p className="text-slate-500 text-sm mt-3 max-w-md mx-auto leading-relaxed">
                  Registrate o iniciá sesión para gestionar tus solicitudes de cotización, chatear directamente con contratistas y dar seguimiento a tus obras activas.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
                  <button 
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      setEmail('');
                      setPassword('');
                      setShowLogin(true);
                      setShowRegister(false);
                    }}
                    className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-md hover:scale-[1.02]"
                  >
                    Iniciar Sesión
                  </button>
                  <button 
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      setName('');
                      setEmail('');
                      setPassword('');
                      setShowRegister(true);
                      setShowLogin(false);
                    }}
                    className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-8 py-3 rounded-xl transition-all border border-slate-200"
                  >
                    Crear Cuenta
                  </button>
                </div>
              </div>
            ) : (
              /* If customer is logged in */
              <div className="space-y-8">
                {/* Profile Header Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600"></div>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-indigo-50 border border-indigo-150 flex items-center justify-center text-indigo-650 font-bold text-xl shadow-inner">
                      {(user.name || user.login).slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">Hola, {user.name || user.login} 👋</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Cliente General de Obras Market {user.vat ? `• CUIT: ${user.vat}` : ''}</p>
                    </div>
                  </div>
                  
                  {/* Quick stats badges */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full md:w-auto">
                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2 text-center shadow-sm">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cotizaciones</span>
                      <span className="text-lg font-extrabold text-indigo-650 mt-0.5 block">{submittedQuotes.length}</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2 text-center shadow-sm">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Obras Activas</span>
                      <span className="text-lg font-extrabold text-cyan-600 mt-0.5 block">{activeWorks.length}</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2 text-center shadow-sm col-span-2 sm:col-span-1">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Mensajes</span>
                      <span className="text-lg font-extrabold text-emerald-600 mt-0.5 block">
                        {(() => {
                          const unreadCount = conversations.filter(c => c.unread).length;
                          return unreadCount > 0 ? `${unreadCount} Nuevo${unreadCount > 1 ? 's' : ''}` : 'Sin nuevos';
                        })()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dashboard layout grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column (8 columns) - Tabs Content */}
                  <div className="lg:col-span-8 space-y-6 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    
                    {/* Tab Navigation header */}
                    <div className="border-b border-slate-200 bg-slate-50/50 px-6 flex gap-4">
                      <button 
                        onClick={() => setDashboardTab('quotes')}
                        className={`py-4 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                          dashboardTab === 'quotes' ? 'border-indigo-600 text-indigo-655' : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <FileText className="w-4 h-4" /> Mis Cotizaciones
                      </button>
                      <button 
                        onClick={() => setDashboardTab('messages')}
                        className={`py-4 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 relative ${
                          dashboardTab === 'messages' ? 'border-indigo-600 text-indigo-655' : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4" /> Mensajes con Contratistas
                        {conversations.some(c => c.unread) && (
                          <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
                        )}
                      </button>
                    </div>

                    {/* Tab content */}
                    <div className="p-6">
                      {dashboardTab === 'quotes' ? (
                        /* QUOTES LIST */
                        <div className="space-y-4">
                          {submittedQuotes.length > 0 ? (
                            submittedQuotes.map((q) => (
                              <div key={q.id} className="border border-slate-200/80 rounded-xl p-5 hover:shadow-md transition-all space-y-4">
                                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded border border-slate-200">
                                        ID: {q.id}
                                      </span>
                                      <span className="text-xs text-slate-400">Enviada: {q.dateSubmitted}</span>
                                    </div>
                                    <h3 className="text-base font-extrabold text-slate-900 mt-1.5">{q.projectName || 'Proyecto sin Nombre'}</h3>
                                    <p className="text-xs font-semibold text-slate-600 mt-0.5">Destinatario: <span className="text-indigo-650">{q.contractorName}</span></p>
                                  </div>

                                  <div>
                                    {q.status === 'accepted' ? (
                                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold inline-block shadow-sm">
                                        Aprobada
                                      </span>
                                    ) : q.status === 'rejected' ? (
                                      <span className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 rounded-full text-xs font-bold inline-block shadow-sm">
                                        Rechazada
                                      </span>
                                    ) : (
                                      <span className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold inline-block shadow-sm">
                                        Pendiente de Revisión
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600 border border-slate-200/40 leading-relaxed font-light">
                                  {q.description}
                                </div>

                                <div className="flex flex-wrap justify-between items-center pt-2 border-t border-slate-100 gap-4 text-xs">
                                  <div className="flex gap-4">
                                    <span>Presupuesto: <strong className="text-slate-850">${Number(q.budget).toLocaleString('es-AR')} ARS</strong></span>
                                    <span>Inicio: <strong className="text-slate-855">{new Date(q.startDate).toLocaleDateString('es-AR')}</strong></span>
                                  </div>

                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => {
                                        setDashboardTab('messages');
                                        const conv = conversations.find(c => c.contractorName.toLowerCase().includes(q.contractorName.toLowerCase()) || q.contractorName.toLowerCase().includes(c.contractorName.toLowerCase()));
                                        if (conv) setActiveChatId(conv.id);
                                      }}
                                      className="text-xs font-bold text-indigo-655 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 hover:text-indigo-700 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                                    >
                                      <MessageSquare className="w-3.5 h-3.5" /> Chatear
                                    </button>
                                    <button 
                                      onClick={() => alert(`Presupuesto preliminar en PDF generado con éxito para ${q.projectName}.`)}
                                      className="text-xs font-bold text-slate-600 hover:text-slate-850 border border-slate-200 hover:bg-slate-55 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                                    >
                                      Descargar PDF
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
                              <FileText className="w-10 h-10 text-slate-350 mx-auto mb-3" />
                              <h4 className="text-sm font-bold text-slate-800">No solicitaste cotizaciones aún</h4>
                              <p className="text-xs text-slate-500 mt-1">Explorá el directorio de contratistas y enviá tu primera propuesta.</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* CHAT MESSAGES STREAM */
                        conversations.length === 0 ? (
                          <div className="text-center py-16 bg-slate-50 border border-slate-200/50 rounded-xl m-6">
                            <MessageSquare className="w-10 h-10 text-slate-350 mx-auto mb-3" />
                            <h4 className="text-sm font-bold text-slate-800">No tenés conversaciones activas</h4>
                            <p className="text-xs text-slate-500 mt-1">Cuando solicites una cotización o contactes a un contratista, aparecerá aquí.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[480px] p-6">
                            
                            {/* Left Panel: Contractor Lists */}
                            <div className="md:col-span-4 border-r border-slate-200 pr-4 space-y-2 overflow-y-auto max-h-full font-sans">
                              {conversations.map((c) => (
                                <div 
                                  key={c.id} 
                                  onClick={() => {
                                    setActiveChatId(c.id);
                                    setConversations(prev => prev.map(conv => conv.id === c.id ? { ...conv, unread: false } : conv));
                                  }}
                                  className={`p-3 rounded-xl cursor-pointer transition-all border text-left flex flex-col gap-1 ${
                                    activeChatId === c.id 
                                      ? 'border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-500/10' 
                                      : 'bg-white border-transparent hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-800 truncate max-w-[120px]">{c.contractorName}</span>
                                    <span className="text-[9px] text-slate-400 shrink-0">{c.date}</span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 line-clamp-1 leading-tight">{c.lastMessage}</p>
                                  {c.unread && (
                                    <span className="self-end w-1.5 h-1.5 bg-indigo-650 rounded-full"></span>
                                  )}
                                </div>
                              ))}
                            </div>

                            {/* Right Panel: Active Chat Stream */}
                            <div className="md:col-span-8 flex flex-col justify-between h-full bg-slate-50 border border-slate-200/50 rounded-xl overflow-hidden shadow-inner relative">
                              {(() => {
                                const activeChat = conversations.find(c => c.id === activeChatId) || conversations[0];
                                if (!activeChat) return null;
                                return (
                                  <>
                                    {/* Chat Header */}
                                    <div className="bg-white border-b border-slate-200/80 px-4 py-3 flex justify-between items-center shadow-sm">
                                      <div>
                                        <h4 className="text-xs font-extrabold text-slate-900">{activeChat.contractorName}</h4>
                                        <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> En Línea
                                        </span>
                                      </div>
                                      <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full font-bold">
                                        Chat Seguro
                                      </span>
                                    </div>

                                    {/* Message Area */}
                                    <div className="flex-grow p-4 overflow-y-auto space-y-3.5 max-h-[340px]">
                                      {activeChat.messages.map((m: { sender: string; text: string; date: string }, idx: number) => (
                                        <div 
                                          key={idx} 
                                          className={`flex flex-col max-w-[75%] ${m.sender === 'client' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                                        >
                                          <div className={`p-3 rounded-2xl text-xs shadow-sm leading-relaxed ${
                                            m.sender === 'client' 
                                              ? 'bg-indigo-600 text-white rounded-br-none' 
                                              : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                                          }`}>
                                            {m.text}
                                          </div>
                                          <span className="text-[9px] text-slate-400 mt-1 px-1">{m.date}</span>
                                        </div>
                                      ))}
                                    </div>

                                    {/* Input Bar */}
                                    <form onSubmit={handleSendMessage} className="bg-white border-t border-slate-200 p-2.5 flex gap-2">
                                      <input 
                                        type="text" 
                                        value={chatInput}
                                        onChange={e => setChatInput(e.target.value)}
                                        placeholder="Escribí un mensaje..."
                                        className="flex-grow bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:bg-white focus:border-indigo-650 transition-all font-light"
                                      />
                                      <button 
                                        type="submit"
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3.5 py-2 flex items-center justify-center transition-colors shadow"
                                      >
                                        <Send className="w-4 h-4" />
                                      </button>
                                    </form>
                                  </>
                                );
                              })()}
                            </div>

                          </div>
                        )
                      )}
                    </div>

                  </div>

                  {/* Right Column (4 columns) - Contracts & Quicklinks */}
                  <div className="lg:col-span-4 space-y-6">
                    
                    {/* Contracts Card */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                      <h3 className="text-sm font-extrabold text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-1.5">
                        <Briefcase className="w-4.5 h-4.5 text-indigo-600" /> Mis Obras Activas
                      </h3>
                      <div className="space-y-4">
                        {activeWorks.length > 0 ? (
                          activeWorks.map((work) => (
                            <div key={work.id} className="border border-slate-200/80 rounded-xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-all">
                              <div className="flex justify-between items-start gap-2">
                                <h4 className="text-xs font-bold text-slate-800 leading-tight">{work.projectName}</h4>
                                <span className={`border text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                  work.progress > 0 
                                    ? 'bg-indigo-50 text-indigo-650 border-indigo-100' 
                                    : 'bg-amber-50 text-amber-650 border-amber-100'
                                }`}>
                                  {work.progress > 0 ? `${work.progress}% Progreso` : 'Pendiente Inicio'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 mt-1">Proveedor: {work.contractorName}</p>
                              <div className="w-full bg-slate-200 rounded-full h-1.5 mt-3 shadow-inner">
                                <div 
                                  className={`h-1.5 rounded-full transition-all duration-500 ${work.progress > 0 ? 'bg-indigo-600' : 'bg-amber-500'}`} 
                                  style={{ width: `${work.progress}%` }}
                                ></div>
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2.5 pt-2 border-t border-slate-100">
                                <span>Monto: <strong>${Number(work.budget).toLocaleString('es-AR')} ARS</strong></span>
                                <span 
                                  className="text-indigo-650 font-bold hover:underline cursor-pointer"
                                  onClick={() => alert(`Obra: ${work.projectName}\nContratista: ${work.contractorName}\nMonto: $${Number(work.budget).toLocaleString('es-AR')} ARS\nIERIC: ${work.hasIeric ? 'Inscripto' : 'No inscripto / No requerido'}`)}
                                >
                                  {work.hasIeric ? 'Ver IERIC' : 'Ver Obra'}
                                </span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl">
                            <Briefcase className="w-8 h-8 text-slate-350 mx-auto mb-2" />
                            <h4 className="text-[11px] font-bold text-slate-800">No tenés obras activas</h4>
                            <p className="text-[10px] text-slate-500 mt-0.5">Las obras contratadas aparecerán listadas aquí.</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quicklinks Documentation */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                      <h3 className="text-sm font-extrabold text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-4.5 h-4.5 text-indigo-600" /> Documentación de Obra
                      </h3>
                      <div className="space-y-2 text-xs">
                        <a 
                          href="https://www.afip.gob.ar" 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex justify-between items-center p-3 rounded-lg border border-slate-150 hover:bg-slate-50 transition-colors font-medium text-slate-700 hover:text-slate-950"
                        >
                          <span>Constancia de CUIT (AFIP)</span>
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </a>
                        <button 
                          onClick={() => alert('Seguro AP digitalizado provisto por Federación Patronal Seguros S.A.')}
                          className="w-full flex justify-between items-center p-3 rounded-lg border border-slate-150 hover:bg-slate-50 transition-colors font-medium text-slate-700 hover:text-slate-950 text-left"
                        >
                          <span>Seguro Accidentes Personales (AP)</span>
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </button>
                        <button 
                          onClick={() => alert('Certificado de cobertura de ART con cláusula de no repetición activo.')}
                          className="w-full flex justify-between items-center p-3 rounded-lg border border-slate-150 hover:bg-slate-55 transition-colors font-medium text-slate-700 hover:text-slate-950 text-left"
                        >
                          <span>Cláusula de No Repetición ART</span>
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </button>
                        <a 
                          href="https://www.ieric.org.ar" 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex justify-between items-center p-3 rounded-lg border border-slate-150 hover:bg-slate-50 transition-colors font-medium text-slate-700 hover:text-slate-950"
                        >
                          <span>Fondo de Cese Laboral IERIC</span>
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </a>
                      </div>
                    </div>

                  </div>

                </div>
              </div>
            )}
          </div>
        ) : (
          /* CONTRACTORS OR SERVICES VIEW */
          <>
            {/* Sub Header & Switch View Tab buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <div className="flex items-center gap-2 text-slate-500 text-xs">
                  <span className="font-bold uppercase tracking-wider text-indigo-600">{activeTab === 'contractors' ? 'Contratistas' : 'Catálogo de Servicios'}</span>
                  <span>•</span>
                  <span>Filtro de Ubicación: {searchLocation}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">
                  {activeTab === 'contractors' ? 'Empresas Registradas' : 'Servicios y Productos Amarrados'}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                {/* View Selector Tabs (For Mobile or screen alignment) */}
                <div className="bg-white p-1 rounded-xl border border-slate-200 flex gap-1 shadow-sm">
                  <button 
                    onClick={() => handleTabChange('contractors')} 
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'contractors' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    🏢 Contratistas
                  </button>
                  <button 
                    onClick={() => handleTabChange('services')} 
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'services' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    🛠️ Servicios
                  </button>
                </div>

                {/* Airbnb Map Toggle (Only for Contractors view) */}
                {activeTab === 'contractors' && (
                  <button 
                    onClick={() => setShowMap(!showMap)}
                    className="bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    {showMap ? (
                      <>
                        <List className="w-3.5 h-3.5 text-indigo-600" /> Ocultar Mapa
                      </>
                    ) : (
                      <>
                        <MapIcon className="w-3.5 h-3.5 text-indigo-600" /> Ver Mapa Split
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Content Layout */}
            {activeTab === 'contractors' ? (
              
              /* VIEW 1: CONTRACTORS WITH OPTIONAL AIRBNB MAP SPLIT */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* List side */}
                <div className={`${showMap ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-6 transition-all duration-300`}>
                  
                  <div className={`grid grid-cols-1 ${showMap ? 'sm:grid-cols-2' : 'sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'} gap-6`}>
                    {filteredContractors.map((c) => (
                      <div 
                        key={c.id} 
                        onClick={() => openContractorWithService(c)}
                        onMouseEnter={() => setHoveredContractorId(c.id)}
                        onMouseLeave={() => setHoveredContractorId(null)}
                        className={`group bg-white border rounded-2xl overflow-hidden hover:shadow-lg cursor-pointer flex flex-col h-full transform hover:-translate-y-1 transition-all duration-300 ${
                          hoveredContractorId === c.id ? 'border-indigo-500 ring-2 ring-indigo-500/10' : 'border-slate-200'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
                          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-bold border border-slate-200/50 z-10 flex items-center gap-1 text-indigo-600 shadow-sm">
                            <ShieldCheck className="w-3.5 h-3.5" /> Verificado
                          </div>
                          <img 
                            src={c.img} 
                            alt={c.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-12">
                            <span className="text-xs text-cyan-300 font-bold uppercase tracking-widest">{c.category}</span>
                          </div>
                        </div>

                        <div className="p-5 flex flex-col justify-between flex-grow">
                          <div>
                            <h3 className="text-base font-bold text-slate-900 mb-1.5 group-hover:text-indigo-650 transition-colors leading-tight">
                              {c.name}
                            </h3>
                            <div className="flex items-center gap-1.5 text-xs mb-3">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              <span className="font-semibold text-slate-800">{c.rating}</span>
                              <span className="text-slate-500">({c.reviewCount} reseñas)</span>
                            </div>
                            <p className="text-slate-600 text-[11px] line-clamp-3 mb-4 leading-relaxed font-light">
                              {c.description}
                            </p>
                          </div>
                          
                          <div className="border-t border-slate-100 pt-4 mt-auto">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-indigo-550" /> {c.location}</span>
                              <span className="text-indigo-655 font-bold group-hover:underline flex items-center gap-0.5">
                                Ver Perfil <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {filteredContractors.length === 0 && (
                    <div className="text-center p-16 border border-slate-200 bg-white rounded-2xl">
                      <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <h3 className="text-lg font-bold text-slate-850">Sin contratistas</h3>
                      <p className="text-slate-500 text-sm mt-1">Intenta ajustando los filtros de ciudad o palabra clave.</p>
                    </div>
                  )}
                </div>

                {/* Map side (Styled interactive Google Maps of Argentina/Regions) */}
                {showMap && (
                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 sticky top-24 h-[550px] flex flex-col shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-1.5">
                        <MapIcon className="w-4 h-4 text-indigo-650" />
                        <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Mapa Interactivo</span>
                      </div>
                      <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-full font-bold">
                        Haz clic en los pines para cotizar
                      </span>
                    </div>
                    
                    {/* Google Maps Interactive Container */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl flex-grow relative overflow-hidden flex items-center justify-center">
                      
                      {isLoaded ? (
                        <GoogleMap
                          mapContainerStyle={mapContainerStyle}
                          center={MAP_CENTER}
                          zoom={4.0}
                          options={{
                            styles: MAP_STYLES,
                            disableDefaultUI: true,
                            zoomControl: true,
                            mapTypeControl: false,
                            scaleControl: true,
                            streetViewControl: false,
                            rotateControl: false,
                            fullscreenControl: false
                          }}
                        >
                          {filteredContractors.map((c) => (
                            <Marker
                              key={c.id}
                              position={{ lat: c.coordinates.lat, lng: c.coordinates.lng }}
                              title={c.name}
                              onClick={() => openContractorWithService(c)}
                              onMouseOver={() => setHoveredContractorId(c.id)}
                              onMouseOut={() => setHoveredContractorId(null)}
                              icon={hoveredContractorId === c.id
                                ? 'https://maps.google.com/mapfiles/ms/icons/cyan-dot.png'
                                : 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                              }
                            />
                          ))}
                        </GoogleMap>
                      ) : (
                        <div className="flex items-center justify-center w-full h-full bg-slate-100 text-slate-455 text-xs font-semibold">
                          ⌛ Cargando mapa de Google Maps...
                        </div>
                      )}

                      {/* Topographic Legend */}
                      <div className="absolute bottom-4 left-4 bg-white/95 border border-slate-200 backdrop-blur-sm rounded-xl p-2.5 text-[10px] text-slate-650 space-y-1 shadow-md pointer-events-none z-10">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#3b82f6]"></span> Contratista Activo
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#06b6d4]"></span> Seleccionado / Hover
                        </div>
                      </div>

                      {/* Marker Info Overlay */}
                      {hoveredContractorId && (
                        <div className="absolute top-4 left-4 right-4 bg-white/95 border border-slate-200 backdrop-blur-md rounded-xl p-3 flex gap-3 shadow-lg animate-fade-in pointer-events-none z-10">
                          {(() => {
                            const target = contractors.find(c => c.id === hoveredContractorId);
                            if (!target) return null;
                            return (
                              <>
                                <img src={target.img} alt={target.name} className="w-12 h-12 object-cover rounded-lg" />
                                <div>
                                  <h4 className="text-xs font-bold text-slate-900">{target.name}</h4>
                                  <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-0.5">
                                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                    <strong>{target.rating}</strong>
                                    <span>•</span>
                                    <span>{target.location}</span>
                                  </div>
                                  <span className="text-[10px] text-indigo-650 font-semibold block mt-0.5">{target.category}</span>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      )}

                    </div>
                  </div>
                )}

              </div>

            ) : (
              
              /* VIEW 2: PRODUCTS & SERVICES CATALOGUE (TIED TO CONTRACTORS) */
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {allServices.map(({ contractor, service }, i) => (
                    <div 
                      key={i}
                      onClick={() => openContractorWithService(contractor, service.name)}
                      className="group bg-white border border-slate-200 hover:border-indigo-500 hover:ring-2 hover:ring-indigo-500/10 rounded-2xl overflow-hidden hover:shadow-lg cursor-pointer transition-all flex flex-col justify-between h-full transform hover:-translate-y-1 duration-300"
                    >
                      {/* Service Image */}
                      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 relative">
                        <img 
                          src={service.img || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'} 
                          alt={service.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        />
                        <div className="absolute top-2.5 right-2.5 bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-sm">
                          {service.price}
                        </div>
                      </div>

                      <div className="p-5 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-2">
                            <span className="text-[10px] bg-indigo-50 text-indigo-655 border border-indigo-100 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                              {contractor.category}
                            </span>
                            <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                              <MapPin className="w-3 h-3 text-indigo-500" /> {contractor.location}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-650 transition-colors leading-snug mb-1">
                            {service.name}
                          </h3>
                          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                            {service.description || 'Hacé clic para ver los detalles de este servicio.'}
                          </p>
                        </div>
                      </div>

                      {/* Tied Contractor Banner */}
                      <div className="border-t border-slate-100 bg-slate-50/80 p-3.5 flex items-center justify-between gap-3 group-hover:bg-indigo-50/50 transition-colors">
                        <div className="flex items-center gap-2">
                          <img src={contractor.img} alt={contractor.name} className="w-8 h-8 shrink-0 object-cover rounded-full border border-slate-200" />
                          <div className="text-[10px] leading-tight">
                            <span className="block font-bold text-slate-700 max-w-[120px] truncate">{contractor.name}</span>
                            <span className="text-amber-500 font-bold flex items-center gap-0.5 mt-0.5">
                              ★ {contractor.rating}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-indigo-600 flex items-center gap-0.5">
                          Ver Detalles <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {allServices.length === 0 && (
                  <div className="text-center p-16 border border-slate-200 bg-white rounded-2xl">
                    <Briefcase className="w-12 h-12 text-slate-350 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-800">Sin productos o servicios</h3>
                    <p className="text-slate-555 text-sm mt-1">Prueba seleccionando otra especialidad o cambiando el filtro de búsqueda.</p>
                  </div>
                )}
              </div>

            )}
          </>
        )}
      </div>

      {/* Contractor Details Modal (Airbnb style Sheet / Card) */}
      {activeContractor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white border border-slate-250 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative scrollbar-thin">
            
            {/* Close Button */}
            <button 
              onClick={() => { setActiveContractor(null); setQuoteSent(false); }}
              className="absolute top-4 right-4 bg-white/95 hover:bg-slate-100 border border-slate-200 p-2 rounded-full text-slate-500 hover:text-slate-800 transition-all z-20 shadow-md"
            >
              ✕
            </button>

            {/* Banner Cover */}
            <div className="relative h-64 md:h-80 w-full">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/10 to-slate-900/80 z-10"></div>
              <img 
                src={activeContractor.img} 
                alt={activeContractor.name} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute bottom-6 left-6 md:left-10 z-20">
                <span className="text-xs bg-indigo-650 text-white font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {activeContractor.category}
                </span>
                <h2 className="text-2xl md:text-4xl font-extrabold text-white mt-2 drop-shadow-md">
                  {activeContractor.name}
                </h2>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-150 drop-shadow">
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-indigo-300" /> {activeContractor.location}</span>
                  <span className="flex items-center gap-1.5"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /> <strong>{activeContractor.rating}</strong> ({activeContractor.reviewCount} reseñas)</span>
                </div>
              </div>
            </div>

            {/* Content Details Split */}
            <div className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-5 gap-8">
              
              {/* Left Column (Bio & Services & Reviews) */}
              <div className="lg:col-span-3 space-y-8">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-3">Sobre la Empresa</h3>
                  <p className="text-slate-600 text-sm leading-relaxed font-light">
                    {activeContractor.description}
                  </p>
                </div>

                {/* Services/Products Catalogue */}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Catálogo de Servicios y Precios</h3>
                  <div className="space-y-3">
                    {(activeContractor.services ?? []).length > 0 ? (
                      (activeContractor.services ?? []).map((service, i) => {
                        const isHighlighted = selectedServiceHighlight === service.name;
                        return (
                          <div 
                            key={i} 
                            onClick={() => {
                              setSelectedServiceHighlight(service.name);
                              setQuoteForm(prev => ({
                                ...prev,
                                prefilledService: service.name,
                                description: `Me interesa contratar el servicio de: ${service.name}. `
                              }));
                            }}
                            className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border rounded-xl hover:border-indigo-400 cursor-pointer transition-all ${
                              isHighlighted 
                                ? 'border-indigo-650 bg-indigo-50/20 ring-2 ring-indigo-500/10' 
                                : 'bg-slate-50 border-slate-200/80'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <img 
                                src={service.img || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'} 
                                alt={service.name} 
                                className="w-14 h-14 object-cover rounded-lg border border-slate-200 shrink-0" 
                              />
                              <div>
                                <span className="text-sm font-bold text-slate-800 block leading-tight">{service.name}</span>
                                <span className="text-xs text-slate-500 mt-1 block leading-relaxed line-clamp-2">{service.description || 'Hacé clic para cotizar este servicio específico.'}</span>
                              </div>
                            </div>
                            <span className="text-sm font-bold text-indigo-650 shrink-0 bg-white border border-slate-200/80 px-3 py-1 rounded-lg shadow-sm">
                              {service.price}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-4 text-center text-slate-500 text-sm border border-dashed border-slate-200 rounded-xl">
                        Este contratista no tiene servicios listados en su catálogo digital aún.
                      </div>
                    )}
                  </div>
                </div>

                {/* Reviews List */}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-indigo-600" /> Reseñas de Clientes
                  </h3>
                  <div className="space-y-4">
                    {(activeContractor.reviews ?? []).length > 0 ? (
                      (activeContractor.reviews ?? []).map((rev, i) => (
                        <div key={i} className="bg-slate-50 border border-slate-200/60 rounded-xl p-5">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="font-bold text-slate-800 text-sm">{rev.user}</span>
                              <div className="flex items-center gap-1 mt-1">
                                {Array.from({ length: 5 }).map((_, idx) => (
                                  <Star 
                                    key={idx} 
                                    className={`w-3.5 h-3.5 ${idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-355'}`} 
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-slate-400 text-xs">{rev.date}</span>
                          </div>
                          <p className="text-slate-600 text-xs italic leading-relaxed">
                            "{rev.comment}"
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="p-5 text-center text-slate-500 text-sm bg-slate-50 border border-slate-200/50 rounded-xl">
                        Aún no hay reseñas registradas para este contratista. ¡Sé el primero en dejar una!
                      </div>
                    )}
                  </div>

                  {/* Add Review Form */}
                  <form onSubmit={handleAddReview} className="border-t border-slate-200 pt-6 mt-6 space-y-4">
                    <h4 className="text-sm font-bold text-slate-800">Escribir una reseña</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-500 text-xs mb-1.5">Tu Nombre</label>
                        <input 
                          type="text" 
                          value={reviewForm.user}
                          onChange={e => setReviewForm(p => ({ ...p, user: e.target.value }))}
                          required
                          placeholder="e.g. Arq. Daniel Cruz"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-xs mb-1.5">Calificación</label>
                        <select 
                          value={reviewForm.rating}
                          onChange={e => setReviewForm(p => ({ ...p, rating: parseInt(e.target.value) }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                        >
                          <option value="5">⭐⭐⭐⭐⭐ 5 Estrellas</option>
                          <option value="4">⭐⭐⭐⭐ 4 Estrellas</option>
                          <option value="3">⭐⭐⭐ 3 Estrellas</option>
                          <option value="2">⭐⭐ 2 Estrellas</option>
                          <option value="1">⭐ 1 Estrella</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-500 text-xs mb-1.5">Comentario</label>
                      <textarea 
                        value={reviewForm.comment}
                        onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                        required
                        placeholder="Comparte tu experiencia con este contratista..."
                        rows={3}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                      />
                    </div>
                    <button 
                      type="submit" 
                      className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-650 text-xs font-bold py-2.5 px-4 rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" /> Enviar Reseña
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column (Estimates/Quotes Module Form) */}
              <div className="lg:col-span-2">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sticky top-6">
                  {quoteSent ? (
                    <div className="text-center py-10 animate-fade-in">
                      <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-emerald-600" />
                      </div>
                      <h4 className="text-lg font-bold text-slate-900">Solicitud Enviada</h4>
                      <p className="text-slate-650 text-xs mt-2 px-4 leading-relaxed">
                        Tu solicitud de cotización ha sido registrada con éxito. El contratista la evaluará y se pondrá en contacto contigo a la brevedad.
                      </p>
                      <div className="mt-6 text-xs text-slate-500 border-t border-slate-200 pt-4">
                        Puedes ver el estatus en la pestaña <strong>"Mis Cotizaciones"</strong>.
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-indigo-600" /> Cotizaciones
                      </h3>
                      <p className="text-slate-500 text-xs mb-6">
                        Solicita un presupuesto detallado a {activeContractor.name} gratis.
                      </p>

                      {quoteForm.prefilledService && (
                        <div className="mb-4 p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs">
                          <span className="text-indigo-650 font-bold truncate max-w-[200px]">Servicio: {quoteForm.prefilledService}</span>
                          <button 
                            type="button" 
                            onClick={() => setQuoteForm(p => ({ ...p, prefilledService: '' }))} 
                            className="text-slate-400 hover:text-slate-800"
                          >
                            Remover
                          </button>
                        </div>
                      )}

                      <form onSubmit={handleSendQuote} className="space-y-4">
                        <div>
                          <label className="block text-slate-500 text-xs mb-1.5 font-semibold">Nombre de tu Obra / Proyecto</label>
                          <input 
                            type="text" 
                            value={quoteForm.projectName}
                            onChange={e => setQuoteForm(p => ({ ...p, projectName: e.target.value }))}
                            required
                            placeholder="e.g. Remodelación Casa Bosques"
                            className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-500 text-xs mb-1.5 font-semibold">Descripción del Trabajo</label>
                          <textarea 
                            value={quoteForm.description}
                            onChange={e => setQuoteForm(p => ({ ...p, description: e.target.value }))}
                            required
                            placeholder="Detalla qué excavación, viga, instalación o acabado requieres..."
                            rows={4}
                            className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-500 text-xs mb-1.5 font-semibold">Presupuesto Estimado (ARS)</label>
                          <input 
                            type="number" 
                            value={quoteForm.budget}
                            onChange={e => setQuoteForm(p => ({ ...p, budget: e.target.value }))}
                            required
                            placeholder="e.g. 150000"
                            className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-500 text-xs mb-1.5 font-semibold">Fecha de Inicio Tentativa</label>
                          <input 
                            type="date" 
                            value={quoteForm.startDate}
                            onChange={e => setQuoteForm(p => ({ ...p, startDate: e.target.value }))}
                            required
                            className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                          />
                        </div>

                        <button 
                          type="submit" 
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-md hover:scale-[1.02] flex items-center justify-center gap-2 mt-6"
                        >
                          Solicitar Presupuesto <ArrowRight className="w-4 h-4" />
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Submitted Quotes Modal (Mis Cotizaciones) */}
      {showQuotesList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative">
            <button 
              onClick={() => setShowQuotesList(false)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 p-2 rounded-full text-slate-500 hover:text-slate-800 transition-colors"
            >
              ✕
            </button>
            <h3 className="text-xl font-bold text-slate-905 mb-2 flex items-center gap-2">
              <FileText className="w-5.5 h-5.5 text-indigo-650" /> Mis Cotizaciones Solicitadas
            </h3>
            <p className="text-slate-500 text-xs mb-6">
              Monitorea el estatus de las estimaciones y presupuestos que has solicitado.
            </p>

            {submittedQuotes.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl bg-slate-50">
                <Clock className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <span className="text-slate-500 text-sm font-semibold">No has solicitado cotizaciones</span>
                <p className="text-slate-400 text-xs mt-1">Explora contratistas y envíales una solicitud.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {submittedQuotes.map((q) => (
                  <div key={q.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 font-bold px-2 py-0.5 rounded">
                          #{q.id}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">{q.projectName}</h4>
                      </div>
                      <p className="text-slate-650 text-xs mt-1">
                        Para: <strong>{q.contractorName}</strong>
                      </p>
                      <div className="flex gap-4 mt-2 text-[11px] text-slate-500 font-medium">
                        <span>Ppto: ${Number(q.budget).toLocaleString('es-AR')} ARS</span>
                        <span>Inicio: {new Date(q.startDate).toLocaleDateString('es-AR')}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 w-full md:w-auto">
                      <span className="text-[11px] text-slate-500">Solicitado: {q.dateSubmitted}</span>
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 uppercase tracking-wider flex items-center gap-1 animate-pulse">
                        <Clock className="w-3.5 h-3.5" /> Pendiente
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-8 flex justify-end">
              <button onClick={() => setShowQuotesList(false)} className="bg-slate-100 hover:bg-slate-200 border border-slate-200 py-2 px-6 rounded-xl text-xs font-bold text-slate-600 transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-2xl">
            <button 
              onClick={() => setShowLogin(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 transition-colors"
            >
              ✕
            </button>
            
            <div className="text-center mb-6">
              <span className="text-3xl">🔑</span>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">Iniciar Sesión</h3>
              <p className="text-slate-500 text-sm mt-1">Ingresa con tus credenciales de Obras Platform.</p>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="tu@correo.com" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>
              
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Contraseña</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>
              
              {error && <p className="text-red-650 text-sm font-semibold">{error}</p>}
              {success && <p className="text-emerald-650 text-sm font-semibold">{success}</p>}
              
              <button 
                type="submit" 
                disabled={loading}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {loading ? 'Iniciando sesión...' : 'Entrar'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {showRegister && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-2xl">
            <button 
              onClick={() => setShowRegister(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 transition-colors"
            >
              ✕
            </button>
            
            <div className="text-center mb-6">
              <span className="text-3xl">⚡</span>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">Obras Market</h3>
              <p className="text-slate-550 text-sm mt-1">Regístrate como Cliente (Consumer) para contratar servicios y solicitar cotizaciones.</p>
            </div>
            
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Nombre Completo</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Juan Pérez" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 placeholder-slate-450 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>
              
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="tu@correo.com" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 placeholder-slate-450 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>
              
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Contraseña</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 placeholder-slate-450 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>
              
              {error && <p className="text-red-600 text-sm font-semibold">{error}</p>}
              {success && <p className="text-emerald-600 text-sm font-semibold">{success}</p>}
              
              <button 
                type="submit" 
                disabled={loading}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {loading ? 'Registrando...' : 'Registrarse'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm">© 2026 Obras Platform Marketplace. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
