
import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Skull, Ghost, Book, Users, ScrollText, PenTool, LayoutDashboard, 
  Sword, Crosshair, Map, AlertTriangle, MapPin, GraduationCap,
  Plus, Search, Trash2, Save, Shield, Swords, BrainCircuit,
  Sparkles, UserCircle, Flame, Dices, ShieldAlert, Eye, ListCheck,
  Clock, AlertCircle, Calculator, Wand2, Info, Award, UserPlus, Download, Box, Star, User
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- TYPES ---
enum Elemento {
  SANGUE = 'Sangue',
  MORTE = 'Morte',
  CONHECIMENTO = 'Conhecimento',
  ENERGIA = 'Energia',
  MEDO = 'Medo'
}

enum Classe {
  COMBATENTE = 'Combatente',
  ESPECIALISTA = 'Especialista',
  OCULTISTA = 'Ocultista'
}

enum EstadoMembrana {
  ESTAVEL = 'Estável',
  FINA = 'Fina',
  DANIFICADA = 'Danificada',
  ROMPIDA = 'Rompida'
}

interface Atributos {
  FOR: number;
  AGI: number;
  INT: number;
  PRE: number;
  VIG: number;
}

interface Ataque {
  nome: string;
  teste: string;
  dano: string;
  alcance: string;
  tipo: string;
}

interface Criatura {
  id: string;
  nome: string;
  elemento: Elemento;
  vd: number;
  vida: number;
  defesa: number;
  resistencias: string;
  atributos: Atributos;
  ataques: Ataque[];
  habilidades: string;
  passivas: string;
  descricao: string;
}

interface Ritual {
  id: string;
  nome: string;
  elemento: Elemento;
  circulo: number;
  custoSanidade: number;
  execucao: string;
  alcance: string;
  duracao: string;
  alvo: string;
  efeito: string;
}

interface NPC {
  id: string;
  nome: string;
  funcao: string;
  personalidade: string;
  medos: string;
  segredos: string;
  atributos: Atributos;
  pericias: string;
  corrupcao: string;
}

interface Vilao extends Criatura {
  nex: number;
  classe: Classe;
  trilha: string;
  sanidade: number;
  rituais: string[];
  objetosAmaldiçoados: string;
  fraquezas: string;
  isBoss: boolean;
}

interface Arma {
  id: string;
  nome: string;
  tipo: 'Branca' | 'Fogo';
  dano: string;
  critico: string;
  alcance: string;
  espaco: number;
  categoria: number;
  descricao: string;
}

interface Localidade {
  id: string;
  nome: string;
  descricao: string;
  estadoMembrana: EstadoMembrana;
  perigos: string;
}

// --- GEMINI SERVICE ---
// Correctly initialize GoogleGenAI using process.env.API_KEY as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const aiService = {
  async generate(prompt: string) {
    try {
      // Use ai.models.generateContent directly with model name and prompt.
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      // Correctly access response.text property.
      return response.text;
    } catch (e) {
      console.error(e);
      return "O Outro Lado permanece em silêncio... (Erro na API)";
    }
  }
};

