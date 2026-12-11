#!/usr/bin/env node
// Único programa que grava qa/dados.js e painel-qa.html. Uso e formato: comum/painel.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODELOS = path.join(PLUGIN, 'skills', 'analise-regras', 'modelos');
const args = process.argv.slice(2);
function opcao(nome) { const i = args.indexOf(nome); if (i < 0) return false; args.splice(i, 1); return true; }
function opcaoValor(nome) { const i = args.indexOf(nome); if (i < 0) return null; return args.splice(i, 2)[1]; }
const SIMULAR = opcao('--simular'), MOVER = opcao('--mover');
const RAIZ = path.resolve(opcaoValor('--projeto') || process.cwd());
const [OP_FUNDO, OP_TEXTO, OP_CAIXAS, OP_LOGO, OP_RESTAURAR] = ['--fundo', '--texto', '--caixas', '--logo', '--restaurar'].map(opcaoValor);
const [CMD, ...RESTO] = args;
const QA = path.join(RAIZ, 'qa'), DADOS = path.join(QA, 'dados.js'), PAINEL = path.join(RAIZ, 'painel-qa.html');
const TRAVA = path.join(QA, '.painel.lock'), BACKUP = path.join(QA, 'historico', 'painel-backup');

class Erro extends Error {}
const falhar = (m) => { throw new Erro(m); };
function hoje() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const lista = (v) => Array.isArray(v) ? v : [];
const semAcento = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// ---------- formato dos dados ----------
// 's' texto | 'n' número inteiro | 'l' lista de textos | {campo: tipo} lista de objetos
const COLECOES = {
  refinamentos: {
    id: /^(REF|PROT) \d{4}-\d{2}-\d{2}-[\p{L}\p{N}-]+$/u,
    obrig: ['tipo', 'data', 'assunto'],
    campos: {
      tipo: 's', data: 's', assunto: 's', origem: 's', participantes: 'l', resumo: 'l',
      decisoes: { id: 's', decisao: 's', regras: 's', historias: 's', quem: 's' },
      pendencias: { id: 's', assunto: 's', responsavel: 's', obs: 's' },
      respondidas: { id: 's', resposta: 's', quem: 's' },
      conflitos: 'l',
      achados: { tipo: 's', severidade: 's', onde: 's', texto: 's' },
      cobertura: { tela: 's', historia: 's', regras: 's', situacao: 's' },
      notas: 's',
    },
    enums: { tipo: ['Refinamento', 'Revisão de protótipo'] },
  },
  regras: {
    id: /^RN-\d{3,}$/, prefixo: 'RN-',
    obrig: ['titulo', 'versao', 'status', 'fonte', 'refCliente', 'descricao'],
    campos: {
      titulo: 's', versao: 'n', status: 's', fonte: 's', refCliente: 's', funcionalidades: 'l', relacionadas: 'l', descricao: 's', condicoes: 's', atualizadaEm: 's',
      historico: { versao: 'n', data: 's', mudanca: 's', fonte: 's', textoAnterior: 's' },
      condicoesTeste: 'l',
      achados: { data: 's', tipo: 's', severidade: 's', texto: 's' },
      impactos: { data: 's', mudanca: 's', fonte: 's', itens: { item: 's', tipo: 's', onde: 's', motivo: 's', acao: 's' }, semImpacto: 'l', regressao: 'l' },
      notas: 's',
    },
    soAcrescenta: ['historico', 'impactos'],
  },
  bugs: {
    id: /^BUG-\d{3,}$/, prefixo: 'BUG-',
    obrig: ['data', 'titulo', 'status', 'severidade', 'prioridade', 'atual', 'esperado'],
    campos: {
      data: 's', titulo: 's', status: 's', board: 's', severidade: 's', criterioSeveridade: 's', prioridade: 's', criterioPrioridade: 's',
      origem: 's', regra: 's', historia: 's', duplicados: 's', passos: 'l', atual: 's', esperado: 's', ambiente: 's', evidencias: 's', cenario: 's',
      historico: { data: 's', texto: 's' }, notas: 's',
    },
    enums: {
      status: ['Rascunho', 'Registrado no board', 'Corrigido', 'Fechado', 'Descartado'],
      severidade: ['Crítica', 'Alta', 'Média', 'Baixa', '—'], prioridade: ['Alta', 'Média', 'Baixa', '—'],
    },
    padrao: { status: 'Rascunho' }, soAcrescenta: ['historico'],
  },
  duvidas: {
    id: /^\d+[a-z]?$/,
    obrig: ['data', 'prioridade', 'tipo', 'origem', 'achado', 'pergunta', 'status'],
    campos: { data: 's', prioridade: 's', tipo: 's', funcionalidades: 'l', origem: 's', onde: 's', historia: 's', achado: 's', pergunta: 's', paraQuem: 's', status: 's', resposta: 's' },
    enums: {
      prioridade: ['Alta', 'Média', 'Baixa', '—'], status: ['Aberta', 'Respondida', 'Descartada'],
      tipo: ['Ambiguidade', 'Lacuna', 'Conflito', 'Mal-entendido', 'Testabilidade', 'Melhoria', 'Divergência sem respaldo', 'Erro na história', 'Erro no protótipo', '—'],
    },
    padrao: { status: 'Aberta' },
  },
  atualizacoes: {
    id: /^AT-\d+$/, prefixo: 'AT-',
    obrig: ['data', 'regra', 'documento', 'onde', 'atual', 'alterar', 'pronto', 'fonte', 'status'],
    campos: {
      data: 's', regra: 's', documento: 's', onde: 's', atual: 's', alterar: 's', pronto: 's', fonte: 's', status: 's', faltou: 's',
      conferencias: { data: 's', arquivo: 's', resultado: 's', pagina: 's', texto: 's' }, notas: 's',
    },
    enums: { status: ['Pendente', 'Atendida', 'Concluída', 'Cancelada'] }, padrao: { status: 'Pendente' }, soAcrescenta: ['conferencias'],
  },
  propostas: {
    id: /^ALT-\d+$/, prefixo: 'ALT-',
    obrig: ['data', 'regra', 'origem', 'de', 'para', 'fonte', 'status'],
    campos: { data: 's', regra: 's', origem: 's', de: 's', para: 's', fonte: 's', historia: 's', status: 's', obs: 's' },
    enums: { status: ['Pendente', 'Aplicada', 'Rejeitada'] }, padrao: { status: 'Pendente' },
  },
};
const NOMES = Object.keys(COLECOES);

function conferirTipo(valor, tipo, onde, erros) {
  if (tipo === 's') { if (typeof valor !== 'string') erros.push(`${onde}: deve ser texto`); return; }
  if (tipo === 'n') { if (!Number.isInteger(valor)) erros.push(`${onde}: deve ser número inteiro`); return; }
  if (!Array.isArray(valor)) { erros.push(`${onde}: deve ser lista`); return; }
  valor.forEach((v, i) => {
    if (tipo === 'l') { if (typeof v !== 'string') erros.push(`${onde}[${i}]: deve ser texto`); return; }
    if (!v || typeof v !== 'object' || Array.isArray(v)) { erros.push(`${onde}[${i}]: deve ser objeto`); return; }
    for (const k of Object.keys(v)) {
      if (!tipo[k]) erros.push(`${onde}[${i}].${k}: campo desconhecido (use: ${Object.keys(tipo).join(', ')})`);
      else conferirTipo(v[k], tipo[k], `${onde}[${i}].${k}`, erros);
    }
  });
}

function validar(D) {
  const erros = [];
  for (const nome of NOMES) {
    const C = COLECOES[nome];
    if (!Array.isArray(D[nome])) { erros.push(`${nome}: coleção ausente`); continue; }
    const vistos = new Set();
    for (const it of D[nome]) {
      const onde = `${nome} ${it.id}`;
      if (typeof it.id !== 'string' || !C.id.test(it.id)) erros.push(`${onde}: id fora do formato ${C.id}`);
      if (vistos.has(it.id)) erros.push(`${onde}: id repetido`);
      vistos.add(it.id);
      for (const k of C.obrig) if (it[k] === undefined || it[k] === '') erros.push(`${onde}: falta "${k}"`);
      for (const k of Object.keys(it)) {
        if (k === 'id') continue;
        if (!C.campos[k]) erros.push(`${onde}: campo desconhecido "${k}" (use: ${Object.keys(C.campos).join(', ')})`);
        else conferirTipo(it[k], C.campos[k], `${onde}.${k}`, erros);
      }
      for (const [k, vs] of Object.entries(C.enums || {})) if (it[k] !== undefined && !vs.includes(it[k])) erros.push(`${onde}: "${k}" deve ser um destes: ${vs.join(', ')}`);
    }
  }
  if (erros.length) return erros;
  const existe = new Set(NOMES.flatMap((c) => D[c].map((x) => x.id)));
  for (const nome of ['duvidas', 'propostas']) for (const d of D[nome]) {
    for (const ref of d.origem.match(/\b(?:RN|BUG)-\d{3,}\b|\b(?:REF|PROT) \d{4}-\d{2}-\d{2}-[\p{L}\p{N}-]+/gu) || []) {
      if (!existe.has(ref)) erros.push(`${nome} ${d.id}: a origem cita ${ref}, que não existe no painel`);
    }
  }
  for (const a of D.atualizacoes) {
    const refs = a.regra.match(/\bRN-\d{3,}\b/g) || [];
    if (!refs.length) erros.push(`atualizacoes ${a.id}: "regra" deve citar ao menos uma RN`);
    for (const ref of refs) if (!existe.has(ref)) erros.push(`atualizacoes ${a.id}: ${ref} não existe no painel`);
    if (['Atendida', 'Concluída'].includes(a.status) && !lista(a.conferencias).length) erros.push(`atualizacoes ${a.id}: ${a.status} exige uma conferência do PDF em "conferencias"`);
  }
  for (const d of D.duvidas) {
    if (d.tipo === 'Conflito' && d.prioridade !== 'Alta') erros.push(`duvidas ${d.id}: conflito é sempre prioridade Alta`);
    if (d.status !== 'Aberta' && !d.resposta) erros.push(`duvidas ${d.id}: ${d.status} exige "resposta" com a fonte`);
  }
  return erros;
}

// ---------- arquivo ----------
function nomeProjeto() {
  try {
    const m = fs.readFileSync(path.join(RAIZ, 'CLAUDE.md'), 'utf8').match(/^- Projeto:\s*(.+)$/m);
    if (m && !m[1].startsWith('[')) return m[1].trim();
  } catch { /* sem CLAUDE.md */ }
  return path.basename(RAIZ);
}
// Dados da configuração inicial (aba "Sobre o projeto"): a origem é o CLAUDE.md e o glossário; aqui é só cópia para o painel mostrar.
function lerSobre() {
  const ler = (f) => { try { return limpo(fs.readFileSync(path.join(RAIZ, f), 'utf8')); } catch { return ''; } };
  const md = ler('CLAUDE.md'), vistos = new Map(), CONHECIDOS = ['Projeto', 'Domínio', 'Atores/perfis', 'Glossário', 'Fontes'];
  let secao = '', atual = null;
  for (const l of md.split('\n')) {
    const tit = l.match(/^#+\s+(.+)$/), m = l.match(/^[-*]\s+\**([^:*\n]{2,40}?)\**:\**\s*(.*)$/);
    if (tit) { secao = tit[1].trim(); atual = null; continue; }
    if (m) {
      const k = m[1].trim();
      atual = (secao === 'Análise de regras (QA)' || CONHECIDOS.includes(k)) && !vistos.has(k) ? k : null;
      if (atual) vistos.set(k, m[2].trim());
    } else if (atual && /^\s+\S/.test(l)) vistos.set(atual, (vistos.get(atual) + '\n' + l.trim()).trim());
    else atual = null;
  }
  const fontes = vistos.get('Fontes') || '', f = fontes.match(/histórias em (.*?), protótipos em (.*?)(?:, refinamentos .*)?$/s);
  const dados = [['Nome', vistos.get('Projeto')], ['Domínio', vistos.get('Domínio')], ['Atores/perfis', vistos.get('Atores/perfis')]];
  if (f || !fontes) dados.push(['Histórias de usuário', f?.[1]], ['Protótipos', f?.[2]]); else dados.push(['Fontes', fontes]);
  const gl = vistos.get('Glossário');
  if (gl && !/ver qa\/glossario\.md/i.test(gl)) dados.push(['Glossário', gl]);
  for (const [k, v] of vistos) if (!CONHECIDOS.includes(k) && k !== 'Base de regras') dados.push([k, v]);
  const pendente = (v) => !v || /^\[[^\]]*\]$/.test(v);
  return {
    dados: dados.map(([campo, v]) => ({ campo, valor: pendente(v) ? '' : v })),
    glossario: tabelas(ler('qa/glossario.md')).filter(({ c }) => c[0]).map(({ c }) => ({ termo: c[0], significado: c[1] || '', sinonimos: c[2] || '' })),
  };
}
function sincronizar(D) {
  const antes = JSON.stringify([D.projeto, D.sobre]);
  D.projeto = nomeProjeto();
  D.sobre = lerSobre();
  return antes !== JSON.stringify([D.projeto, D.sobre]);
}
function vazio() { return { formato: 1, projeto: nomeProjeto(), atualizadoEm: hoje(), refinamentos: [], regras: [], bugs: [], duvidas: [], propostas: [], atualizacoes: [] }; }
function carregar() {
  if (!fs.existsSync(DADOS)) falhar('qa/dados.js não existe. Rode "iniciar" primeiro.');
  const t = fs.readFileSync(DADOS, 'utf8');
  let D;
  try { D = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) {
    falhar(`qa/dados.js está corrompido (${e.message}). NADA foi gravado. Há cópias em qa/historico/painel-backup/.`);
  }
  D.atualizacoes ??= []; // projetos anteriores à 2.6.0
  const er = validar(D);
  if (er.length) falhar('qa/dados.js tem problemas. NADA foi gravado:\n- ' + er.join('\n- '));
  return D;
}
function gravarAtomico(arq, texto) { const tmp = `${arq}.${process.pid}.tmp`; fs.writeFileSync(tmp, texto, 'utf8'); fs.renameSync(tmp, arq); }
function salvar(D) {
  const er = validar(D);
  if (er.length) falhar('NADA foi gravado. Corrija:\n- ' + er.join('\n- '));
  sincronizar(D);
  D.atualizadoEm = hoje();
  const texto = '// Gerado pelo plugin agentes-qa. NÃO edite à mão: peça a alteração ao agente.\nwindow.QA_DADOS = ' + JSON.stringify(D, null, 1) + ';\n';
  if (fs.existsSync(DADOS)) {
    fs.mkdirSync(BACKUP, { recursive: true });
    fs.copyFileSync(DADOS, path.join(BACKUP, `dados-${new Date().toISOString().replace(/[:.]/g, '-')}.js`));
    fs.readdirSync(BACKUP).filter((f) => /^dados-.*\.js$/.test(f)).sort().slice(0, -30).forEach((f) => fs.unlinkSync(path.join(BACKUP, f)));
  }
  gravarAtomico(DADOS, texto);
}
function comTrava(fn) {
  const limite = Date.now() + 10000;
  for (;;) {
    try { fs.mkdirSync(TRAVA); break; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      try { if (Date.now() - fs.statSync(TRAVA).mtimeMs > 30000) { fs.rmdirSync(TRAVA); continue; } } catch { /* outra conversa já liberou */ }
      if (Date.now() > limite) falhar('Outra conversa está gravando no painel. Tente de novo em instantes.');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
    }
  }
  try { return fn(); } finally { try { fs.rmdirSync(TRAVA); } catch { /* já liberada */ } }
}
function montarPainel(D) {
  montarLogo(D);
  const relatorio = fs.readFileSync(path.join(MODELOS, 'relatorio-po.html'), 'utf8'), po = Buffer.from(relatorio).toString('base64');
  const css = relatorio.slice(relatorio.indexOf('<style>') + 7, relatorio.indexOf('</style>'));
  const at = Buffer.from(fs.readFileSync(path.join(MODELOS, 'atualizacoes-po.html'), 'utf8').split('%%CSS_PO%%').join(css)).toString('base64');
  const html = fs.readFileSync(path.join(MODELOS, 'painel.html'), 'utf8').split('%%MODELO_PO%%').join(po).split('%%MODELO_AT%%').join(at);
  const antes = fs.existsSync(PAINEL) ? fs.readFileSync(PAINEL, 'utf8') : null;
  if (antes === html) return 'em dia';
  if (antes !== null && !antes.includes('name="agentes-qa-painel"')) falhar('Já existe um painel-qa.html na raiz que não foi criado por este plugin. Ele não foi alterado.');
  gravarAtomico(PAINEL, html);
  return antes === null ? 'criado' : 'com layout atualizado';
}
function exigirProjeto() {
  if (fs.existsSync(path.join(RAIZ, '.claude-plugin', 'plugin.json'))) falhar('Esta é a pasta de um plugin, não de um projeto.');
  if (!fs.existsSync(QA)) falhar('A pasta qa/ não existe. Rode /agentes-qa:novo-projeto.');
}