// --- DEFAULT DATA ---
const DEFAULT_RITUALS: Ritual[] = [
  // Sangue
  { id: 'rs1', nome: 'Arma de Sangue', elemento: Elemento.SANGUE, circulo: 1, custoSanidade: 1, execucao: 'Padrão', alcance: 'Pessoal', duracao: 'Cena', alvo: 'Você', efeito: 'Cria uma arma orgânica (1d6 dano de Sangue).' },
  { id: 'rs2', nome: 'Armadura de Sangue', elemento: Elemento.SANGUE, circulo: 1, custoSanidade: 1, execucao: 'Padrão', alcance: 'Pessoal', duracao: 'Cena', alvo: 'Você', efeito: 'Pele endurece (+5 Defesa).' },
  { id: 'rs3', nome: 'Ascensão Bestial', elemento: Elemento.SANGUE, circulo: 3, custoSanidade: 6, execucao: 'Padrão', alcance: 'Pessoal', duracao: 'Cena', alvo: 'Você', efeito: 'Transforma-se em besta (+5 em atributos físicos, RD 10).' },
  // Conhecimento
  { id: 'rc1', nome: 'Compreensão Paranormal', elemento: Elemento.CONHECIMENTO, circulo: 1, custoSanidade: 1, execucao: 'Padrão', alcance: 'Pessoal', duracao: 'Cena', alvo: 'Você', efeito: 'Entende qualquer idioma ou código.' },
  { id: 'rc2', nome: 'Aprimorar Intelecto', elemento: Elemento.CONHECIMENTO, circulo: 2, custoSanidade: 3, execucao: 'Padrão', alcance: 'Toque', duracao: 'Cena', alvo: '1 ser', efeito: 'Alvo recebe +2 em Intelecto e Presença.' },
  // Morte
  { id: 'rm1', nome: 'Amaldiçoar Arma', elemento: Elemento.MORTE, circulo: 1, custoSanidade: 1, execucao: 'Padrão', alcance: 'Toque', duracao: 'Cena', alvo: '1 arma', efeito: 'Arma causa +1d6 dano de Morte.' },
  { id: 'rm2', nome: 'Decadência', elemento: Elemento.MORTE, circulo: 2, custoSanidade: 3, execucao: 'Padrão', alcance: 'Toque', duracao: 'Instantânea', alvo: '1 ser', efeito: 'Toque que envelhece (6d6 dano de Morte).' },
  // Energia
  { id: 're1', nome: 'Aprimorar Reflexos', elemento: Elemento.ENERGIA, circulo: 1, custoSanidade: 1, execucao: 'Padrão', alcance: 'Toque', duracao: 'Cena', alvo: '1 ser', efeito: 'Alvo recebe +2 em Agilidade e Reflexos.' },
  { id: 're2', nome: 'Eletrocussão', elemento: Elemento.ENERGIA, circulo: 1, custoSanidade: 1, execucao: 'Padrão', alcance: 'Curto', duracao: 'Instantânea', alvo: '1 ser', efeito: 'Descarga de 3d6 dano de Energia.' }
];

const DEFAULT_NPCS: NPC[] = [
  { id: 'n1', nome: 'Senhor Veríssimo', funcao: 'Líder da Ordem', personalidade: 'Estóico e estratégico.', medos: 'Queda da Ordem', segredos: 'O peso das decisões.', atributos: { FOR: 1, AGI: 1, INT: 5, PRE: 5, VIG: 2 }, pericias: 'Diplomacia, Tática', corrupcao: 'Nenhuma' },
  { id: 'n2', nome: 'Dante', funcao: 'Intelectual da Ordem', personalidade: 'Frio e analítico.', medos: 'Ignorância', segredos: 'Conexão direta com Conhecimento.', atributos: { FOR: 1, AGI: 1, INT: 6, PRE: 4, VIG: 1 }, pericias: 'Ocultismo', corrupcao: 'Marcas nos braços' },
  { id: 'n3', nome: 'Elizabeth Webber', funcao: 'Agente Veterana', personalidade: 'Eficiente e corajosa.', medos: 'Perda de aliados', segredos: 'Missão em Tenebris.', atributos: { FOR: 3, AGI: 4, INT: 3, PRE: 2, VIG: 3 }, pericias: 'Pontaria, Investigação', corrupcao: 'Nenhuma' }
];

const DEFAULT_CREATURES: Criatura[] = [
  { id: 'c1', nome: 'Zumbi de Sangue', elemento: Elemento.SANGUE, vd: 10, vida: 25, defesa: 12, resistencias: 'Físico 5', atributos: { FOR: 2, AGI: 1, INT: 0, PRE: 1, VIG: 2 }, ataques: [{ nome: 'Mordida', teste: '1d20+3', dano: '1d6+2', alcance: 'Curto', tipo: 'Perfuração' }], habilidades: 'Olfato Apurado', passivas: 'Lento', descricao: 'Cadáver inchado e sedento.' },
  { id: 'c2', nome: 'Anjo', elemento: Elemento.CONHECIMENTO, vd: 80, vida: 150, defesa: 22, resistencias: 'Conhecimento 20', atributos: { FOR: 3, AGI: 3, INT: 5, PRE: 5, VIG: 3 }, ataques: [{ nome: 'Lança Geométrica', teste: '1d20+15', dano: '3d8+10', alcance: 'Médio', tipo: 'Conhecimento' }], habilidades: 'Julgamento', passivas: 'Voo', descricao: 'Geometria sagrada impossível.' }
];

const DEFAULT_VILLAINS: Vilao[] = [
  { id: 'v1', nome: 'Kian', elemento: Elemento.MEDO, vd: 400, nex: 99, classe: Classe.OCULTISTA, trilha: 'Primeiro Ocultista', vida: 1000, defesa: 45, resistencias: 'Tudo 30', sanidade: 100, atributos: { FOR: 4, AGI: 4, INT: 10, PRE: 8, VIG: 6 }, ataques: [{ nome: 'Palavra Primordial', teste: 'Auto', dano: '10d10', alcance: 'Longo', tipo: 'Medo' }], rituais: ['Todos'], objetosAmaldiçoados: 'Corpo Imortal', fraquezas: 'Desconhecida', habilidades: 'Reescrita', passivas: 'Transcendido', descricao: 'Aquele que sabe.', isBoss: true },
  { id: 'v2', nome: 'Gal', elemento: Elemento.MORTE, vd: 240, nex: 80, classe: Classe.OCULTISTA, trilha: 'Flagelador', vida: 450, defesa: 32, resistencias: 'Morte 40', sanidade: 0, atributos: { FOR: 3, AGI: 3, INT: 6, PRE: 5, VIG: 5 }, ataques: [{ nome: 'Lâmina de Lodo', teste: '1d20+25', dano: '4d10+10', alcance: 'Curto', tipo: 'Morte' }], rituais: ['Definhar', 'Decadência'], objetosAmaldiçoados: 'Máscara', fraquezas: 'Luz', habilidades: 'Corpo de Lodo', passivas: 'Aura Morte', descricao: 'Braço de Kian.', isBoss: true }
];

// --- COMPONENTS ---