// ---------- comandos ----------
function antigos() {
  const r = [];
  for (const [pasta, re] of [['regras', /^RN-\d+.*\.md$/i], ['refinamentos', /\.md$/i], ['bugs', /^BUG-\d+.*\.md$/i]]) {
    const p = path.join(QA, pasta);
    if (fs.existsSync(p)) for (const f of fs.readdirSync(p)) if (re.test(f)) r.push(`qa/${pasta}/${f}`);
  }
  if (fs.existsSync(path.join(QA, 'duvidas-abertas.md'))) r.push('qa/duvidas-abertas.md');
  return r;
}
function iniciar() {
  exigirProjeto();
  const a = antigos();
  comTrava(() => {
    if (!fs.existsSync(DADOS)) {
      if (a.length) falhar(`Projeto no formato antigo (${a.length} arquivos .md). Nada foi criado, para a base não começar vazia. Rode "migrar --simular", mostre o resultado e peça confirmação para "migrar".`);
      salvar(vazio());
    }
    const D = carregar();
    if (sincronizar(D)) salvar(D);
    console.log(`Painel ${montarPainel(D)}: ${PAINEL}`);
    atualizarGuia();
    console.log(contagem(D));
    avisarSemFuncionalidade(D);
  });
  if (a.length) console.log(`AVISO: há ${a.length} arquivos .md antigos em qa/. Não os leia como base: a fonte é qa/dados.js. Para mover os já importados: "migrar --mover".`);
}
function contagem(D) {
  const ab = D.duvidas.filter((d) => d.status === 'Aberta');
  const bugs = D.bugs.filter((b) => !['Fechado', 'Descartado'].includes(b.status)).length;
  return `Refinamentos: ${D.refinamentos.length} | Regras: ${D.regras.length} | Bugs em aberto: ${bugs} | Dúvidas em aberto: ${ab.length} (${['Alta', 'Média', 'Baixa'].map((p) => `${ab.filter((d) => d.prioridade === p).length} ${p}`).join(', ')}) | Atualizações de regras: ${D.atualizacoes.filter((a) => ['Pendente', 'Atendida'].includes(a.status)).length}`;
}
function proximo(D, nome) {
  const n = Math.max(0, ...D[nome].map((x) => parseInt(x.id.replace(/^\D+/, ''), 10) || 0)) + 1;
  return nome === 'regras' || nome === 'bugs' ? COLECOES[nome].prefixo + String(n).padStart(3, '0') : (COLECOES[nome].prefixo || '') + n;
}
function ler([o, ...ids]) {
  const D = carregar();
  if (!o || o === 'indice') {
    console.log(contagem(D));
    console.log(`Próximos IDs: ${['regras', 'bugs', 'duvidas', 'propostas', 'atualizacoes'].map((n) => proximo(D, n)).join(' | ')} (regra | bug | dúvida | proposta | atualização)`);
    console.log(`Funcionalidades (nº de regras): ${funcionalidades(D).nomes.join(', ') || 'nenhuma'}`);
    avisarSemFuncionalidade(D);
    for (const x of D.regras) console.log(`${x.id} v${x.versao} [${x.status}] ${x.titulo} — cliente: ${x.refCliente}${lista(x.funcionalidades).length ? ` — ${x.funcionalidades.join(', ')}` : ''}`);
    for (const x of D.refinamentos) console.log(`${x.id} [${x.tipo}] ${x.assunto}`);
    for (const x of D.bugs) console.log(`${x.id} [${x.status}] ${x.titulo} — ${x.regra || '—'} ${x.historia || ''}`);
    for (const x of D.duvidas) console.log(`#${x.id} [${x.status}/${x.prioridade}] (${x.origem}) ${x.pergunta}`);
    for (const x of D.propostas) console.log(`${x.id} [${x.status}] ${x.regra} — ${x.fonte}`);
    for (const x of D.atualizacoes) console.log(`${x.id} [${x.status}] ${x.regra} — ${x.documento}: ${resumo(x.alterar)}`);
    return;
  }
  const achados = COLECOES[o] ? D[o].filter((x) => !ids.length || ids.includes(x.id))
    : NOMES.flatMap((c) => D[c]).filter((x) => [o, ...ids].includes(x.id));
  if (!achados.length) falhar('Nada encontrado. Use "ler indice" para ver os IDs.');
  for (const x of achados) {
    console.log(`\n### ${x.id}`);
    for (const [k, v] of Object.entries(x)) if (k !== 'id') console.log(`${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`);
  }
}
function buscar(termos) {
  const D = carregar();
  let n = 0;
  for (const c of NOMES) for (const x of D[c]) for (const [k, v] of Object.entries(x)) {
    const t = typeof v === 'object' ? JSON.stringify(v) : String(v);
    if (termos.some((q) => semAcento(t).includes(semAcento(q)))) { n++; console.log(`${c} ${x.id} · ${k}: ${t}`); }
  }
  if (!n) console.log('Nenhum resultado.');
}
function resumo(v) {
  const t = v === undefined ? '(vazio)' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return t.length > 160 ? t.slice(0, 157) + '...' : t;
}
function aplicar(D, entrada) {
  const feito = [];
  for (const [nome, itens] of Object.entries(entrada)) {
    const C = COLECOES[nome];
    if (!C) falhar(`Coleção desconhecida "${nome}". Use: ${NOMES.join(', ')}`);
    if (!Array.isArray(itens)) falhar(`"${nome}" deve ser uma lista.`);
    for (const bruto of itens) {
      const { _novo, _acrescentar, ...it } = bruto;
      if (_novo) {
        if (!it.id && nome !== 'refinamentos') it.id = proximo(D, nome);
        if (D[nome].some((x) => x.id === it.id)) falhar(`${it.id} já existe (outra conversa pode ter criado). Use ${nome === 'refinamentos' ? 'outro assunto' : 'o próximo livre: ' + proximo(D, nome)}. NADA foi gravado.`);
        if (_acrescentar) falhar(`${it.id}: "_acrescentar" só vale para item que já existe.`);
        const novo = { id: it.id, ...C.padrao, ...(C.campos.data ? { data: hoje() } : {}), ...it };
        if (nome === 'regras') {
          novo.versao ??= 1;
          novo.atualizadaEm = hoje();
          novo.historico ??= [{ versao: novo.versao, data: hoje(), mudanca: 'criação', fonte: novo.fonte || '—' }];
        }
        D[nome].push(novo);
        feito.push(`+ ${nome} ${novo.id}`);
        continue;
      }
      const alvo = D[nome].find((x) => x.id === it.id);
      if (!alvo) falhar(`${nome} ${it.id} não existe. Para criar, use "_novo": true. NADA foi gravado.`);
      for (const k of C.soAcrescenta || []) if (it[k]) falhar(`${it.id}: "${k}" não pode ser substituído; use "_acrescentar". NADA foi gravado.`);
      const extra = structuredClone(_acrescentar || {});
      if (nome === 'regras') {
        const mudou = ['descricao', 'condicoes'].some((k) => it[k] !== undefined && it[k] !== (alvo[k] ?? ''));
        if (mudou) {
          const h = lista(extra.historico).at(-1);
          if (!(it.versao > alvo.versao) || !h || !h.fonte || !h.mudanca) falhar(`${it.id}: mudar o texto da regra exige "versao" maior que ${alvo.versao} e "_acrescentar": {"historico": [{"mudanca": "...", "fonte": "..."}]}. NADA foi gravado.`);
          h.versao = it.versao;
          h.data ??= hoje();
          h.textoAnterior = [alvo.descricao, alvo.condicoes].filter(Boolean).join('\n\n');
        }
        alvo.atualizadaEm = hoje();
      }
      for (const [k, v] of Object.entries(it)) {
        if (k === 'id') continue;
        if (JSON.stringify(alvo[k]) !== JSON.stringify(v)) feito.push(`~ ${nome} ${it.id} · ${k}: ${resumo(alvo[k])} → ${resumo(v)}`);
        alvo[k] = v;
      }
      for (const [k, v] of Object.entries(extra)) {
        if (!Array.isArray(v)) falhar(`${it.id}: "_acrescentar.${k}" deve ser lista. NADA foi gravado.`);
        alvo[k] = [...lista(alvo[k]), ...v];
        feito.push(`~ ${nome} ${it.id} · ${k}: +${v.length}`);
      }
    }
  }
  padronizarFuncionalidades(D);
  return feito;
}
// Mesma funcionalidade com outra caixa ou acento vira o nome que já existe ("busca" → "Busca").
function padronizarFuncionalidades(D) {
  const nomes = new Map();
  for (const x of [...D.regras, ...D.duvidas]) {
    if (!Array.isArray(x.funcionalidades) || x.funcionalidades.some((f) => typeof f !== 'string')) continue;
    x.funcionalidades = [...new Set(x.funcionalidades.map((f) => f.trim().replace(/\s+/g, ' ')).filter(Boolean).map((f) => {
      const k = semAcento(f);
      if (!nomes.has(k)) nomes.set(k, f);
      return nomes.get(k);
    }))];
  }
}
function funcionalidades(D) {
  const n = new Map();
  for (const x of D.regras) for (const f of lista(x.funcionalidades)) n.set(f, (n.get(f) || 0) + 1);
  for (const x of D.duvidas) for (const f of lista(x.funcionalidades)) if (!n.has(f)) n.set(f, 0);
  const sem = D.regras.filter((r) => r.status !== 'Obsoleta' && !lista(r.funcionalidades).length).map((r) => r.id);
  return { nomes: [...n].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR')).map(([f, q]) => `${f} (${q})`), sem };
}
function avisarSemFuncionalidade(D) {
  const { sem } = funcionalidades(D);
  if (sem.length) console.log(`AVISO: ${sem.length} regra(s) sem funcionalidade: ${sem.join(', ')}. Elas não aparecem no filtro por funcionalidade. Proponha a classificação ao QA.`);
}
function gravar([arq]) {
  exigirProjeto();
  if (!arq) falhar('Informe o arquivo de entrada, ex.: qa/.painel-entrada.json');
  const cam = path.resolve(RAIZ, arq);
  let entrada;
  try { entrada = JSON.parse(fs.readFileSync(cam, 'utf8').replace(/^﻿/, '')); } catch (e) { falhar(`Entrada inválida (${e.message}). NADA foi gravado.`); }
  comTrava(() => {
    const D = carregar();
    const feito = aplicar(D, entrada);
    if (!feito.length) { console.log('Nenhuma mudança.'); return; }
    if (SIMULAR) {
      const er = validar(D);
      if (er.length) falhar('A gravação seria recusada:\n- ' + er.join('\n- '));
      console.log('SIMULAÇÃO (nada gravado):');
    } else { salvar(D); montarPainel(D); }
    console.log(feito.join('\n'));
    console.log(contagem(D));
  });
  if (!SIMULAR && /^\.painel-.*\.json$/.test(path.basename(cam)) && path.dirname(cam) === QA) fs.unlinkSync(cam);
}

// ---------- PDF atualizado pelo PO ----------
const DOCS = path.join(QA, 'documentos');
const ehPdf = (b) => b.subarray(0, 5).toString('latin1') === '%PDF-';
const agora = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const nomePdf = (t) => (semAcento(path.basename(t.replace(/\\/g, '/'))).replace(/\.[a-z0-9]{2,5}$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'documento') + '.pdf';
// Lê o arquivo exportado pelo PO, salva os PDFs e mostra só as respostas (o arquivo é grande demais para o agente ler).
function receber([arq]) {
  exigirProjeto();
  if (!arq) falhar('Informe o arquivo .json exportado pelo PO.');
  let j;
  try { j = JSON.parse(fs.readFileSync(path.resolve(RAIZ, arq), 'utf8').replace(/^﻿/, '')); } catch (e) { falhar(`Arquivo inválido (${e.message}). Nada foi gravado.`); }
  if (j?.tipo !== 'atualizacoes-regras') falhar('Este arquivo não é de atualizações de regras. Se for de respostas das dúvidas, use o modo 6.');
  const D = carregar();
  console.log(`Respondido por: ${j.respondidoPor || '—'} em ${j.data || '—'}`);
  for (const r of lista(j.respostas)) {
    const a = D.atualizacoes.find((x) => x.id === r.id);
    console.log(a ? `${a.id} [${a.status}] ${a.regra} (${a.documento}): ${r.decisao || 'sem resposta'}${r.texto ? ' — ' + r.texto : ''}` : `DESCONHECIDO ${r.id}: não existe no painel`);
  }
  for (const d of lista(j.documentos)) {
    if (!D.atualizacoes.some((a) => a.documento === d.documento)) { console.log(`IGNORADO: o documento "${d.documento}" não está em nenhuma atualização.`); continue; }
    const pdf = Buffer.from(String(d.pdf || ''), 'base64');
    if (!ehPdf(pdf)) { console.log(`IGNORADO: o anexo "${d.arquivo}" não é um PDF.`); continue; }
    const dest = path.join(DOCS, 'recebidos', `${agora()}-${nomePdf(d.documento)}`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, pdf);
    console.log(`PDF de "${d.documento}" salvo em: ${path.relative(RAIZ, dest).replace(/\\/g, '/')}`);
  }
  if (!lista(j.documentos).length) console.log('Nenhum PDF anexado.');
}
// Troca o PDF antigo pelo novo e conclui as atualizações. Só aceita quando todas as do documento foram atendidas.
function trocarPdf([documento, novo]) {
  exigirProjeto();
  if (!documento || !novo) falhar('Use: trocar-pdf "<documento, igual ao do painel>" "<pdf novo>"');
  const cam = path.resolve(RAIZ, novo);
  if (!fs.existsSync(cam)) falhar(`PDF novo não encontrado: ${cam}`);
  const bytes = fs.readFileSync(cam);
  if (!ehPdf(bytes)) falhar('O arquivo novo não é um PDF. Nada foi trocado.');
  comTrava(() => {
    const D = carregar(), do_ = D.atualizacoes.filter((a) => a.documento === documento), pend = do_.filter((a) => a.status === 'Pendente'), ok = do_.filter((a) => a.status === 'Atendida');
    if (pend.length) falhar(`Ainda há atualização pendente neste documento: ${pend.map((a) => a.id).join(', ')}. Nada foi trocado.`);
    if (!ok.length) falhar(`Nenhuma atualização atendida para "${documento}". Nada foi trocado.`);
    const antigo = path.resolve(RAIZ, documento), rel = path.relative(RAIZ, antigo), dentro = rel && !rel.startsWith('..') && !path.isAbsolute(rel);
    const tem = dentro && fs.existsSync(antigo) && fs.statSync(antigo).isFile();
    if (tem && antigo === cam) falhar('O PDF novo e o antigo são o mesmo arquivo. Nada foi trocado.');
    const alvo = tem ? antigo.replace(/\.[^.\\/]+$/, '') + '.pdf' : path.join(DOCS, nomePdf(documento));
    const sai = [...new Set([tem ? antigo : null, fs.existsSync(alvo) ? alvo : null].filter(Boolean))], hist = path.join(QA, 'historico', 'documentos');
    const relp = (p) => path.relative(RAIZ, p).replace(/\\/g, '/');
    console.log(SIMULAR ? 'SIMULAÇÃO (nada gravado):' : 'PDF trocado:');
    for (const s of sai) console.log(`Antigo: ${relp(s)} → qa/historico/documentos/`);
    if (!sai.length) console.log(`Antigo: não encontrado no projeto ("${documento}")`);
    console.log(`Novo: ${relp(cam)} → ${relp(alvo)}`);
    console.log(`Concluídas: ${ok.map((a) => a.id).join(', ')}`);
    if (SIMULAR) return;
    const tmp = `${alvo}.${process.pid}.tmp`;
    fs.mkdirSync(path.dirname(alvo), { recursive: true });
    fs.writeFileSync(tmp, bytes);
    for (const a of ok) { a.status = 'Concluída'; delete a.faltou; }
    for (const a of D.atualizacoes) if (a.documento === documento) a.documento = relp(alvo);
    const er = validar(D);
    if (er.length) { fs.unlinkSync(tmp); falhar('Nada foi trocado:\n- ' + er.join('\n- ')); }
    for (const s of sai) { fs.mkdirSync(hist, { recursive: true }); fs.renameSync(s, path.join(hist, `${agora()}-${path.basename(s)}`)); }
    fs.renameSync(tmp, alvo);
    salvar(D);
    montarPainel(D);
    if (path.dirname(cam) === path.join(DOCS, 'recebidos')) fs.unlinkSync(cam);
  });
}

// ---------- personalização (cores e logo) ----------
function montarLogo(D) {
  const arq = path.join(QA, 'logo.svg');
  if (!D.tema?.logo && !fs.existsSync(arq)) fs.copyFileSync(path.join(MODELOS, 'logo.svg'), arq);
}
function corRGB(t) {
  const s = t.trim(), h = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i), r = s.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  if (h) { const x = h[1].length === 3 ? [...h[1]].map((c) => c + c) : h[1].match(/../g); return x.map((c) => parseInt(c, 16)); }
  if (r && r.slice(1).every((n) => +n <= 255)) return r.slice(1).map(Number);
  return falhar(`Cor inválida: "${t}". Use HEX (ex.: #1E1E1E) ou RGB com números de 0 a 255 (ex.: rgb(30, 30, 30)). NADA foi gravado.`);
}
function contraste(a, b) {
  const l = (c) => { const [r, g, z] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * z; };
  const [x, y] = [l(a), l(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
function tipoImagem(b) {
  const a = b.subarray(0, 12).toString('latin1');
  if (a.startsWith('\x89PNG')) return 'png';
  if (a.startsWith('\xff\xd8\xff')) return 'jpg';
  if (a.startsWith('GIF8')) return 'gif';
  if (a.startsWith('RIFF') && a.endsWith('WEBP')) return 'webp';
  return /^(?:<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|\s)*<svg[\s>]/i.test(b.toString('utf8').replace(/^\uFEFF/, '')) ? 'svg' : null;
}
function personalizar() {
  exigirProjeto();
  const pedido = [OP_FUNDO, OP_TEXTO, OP_CAIXAS, OP_LOGO, OP_RESTAURAR];
  if (RESTO.length || pedido.includes(undefined) || pedido.every((x) => x === null)) falhar('Use: personalizar [--fundo "<cor>"] [--texto "<cor>"] [--caixas "<cor>"] [--logo "<arquivo>"] [--restaurar cores|logo]. Ponha cada valor entre aspas. NADA foi gravado.');
  if (OP_RESTAURAR && !['cores', 'logo'].includes(OP_RESTAURAR)) falhar('--restaurar aceita "cores" ou "logo". NADA foi gravado.');
  for (const c of [OP_FUNDO, OP_TEXTO, OP_CAIXAS]) if (c !== null) corRGB(c);
  let img = null, ext = null;
  if (OP_LOGO !== null) {
    const cam = path.resolve(RAIZ, OP_LOGO);
    if (!fs.existsSync(cam) || !fs.statSync(cam).isFile()) falhar(`Imagem não encontrada: ${cam}. NADA foi gravado.`);
    if (fs.statSync(cam).size > 2 * 1024 * 1024) falhar('A imagem tem mais de 2 MB. NADA foi gravado.');
    img = fs.readFileSync(cam);
    ext = tipoImagem(img);
    if (!ext) falhar('O arquivo não é uma imagem PNG, JPG, GIF, WebP ou SVG. NADA foi gravado.');
  }
  comTrava(() => {
    const D = carregar(), antes = { ...D.tema }, t = { ...D.tema };
    if (OP_RESTAURAR === 'cores') { delete t.fundo; delete t.texto; delete t.caixas; }
    if (OP_FUNDO !== null) t.fundo = OP_FUNDO.trim();
    if (OP_TEXTO !== null) t.texto = OP_TEXTO.trim();
    if (OP_CAIXAS !== null) t.caixas = OP_CAIXAS.trim();
    if (OP_RESTAURAR === 'logo') delete t.logo;
    if (img) t.logo = `qa/logo.${ext}`;
    const trocaLogo = img || OP_RESTAURAR === 'logo';
    if (!SIMULAR) {
      if (trocaLogo) {
        const dest = path.join(QA, 'historico', 'logo-anterior');
        for (const f of fs.readdirSync(QA).filter((x) => /^logo\.(svg|png|jpg|gif|webp)$/.test(x))) {
          fs.mkdirSync(dest, { recursive: true });
          fs.renameSync(path.join(QA, f), path.join(dest, `${new Date().toISOString().replace(/[:.]/g, '-')}-${f}`));
        }
        if (img) fs.writeFileSync(path.join(RAIZ, t.logo), img);
      }
      D.tema = t;
      salvar(D);
      montarPainel(D);
    } else console.log('SIMULAÇÃO (nada gravado):');
    console.log(`Fundo: ${antes.fundo || '(original)'} → ${t.fundo || '(original)'}`);
    console.log(`Texto: ${antes.texto || '(original)'} → ${t.texto || '(original)'}`);
    console.log(`Caixas: ${antes.caixas || '(original)'} → ${t.caixas || '(original)'}`);
    console.log(`Logo: ${antes.logo || '(câmera provisória)'} → ${img ? `${t.logo} (imagem nova)` : t.logo || '(câmera provisória)'}`);
    const c = t.texto ? contraste(corRGB(t.fundo || '#f6f7f9'), corRGB(t.texto)) : 21;
    if (t.texto && contraste(corRGB(t.caixas || '#fff'), corRGB(t.texto)) < 4.5) console.log('AVISO: a cor do texto não dá boa leitura sobre as caixas. Dentro delas o painel usa um texto legível automático; a cor escolhida vale fora delas.');
    if (c < 4.5) console.log(`AVISO: contraste baixo entre fundo e texto (${c.toFixed(1)}:1; o recomendado é 4.5:1 ou mais). O texto pode ficar difícil de ler.`);
  });
}

// ---------- documento-guia ----------
function montarGuia() {
  const pasta = path.join(PLUGIN, 'skills');
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ags = fs.readdirSync(pasta).sort((a, b) => (b === 'analise-regras') - (a === 'analise-regras') || a.localeCompare(b)).flatMap((s) => {
    const f = path.join(pasta, s, 'SKILL.md');
    const m = fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^> Sub-agente: *(.+?) *\| *(.+?)\s*$/m);
    return m ? [`        <tr><th scope="row">${esc(m[1])}<br><code>/agentes-qa:${esc(s)}</code></th><td>${esc(m[2])}</td></tr>`] : [];
  });
  return { n: ags.length, html: fs.readFileSync(path.join(MODELOS, 'guia.html'), 'utf8').split('%%SUBAGENTES%%').join(ags.join('\n')).split('%%PROJETO%%').join(esc(nomeProjeto())) };
}
// No iniciar: só refaz um guia que este plugin criou e que ficou desatualizado. Projeto sem guia continua sem.
function atualizarGuia() {
  const arq = path.join(RAIZ, 'guia-qa.html');
  if (!fs.existsSync(arq)) return;
  const antes = fs.readFileSync(arq, 'utf8');
  if (!antes.includes('name="agentes-qa-guia"')) return;
  const { html } = montarGuia();
  if (antes === html) return;
  gravarAtomico(arq, html);
  console.log(`Guia atualizado: ${arq}`);
}
function guia() {
  exigirProjeto();
  const arq = path.join(RAIZ, 'guia-qa.html'), { n, html } = montarGuia();
  const antes = fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : null;
  if (antes === html) return console.log('Guia em dia: guia-qa.html');
  if (antes !== null && !antes.includes('name="agentes-qa-guia"')) falhar('Já existe um guia-qa.html na raiz que não foi criado por este plugin. Ele não foi alterado.');
  const acao = antes === null ? 'criado' : 'atualizado';
  if (SIMULAR) return console.log(`SIMULAÇÃO (nada gravado): guia-qa.html seria ${acao}.`);
  gravarAtomico(arq, html);
  console.log(`Guia ${acao}: ${arq} (${n} sub-agentes)`);
}

// ---------- migração dos .md antigos (molde v7 e anteriores) ----------
const limpo = (t) => t.replace(/^﻿/, '').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
function partes(md) {
  const p = limpo(md).split(/^## +/m), sec = {};
  p.slice(1).forEach((b) => {
    const i = b.indexOf('\n'), nome = (i < 0 ? b : b.slice(0, i)).trim(), corpo = i < 0 ? '' : b.slice(i + 1).trim();
    sec[nome] = sec[nome] ? sec[nome] + '\n' + corpo : corpo;
  });
  return { topo: p[0], sec };
}
function campo(topo, rot) { const m = topo.match(new RegExp(`(?:^- |\\| *)${rot}: *([^\\n]*?)(?= \\| |\\n|$)`, 'm')); return m ? m[1].trim() : ''; }
function tabelas(t) {
  const r = [];
  let cab = null;
  for (const l of t.split('\n')) {
    if (!l.trim().startsWith('|')) { cab = null; continue; }
    const c = l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((x) => x.trim().replace(/\\\|/g, '|'));
    if (!cab) { cab = c; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    r.push({ cab, c });
  }
  return r;
}
const itensLista = (t) => (t || '').split('\n').map((l) => l.replace(/^\s*(?:[-*]|\d+\.)\s+/, '').trim()).filter((l) => l && !/^\(?nenhum[a]?\.?\)?$/i.test(l) && l !== '...' && l !== '-');
function notasDe(sec, usadas) { return Object.entries(sec).filter(([k, v]) => !usadas.includes(k) && itensLista(v).length).map(([k, v]) => `${k}:\n${v}`).join('\n\n'); }
function limparVazios(o) { for (const k of Object.keys(o)) if (o[k] === '' || o[k] === undefined || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; return o; }
function enumDe(nome, k, v) { return COLECOES[nome].enums[k].find((x) => semAcento(x) === semAcento(v || '')); }

function lerRegra(md, arq) {
  const { topo, sec } = partes(md);
  const id = path.basename(arq).match(/^RN-\d+/i)[0].toUpperCase();
  const titulo = (topo.match(/^# +(.+)$/m)?.[1] || id).replace(/^RN-\d+\s*[—–:-]\s*/i, '').trim();
  const historico = itensLista(sec['Histórico']).map((l) => {
    const m = l.match(/^v(\d+) \(([^)]+)\): *(.*?)(?: — fonte: *(.*))?$/);
    return m ? limparVazios({ versao: +m[1], data: m[2], mudanca: m[3], fonte: m[4] || '' }) : { mudanca: l };
  });
  const conhecidos = ['Versão:', 'Status:', 'Fonte:', 'Ref. do cliente:', 'Relacionadas:'];
  const extras = topo.split('\n').filter((l) => l.trim() && !/^# /.test(l) && !conhecidos.some((c) => l.includes(c))).join('\n').trim();
  return limparVazios({
    id, titulo, versao: parseInt(campo(topo, 'Versão'), 10) || 1, status: campo(topo, 'Status') || 'Rascunho', fonte: campo(topo, 'Fonte') || '—',
    refCliente: campo(topo, 'Ref\\. do cliente') || '—', relacionadas: campo(topo, 'Relacionadas').split(/[,;]/).map((s) => s.trim()).filter((s) => s && s !== '—'),
    descricao: sec['Descrição'] || '—', condicoes: sec['Condições e resultados'],
    atualizadaEm: historico.map((h) => h.data).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '')).sort().at(-1), historico,
    notas: [extras, notasDe(sec, ['Descrição', 'Condições e resultados', 'Histórico'])].filter(Boolean).join('\n\n'),
  });
}
function lerRefinamento(md, arq) {
  const { topo, sec } = partes(md);
  const base = path.basename(arq, '.md'), m = base.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
  if (!m) falhar('nome fora do padrão AAAA-MM-DD-assunto.md');
  const linhas = (nome, ks) => tabelas(sec[nome] || '').map(({ c }) => Object.fromEntries(ks.map((k, i) => [k, i === ks.length - 1 ? c.slice(i).join(' | ') : c[i] || ''])));
  const usadas = ['Decisões', 'Pendências (não decidido)', 'Dúvidas respondidas', 'Conflitos com decisões anteriores'];
  return limparVazios({
    id: `REF ${base}`, tipo: 'Refinamento', data: m[1],
    assunto: (topo.match(/^# +Refinamento\s*[—–-]\s*(.+?)(?:\s*[—–-]\s*\d{4}-\d{2}-\d{2})?\s*$/m)?.[1] || m[2]).trim(),
    origem: campo(topo, 'Origem do registro'), participantes: campo(topo, 'Participantes').split(';').map((s) => s.trim()).filter(Boolean),
    decisoes: linhas(usadas[0], ['id', 'decisao', 'regras', 'historias', 'quem']), pendencias: linhas(usadas[1], ['id', 'assunto', 'responsavel', 'obs']),
    respondidas: linhas(usadas[2], ['id', 'resposta', 'quem']), conflitos: itensLista(sec[usadas[3]]), notas: notasDe(sec, usadas),
  });
}
function lerBug(md, arq) {
  const { topo, sec } = partes(md);
  const id = path.basename(arq).match(/^BUG-\d+/i)[0].toUpperCase();
  const [sev, ...cs] = campo(topo, 'Severidade').split(' — '), [pri, ...cp] = campo(topo, 'Prioridade').split(' — ');
  const amb = sec['Ambiente e evidências'] || '';
  return limparVazios({
    id, data: campo(topo, 'Data') || hoje(), titulo: (topo.match(/^# +(.+)$/m)?.[1] || id).replace(/^BUG-\d+\s*[—–:-]\s*/i, ''),
    status: enumDe('bugs', 'status', campo(topo, 'Status')) || 'Rascunho', board: campo(topo, 'ID no board'),
    severidade: enumDe('bugs', 'severidade', sev) || '—', criterioSeveridade: cs.join(' — '), prioridade: enumDe('bugs', 'prioridade', pri) || '—', criterioPrioridade: cp.join(' — '),
    origem: campo(topo, 'Origem'), regra: campo(topo, 'Regra'), historia: campo(topo, 'História/CA'), duplicados: campo(topo, 'Possíveis duplicados conferidos'),
    passos: itensLista(sec['Passos para reproduzir']), atual: sec['Resultado atual'] || '—', esperado: sec['Resultado esperado'] || '—',
    ambiente: campo(amb, 'Ambiente'), evidencias: campo(amb, 'Evidências'), cenario: sec['Cenário de regressão'],
    historico: itensLista(sec['Histórico']).map((l) => { const m = l.match(/^(\d{4}-\d{2}-\d{2}): *(.*)$/); return m ? { data: m[1], texto: m[2] } : { texto: l }; }),
    notas: notasDe(sec, ['Passos para reproduzir', 'Resultado atual', 'Resultado esperado', 'Ambiente e evidências', 'Cenário de regressão', 'Histórico']),
  });
}
function lerDuvidas(md) {
  const det = {}, avisos = [], an = path.join(QA, 'analises');
  if (fs.existsSync(an)) for (const f of fs.readdirSync(an).filter((x) => x.endsWith('.md')).sort()) {
    for (const { cab, c } of tabelas(limpo(fs.readFileSync(path.join(an, f), 'utf8')))) {
      if (cab[0] === '#' && cab[1] === 'Tipo') det[c[0].replace(/^#/, '')] = { tipo: c[1], onde: c[3], achado: c[4] };
    }
  }
  const COL = { '#': 'id', ID: 'id', Data: 'data', Prioridade: 'prioridade', 'Regra/História': 'origem', Pergunta: 'pergunta', 'Para quem': 'paraQuem', Status: 'status', 'Resposta/Decisão': 'resposta' };
  const itens = tabelas(limpo(md)).map(({ cab, c }) => {
    const x = {}, sobra = [];
    c.forEach((v, i) => { const k = COL[cab[i]]; if (k) x[k] = v; else if (v) sobra.push(`${cab[i] || 'coluna extra'}: ${v}`); });
    x.id = (x.id || '').replace(/^#/, '');
    const d = det[x.id] || {}, statusOrig = x.status;
    x.status = enumDe('duvidas', 'status', x.status);
    x.prioridade = enumDe('duvidas', 'prioridade', x.prioridade);
    if (!x.status) { avisos.push(`dúvida #${x.id}: status "${statusOrig || ''}" não reconhecido; ficou Aberta`); x.status = 'Aberta'; if (statusOrig) sobra.push(`Status original: ${statusOrig}`); }
    x.tipo = enumDe('duvidas', 'tipo', d.tipo) || '—';
    if (!x.prioridade) { x.prioridade = x.tipo === 'Conflito' ? 'Alta' : '—'; avisos.push(`dúvida #${x.id}: sem prioridade; ficou "${x.prioridade}"`); }
    if (x.tipo === 'Conflito' && x.prioridade !== 'Alta') { avisos.push(`dúvida #${x.id}: conflito com prioridade ${x.prioridade}; passou para Alta`); x.prioridade = 'Alta'; }
    if (x.status !== 'Aberta' && !x.resposta) { x.resposta = '(sem registro da resposta no arquivo antigo)'; avisos.push(`dúvida #${x.id}: ${x.status} sem resposta registrada`); }
    return limparVazios({ ...x, data: x.data || hoje(), origem: x.origem || '—', onde: d.onde || x.origem, achado: [d.achado, ...sobra].filter(Boolean).join('\n') || '—', pergunta: x.pergunta || '—' });
  });
  return { itens, avisos };
}
function palavrasPerdidas(md, itens) {
  const norm = (t) => semAcento(t).match(/[\p{L}\p{N}]{3,}/gu) || [];
  const tem = new Set(norm(JSON.stringify(itens).replace(/\\[nt]/g, ' ')));
  const rotulos = new Set(norm('Versão Status Fonte Ref do cliente Relacionadas Descrição Condições e resultados Dúvidas abertas Histórico Refinamento Referência REF Origem do registro Participantes Decisões Só entra aqui o que ficou claro que foi DECIDIDO Opinião sugestão ou ficou de avaliar vai para Pendências Decisão Regras afetadas Histórias Quem decidiu não Assunto Responsável Observação duvidas md Resposta respondeu Conflitos com decisões anteriores nenhum nenhuma Data no board Severidade Prioridade Regra História Possíveis duplicados conferidos Passos reproduzir Resultado atual esperado Ambiente evidências Cenário de regressão Pergunta'));
  return [...new Set(norm(limpo(md)))].filter((p) => !tem.has(p) && !rotulos.has(p));
}
function migrar() {
  exigirProjeto();
  comTrava(() => {
    const D = fs.existsSync(DADOS) ? carregar() : vazio();
    const ok = [], problemas = [], avisos = [];
    let novos = 0;
    for (const rel of antigos()) {
      const md = fs.readFileSync(path.join(RAIZ, rel), 'utf8');
      const col = rel.startsWith('qa/regras') ? 'regras' : rel.startsWith('qa/refin') ? 'refinamentos' : rel.startsWith('qa/bugs') ? 'bugs' : 'duvidas';
      try {
        let itens;
        if (col === 'duvidas') { const r = lerDuvidas(md); itens = r.itens; avisos.push(...r.avisos); } else itens = [{ regras: lerRegra, refinamentos: lerRefinamento, bugs: lerBug }[col](md, rel)];
        const perdidas = palavrasPerdidas(md, itens);
        if (perdidas.length) avisos.push(`${rel}: confira; palavras do arquivo que não entraram no painel: ${perdidas.slice(0, 15).join(', ')}`);
        const entram = itens.filter((it) => !D[col].some((x) => x.id === it.id));
        const teste = vazio();
        teste[col] = entram;
        const er = validar(teste).filter((e) => !e.includes('não existe no painel'));
        if (er.length) falhar(er.join('; '));
        D[col].push(...entram);
        novos += entram.length;
        ok.push(rel);
      } catch (e) { problemas.push(`${rel}: ${e.message}`); }
    }
    const ids = new Set(NOMES.flatMap((c) => D[c].map((x) => x.id)));
    for (const d of D.duvidas) for (const ref of d.origem.match(/\b(?:RN|BUG)-\d{3,}\b|\b(?:REF|PROT) \d{4}-\d{2}-\d{2}-[\p{L}\p{N}-]+/gu) || []) {
      if (!ids.has(ref)) { avisos.push(`dúvida #${d.id}: a origem cita ${ref}, que não existe na base`); d.origem = d.origem.replace(ref, `${ref.replace(/[- ]/, '‑')} (não cadastrada)`); }
    }
    if (SIMULAR) {
      const er = validar(D);
      if (er.length) problemas.push(...er);
    } else {
      if (novos || !fs.existsSync(DADOS)) salvar(D);
      montarPainel(D);
    }
    console.log(`${SIMULAR ? 'SIMULAÇÃO (nada gravado): ' : ''}${ok.length} arquivos lidos, ${novos} itens novos no painel.`);
    console.log(contagem(D));
    if (avisos.length) console.log('AVISOS:\n- ' + avisos.join('\n- '));
    if (problemas.length) console.log('NÃO IMPORTADOS (ficam onde estão):\n- ' + problemas.join('\n- '));
    if (MOVER && !SIMULAR) {
      const dest = path.join(QA, 'historico', 'antes-do-painel'), mover = [...ok];
      for (const pasta of ['regras', 'bugs']) {
        const rel = `qa/${pasta}/_indice.md`;
        if (fs.existsSync(path.join(RAIZ, rel)) && !problemas.some((p) => p.startsWith(`qa/${pasta}/`))) mover.push(rel);
      }
      let m = 0;
      for (const rel of mover) {
        const para = path.join(dest, rel.slice(3));
        if (fs.existsSync(para)) { console.log(`Não movido (já existe no destino): ${rel}`); continue; }
        fs.mkdirSync(path.dirname(para), { recursive: true });
        fs.renameSync(path.join(RAIZ, rel), para);
        m++;
      }
      for (const p of ['regras', 'refinamentos', 'bugs']) { try { fs.rmdirSync(path.join(QA, p)); } catch { /* não vazia ou ausente */ } }
      console.log(`${m} arquivos movidos para qa/historico/antes-do-painel/ (nada apagado).`);
    }
  });
}

const COMANDOS = { iniciar, ler: () => ler(RESTO), buscar: () => buscar(RESTO), gravar: () => gravar(RESTO), receber: () => receber(RESTO), 'trocar-pdf': () => trocarPdf(RESTO), personalizar, guia, migrar, validar: () => { carregar(); console.log('qa/dados.js válido.'); } };
try {
  if (!COMANDOS[CMD]) falhar(`Comandos: ${Object.keys(COMANDOS).join(', ')}. Opções: --projeto <pasta>, --simular, --mover.`);
  COMANDOS[CMD]();
} catch (e) {
  console.error(e instanceof Erro ? 'ERRO: ' + e.message : e);
  process.exit(1);
}