// Fixed Card definition using React.FC to properly handle children and generic props like key in JSX.
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl animate-fadeIn ${className}`}>
    {children}
  </div>
);

const AttrGrid = ({ attrs, onChange, readOnly = false }: { attrs: Atributos, onChange?: (k: keyof Atributos, v: number) => void, readOnly?: boolean }) => (
  <div className="grid grid-cols-5 gap-2 bg-black/40 p-4 rounded-xl border border-zinc-800">
    {Object.entries(attrs).map(([k, v]) => (
      <div key={k} className="text-center">
        <div className="text-[10px] text-zinc-500 font-bold mb-1">{k}</div>
        {readOnly ? (
          <div className="text-xl font-bold text-red-500">{v}</div>
        ) : (
          <input 
            type="number" 
            value={v} 
            onChange={(e) => onChange?.(k as keyof Atributos, parseInt(e.target.value) || 0)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded text-center text-red-500 font-bold p-1 outline-none focus:border-red-600"
          />
        )}
      </div>
    ))}
  </div>
);

const DiceRoller = () => {
  const [logs, setLogs] = useState<{f: string, r: number}[]>([]);
  const roll = (d: number) => {
    const res = Math.floor(Math.random() * d) + 1;
    setLogs(prev => [{ f: `d${d}`, r: res }, ...prev].slice(0, 5));
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {logs.map((l, i) => (
        <div key={i} className="bg-red-950 border border-red-700 px-4 py-2 rounded-lg text-xs font-bold shadow-xl animate-fadeIn">
          {l.f} ➔ <span className="text-lg">{l.r}</span>
        </div>
      ))}
      <div className="bg-zinc-900 border border-red-900 p-2 rounded-full flex gap-2 shadow-2xl">
        {[4, 6, 8, 10, 12, 20, 100].map(d => (
          <button key={d} onClick={() => roll(d)} className="w-10 h-10 rounded-full bg-red-900/20 hover:bg-red-700 text-white text-xs font-bold transition-all">
            d{d}
          </button>
        ))}
      </div>
    </div>
  );
};

// --- MAIN APP ---

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [creatures, setCreatures] = useState<Criatura[]>(() => JSON.parse(localStorage.getItem('p_creatures') || '[]'));
  const [rituals, setRituals] = useState<Ritual[]>(() => JSON.parse(localStorage.getItem('p_rituals') || '[]'));
  const [npcs, setNpcs] = useState<NPC[]>(() => JSON.parse(localStorage.getItem('p_npcs') || '[]'));
  const [villains, setVillains] = useState<Vilao[]>(() => JSON.parse(localStorage.getItem('p_villains') || '[]'));
  
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('p_creatures', JSON.stringify(creatures));
    localStorage.setItem('p_rituals', JSON.stringify(rituals));
    localStorage.setItem('p_npcs', JSON.stringify(npcs));
    localStorage.setItem('p_villains', JSON.stringify(villains));
  }, [creatures, rituals, npcs, villains]);

  // Merge default data if empty
  useEffect(() => {
    if (creatures.length === 0) setCreatures(DEFAULT_CREATURES);
    if (rituals.length === 0) setRituals(DEFAULT_RITUALS);
    if (npcs.length === 0) setNpcs(DEFAULT_NPCS);
    if (villains.length === 0) setVillains(DEFAULT_VILLAINS);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Início', icon: LayoutDashboard },
    { id: 'creatures', label: 'Criaturas', icon: Skull },
    { id: 'rituals', label: 'Rituais', icon: ScrollText },
    { id: 'villains', label: 'Vilões', icon: Ghost },
    { id: 'npcs', label: 'NPCs', icon: Users },
    { id: 'tools', label: 'IA Tools', icon: PenTool },
  ];

  const renderDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <Card className="p-8 border-l-4 border-l-red-700">
        <h3 className="font-cinzel text-xl text-red-500 mb-4 flex items-center gap-2"><Map /> Investigação Atual</h3>
        <p className="text-zinc-400 text-sm italic mb-4">A membrana está instável. Os sussurros aumentam na calada da noite.</p>
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold uppercase text-zinc-600"><span>Membrana</span><span className="text-red-500">DANIFICADA</span></div>
          <div className="w-full bg-zinc-950 h-2 rounded-full"><div className="w-3/4 h-full bg-red-700 rounded-full shadow-[0_0_10px_rgba(185,28,28,0.5)]"></div></div>
        </div>
      </Card>
      <Card className="p-8 border-l-4 border-l-blue-700">
        <h3 className="font-cinzel text-xl text-blue-500 mb-4 flex items-center gap-2"><Users /> Equipe de Agentes</h3>
        <div className="space-y-4">
          <div className="flex items-center gap-4 bg-black/20 p-2 rounded">
            <div className="w-8 h-8 rounded-full bg-blue-900/30 flex items-center justify-center font-bold text-xs">J1</div>
            <div className="flex-1">
              <div className="text-[10px] text-zinc-500 font-bold uppercase">Sanidade</div>
              <div className="w-full bg-zinc-950 h-1 rounded-full"><div className="w-1/2 h-full bg-blue-600 rounded-full"></div></div>
            </div>
          </div>
        </div>
      </Card>
      <Card className="p-8 border-l-4 border-l-purple-700">
        <h3 className="font-cinzel text-xl text-purple-500 mb-4 flex items-center gap-2"><Calculator /> Calculadora de DT</h3>
        <div className="space-y-4">
          <input type="number" placeholder="NEX Médio" className="w-full bg-zinc-950 border border-zinc-800 p-2 rounded text-sm outline-none focus:border-purple-800" defaultValue={15} />
          <div className="p-4 bg-black/40 rounded-xl text-center"><span className="text-4xl font-bold text-purple-500">20</span></div>
        </div>
      </Card>
    </div>
  );

  const renderTools = () => {
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);

    const generate = async (t: string) => {
      setLoading(true);
      const res = await aiService.generate(`Gere ${t} para o RPG Ordem Paranormal.`);
      setOutput(res || "");
      setLoading(false);
    };

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button onClick={() => generate('uma cena de horror de sangue')} className="bg-red-900/20 border border-red-900 p-4 rounded-xl text-xs font-bold uppercase hover:bg-red-700 transition-all">Cena Sangue</button>
          <button onClick={() => generate('um item amaldiçoado de morte')} className="bg-zinc-800 border border-zinc-700 p-4 rounded-xl text-xs font-bold uppercase hover:bg-zinc-700 transition-all">Relíquia Morte</button>
          <button onClick={() => generate('uma identidade de vítima')} className="bg-blue-900/20 border border-blue-900 p-4 rounded-xl text-xs font-bold uppercase hover:bg-blue-700 transition-all">Identidade Vítima</button>
          <button onClick={() => generate('um segredo paranormal para NPC')} className="bg-yellow-900/20 border border-yellow-900 p-4 rounded-xl text-xs font-bold uppercase hover:bg-yellow-700 transition-all">Segredo Oculto</button>
        </div>
        {loading ? (
           <div className="p-20 text-center animate-pulse text-red-700 font-cinzel">Sincronizando com o Outro Lado...</div>
        ) : output && (
          <Card className="p-8 font-serif italic text-lg leading-relaxed text-zinc-300 border-l-4 border-l-red-600 bg-black/60">
            {output}
          </Card>
        )}
      </div>
    );
  };

  const renderList = () => {
    const data = activeTab === 'creatures' ? creatures : activeTab === 'rituals' ? rituals : activeTab === 'npcs' ? npcs : villains;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {data.map((item: any) => (
          <Card key={item.id} className={`p-6 border-b-4 ${item.isBoss ? 'border-b-red-600 shadow-[0_0_20px_rgba(220,38,38,0.2)]' : 'border-b-zinc-800'}`}>
            <div className="flex justify-between mb-4">
              <h4 className="font-cinzel text-xl text-zinc-100 font-bold">{item.nome}</h4>
              <div className="flex gap-2">
                <button onClick={() => { setEditingItem(item); setIsAdding(true); }} className="text-zinc-500 hover:text-white"><PenTool size={16}/></button>
                <button className="text-zinc-500 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
            </div>
            <div className="text-[10px] font-bold uppercase mb-4 px-2 py-1 bg-black/40 rounded border border-zinc-800 w-fit">
              {activeTab === 'creatures' ? `${item.elemento} • VD ${item.vd}` : item.elemento || item.funcao}
            </div>
            <p className="text-sm text-zinc-500 italic line-clamp-3 mb-6">{item.descricao || item.efeito || item.personalidade}</p>
            <button onClick={() => { setEditingItem(item); setIsAdding(true); }} className="w-full py-2 bg-zinc-800 hover:bg-red-700 text-xs font-bold uppercase rounded transition-all">Ver Ficha</button>
          </Card>
        ))}
        <button onClick={() => { setEditingItem(null); setIsAdding(true); }} className="border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center py-20 text-zinc-700 hover:text-red-500 hover:border-red-900 transition-all">
          <Plus size={48} />
          <span className="font-cinzel font-bold mt-2 uppercase">Novo Registro</span>
        </button>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 md:w-64 bg-zinc-950 border-r border-red-900/20 flex flex-col shadow-2xl z-20">
        <div className="p-8 border-b border-red-900/10">
          <h1 className="hidden md:block font-cinzel text-2xl text-red-700 font-bold tracking-widest text-center">GRIMÓRIO</h1>
          <Book className="md:hidden mx-auto text-red-700" size={32} />
        </div>
        <nav className="flex-1 mt-8 px-4 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setIsAdding(false); }}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-red-900/20 text-red-500 border border-red-900/30' : 'text-zinc-600 hover:bg-zinc-900 hover:text-zinc-300'}`}
            >
              <item.icon size={22} />
              <span className="hidden md:block font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto paranormal-scroll p-8 bg-[radial-gradient(circle_at_top_right,_#1a1a1a_0%,_#000000_60%)]">
        <header className="mb-12 flex justify-between items-end border-b border-zinc-800 pb-8">
          <div>
            <h2 className="font-cinzel text-4xl text-zinc-100 font-bold uppercase tracking-widest">{navItems.find(i => i.id === activeTab)?.label}</h2>
            <p className="text-zinc-600 text-xs mt-2 uppercase tracking-widest">Protocolo Ordo Realitas • Nível 4</p>
          </div>
          <div className="bg-red-900/10 border border-red-900/20 px-4 py-2 rounded-full text-[10px] font-bold text-red-500 uppercase flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></div>
            Sincronizado
          </div>
        </header>

        {activeTab === 'dashboard' ? renderDashboard() : 
         activeTab === 'tools' ? renderTools() : 
         renderList()}
         
        <DiceRoller />
      </main>
    </div>
  );
};

// --- RENDER ---
const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
