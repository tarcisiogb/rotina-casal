// ===================== UTILITÁRIOS GLOBAIS (topo, antes de tudo) =====================
function pad2(n) { n = Number(n); return n < 10 ? '0' + n : '' + n; }

function fmtDate(iso) {
  if (!iso) return '—';
  var p = iso.split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}
function fmtDateShort(iso) {
  if (!iso) return '—';
  var p = iso.split('-');
  return p[2] + '/' + p[1];
}
function fmtMes(iso) {
  var meses = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  var p = iso.split('-');
  return meses[Number(p[1]) - 1] + '/' + p[0];
}
function hojeISO() {
  var d = new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function agoraHora() {
  var d = new Date();
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function diffDias(iso1, iso2) {
  var d1 = new Date(iso1 + 'T00:00:00');
  var d2 = new Date(iso2 + 'T00:00:00');
  return Math.round((d2 - d1) / 86400000);
}
function horaParaMin(hhmm) {
  if (!hhmm) return null;
  var p = hhmm.split(':');
  return Number(p[0]) * 60 + Number(p[1]);
}
function calcDuracaoAtividade(inicio, fim) {
  var a = horaParaMin(inicio);
  var b = horaParaMin(fim);
  if (a === null || b === null) return null;
  var dur = b - a;
  if (dur < 0) dur += 24 * 60;
  return dur;
}
function duracaoTreino(reg) {
  if (reg.duracaoMin) return reg.duracaoMin;
  return calcDuracaoAtividade(reg.inicio, reg.fim);
}
function minParaHoras(min) {
  if (min === null || min === undefined) return '—';
  var totalMin = Math.round(min);
  var h = Math.floor(totalMin / 60);
  var m = totalMin % 60;
  return h + 'h' + pad2(m);
}
function media(arr) {
  if (!arr || arr.length === 0) return null;
  var soma = 0;
  for (var i = 0; i < arr.length; i++) soma += arr[i];
  return soma / arr.length;
}
function fmt1(n) {
  if (n === null || n === undefined || isNaN(n)) return '—';
  return Math.round(n * 10) / 10;
}
function uid() { return Date.now() + Math.floor(Math.random() * 1000); }

// ===================== UTILITÁRIOS DE CORPO/MEDIDAS =====================
function calcIMC(peso, alturaCm) {
  if (!peso || !alturaCm) return null;
  var alturaM = alturaCm / 100;
  return peso / (alturaM * alturaM);
}
function calcRCQ(cintura, quadril) {
  if (!cintura || !quadril) return null;
  return cintura / quadril;
}
var DATA_NASCIMENTO = { tarcisio: '1986-04-24', aline: '1986-02-16' };
function calcularIdade(quem) {
  var nasc = DATA_NASCIMENTO[quem];
  if (!nasc) return null;
  var hoje = new Date();
  var nascD = new Date(nasc + 'T00:00:00');
  var idade = hoje.getFullYear() - nascD.getFullYear();
  var m = hoje.getMonth() - nascD.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nascD.getDate())) idade--;
  return idade;
}
function classificarIMC(imc, quem) {
  if (imc === null) return '';
  var idade = calcularIdade(quem);
  var tetoNormal = (idade !== null && idade >= 65) ? 27 : 24.9;
  if (imc < 18.5) return 'Abaixo do peso';
  if (imc <= tetoNormal) return 'Peso normal';
  if (imc < 30) return 'Sobrepeso';
  return 'Obesidade';
}
function classificarRCQ(rcq, quem) {
  if (rcq === null) return '';
  var limite = quem === 'aline' ? 0.85 : 0.90; // referência OMS: mulheres 0.85 / homens 0.90
  return rcq <= limite ? 'Risco baixo' : 'Risco aumentado';
}
function calcRCEst(cintura, alturaCm) {
  if (!cintura || !alturaCm) return null;
  return cintura / alturaCm;
}
function classificarRCEst(rcest, quem) {
  if (rcest === null) return '';
  var idade = calcularIdade(quem);
  var limite = (idade !== null && idade >= 50) ? 0.6 : 0.5;
  return rcest < limite ? 'Baixo risco' : 'Risco aumentado';
}

// Gera um gráfico de linha simples em SVG (sem dependências externas)
function renderGraficoLinha(pontos, corLinha, formatador) {
  if (!pontos || pontos.length < 2) return '<div class="li-sub">Registre pelo menos 2 medições para ver o gráfico.</div>';
  var fmt = formatador || fmt1;
  var W = 320, H = 140, PAD = 24, PAD_DATA = 18;
  var valores = [];
  for (var i = 0; i < pontos.length; i++) valores.push(pontos[i].y);
  var min = Math.min.apply(null, valores), max = Math.max.apply(null, valores);
  if (min === max) { min -= 1; max += 1; }
  var passoX = (W - PAD * 2) / (pontos.length - 1);
  var coords = [];
  for (var j = 0; j < pontos.length; j++) {
    var x = PAD + passoX * j;
    var y = H - PAD - ((pontos[j].y - min) / (max - min)) * (H - PAD * 2);
    coords.push(x + ',' + y);
  }
  var svg = '<svg viewBox="0 0 ' + W + ' ' + (H + PAD_DATA) + '" style="width:100%;height:auto;background:var(--bg);border-radius:10px;">';
  svg += '<polyline points="' + coords.join(' ') + '" fill="none" stroke="' + corLinha + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  for (var k = 0; k < coords.length; k++) {
    var xy = coords[k].split(',');
    svg += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="3.5" fill="' + corLinha + '"/>';
  }
  svg += '<text x="' + PAD + '" y="14" font-size="11" fill="var(--muted)">' + fmt(max) + '</text>';
  svg += '<text x="' + PAD + '" y="' + (H - 10) + '" font-size="11" fill="var(--muted)">' + fmt(min) + '</text>';
  svg += '<text x="' + PAD + '" y="' + (H + 14) + '" font-size="10" fill="var(--muted)" text-anchor="start">' + fmtDateShort(pontos[0].x) + '</text>';
  svg += '<text x="' + (W - PAD) + '" y="' + (H + 14) + '" font-size="10" fill="var(--muted)" text-anchor="end">' + fmtDateShort(pontos[pontos.length - 1].x) + '</text>';
  svg += '</svg>';
  return svg;
}

// Redimensiona/comprime a imagem no navegador antes do upload (mantém o Storage gratuito por muito mais tempo)
function comprimirImagem(file, callback) {
  var reader = new FileReader();
  reader.onload = function (e) {
    var img = new Image();
    img.onload = function () {
      var maxLado = 1000;
      var w = img.width, h = img.height;
      if (w > h && w > maxLado) { h = Math.round(h * (maxLado / w)); w = maxLado; }
      else if (h > maxLado) { w = Math.round(w * (maxLado / h)); h = maxLado; }
      var canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(function (blob) { callback(blob); }, 'image/jpeg', 0.8);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Fase do ciclo — calculada com base no registro mais recente de ciclo cuja data <= dataISO
function ciclosOrdenados(ciclos) {
  return ciclos.slice().sort(function (a, b) { return a.dataInicio < b.dataInicio ? -1 : 1; });
}

function addDias(iso, n) {
  var d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

// Duração média do ciclo com base nos intervalos entre inícios de menstruação já registrados
function estimarDuracaoMedia(ciclos) {
  var ord = ciclosOrdenados(ciclos);
  var ds = [];
  for (var i = 0; i < ord.length - 1; i++) {
    var d = diffDias(ord[i].dataInicio, ord[i + 1].dataInicio);
    if (d > 0 && d < 90) ds.push(d);
  }
  return ds.length ? Math.round(media(ds)) : 28;
}

// Duração média da menstruação com base nos ciclos que já têm data de término registrada
function estimarDuracaoMenstruacao(ciclos) {
  var ds = [];
  for (var i = 0; i < ciclos.length; i++) {
    var c = ciclos[i];
    if (c.dataFim) {
      var d = diffDias(c.dataInicio, c.dataFim) + 1;
      if (d > 0 && d < 15) ds.push(d);
    }
  }
  return ds.length ? Math.round(media(ds)) : 5;
}

// Informações de um ciclo específico: duração real (se já há próximo ciclo registrado) ou estimada
function infoCiclo(reg, ciclos) {
  var ord = ciclosOrdenados(ciclos);
  var idx = -1;
  for (var i = 0; i < ord.length; i++) if (ord[i].id === reg.id) { idx = i; break; }
  var duracaoReal, estimado = false;
  if (idx > -1 && idx < ord.length - 1) {
    duracaoReal = diffDias(reg.dataInicio, ord[idx + 1].dataInicio);
  } else {
    duracaoReal = estimarDuracaoMedia(ciclos);
    estimado = true;
  }
  var menstruacaoDias = reg.dataFim ? diffDias(reg.dataInicio, reg.dataFim) + 1 : estimarDuracaoMenstruacao(ciclos);
  return { duracaoReal: duracaoReal, estimado: estimado, menstruacaoDias: menstruacaoDias, menstruacaoEstimada: !reg.dataFim };
}

function calcFaseCiclo(dataISO, ciclos, paraBadge) {
  if (!ciclos || ciclos.length === 0) return null;
  var ord = ciclosOrdenados(ciclos);
  var idx = -1;
  for (var i = 0; i < ord.length; i++) if (ord[i].dataInicio <= dataISO) idx = i;
  if (idx === -1) return null;
  var c = ord[idx];
  var info = infoCiclo(c, ciclos);
  var duracao = info.duracaoReal;
  var menstruacaoDias = info.menstruacaoDias;
  if (paraBadge && c.dataFim) menstruacaoDias = Math.max(menstruacaoDias - 1, 0);
  var dia = diffDias(c.dataInicio, dataISO) + 1;
  if (dia > duracao) dia = ((dia - 1) % duracao) + 1;
  // Ancora clínica: ovulação ocorre ~14 dias antes do próximo período (fase lútea é relativamente fixa)
  var ovulacaoDia = duracao - 14;
  var limMenstruacao = menstruacaoDias;
  var limFertil = Math.max(ovulacaoDia, limMenstruacao); // fim da janela fértil = dia da ovulação
  var inicioFertil = Math.max(limFertil - 5, limMenstruacao); // fértil = 5 dias antes da ovulação + o dia dela
  var limFolicular = Math.max(inicioFertil - 1, limMenstruacao);
  var inicioTpm = Math.max(duracao - 6, limFertil); // TPM = última semana (7 dias) antes do próximo período
  var limLutea = Math.max(inicioTpm - 1, limFertil);
  var fase, cor, emoji;
  if (dia <= limMenstruacao) { fase = 'Menstruação'; cor = '#FECDD3'; emoji = '🔴'; }
  else if (dia <= limFolicular) { fase = 'Folicular'; cor = '#D1FAE5'; emoji = '🌱'; }
  else if (dia <= limFertil) { fase = 'Fértil'; cor = '#FEF9C3'; emoji = '⭐'; }
  else if (dia <= limLutea) { fase = 'Lútea'; cor = '#DCC7F5'; emoji = '🌙'; }
  else { fase = 'TPM'; cor = '#FFCC99'; emoji = '😤'; }
  return { fase: fase, cor: cor, emoji: emoji, dia: dia, duracao: duracao, duracaoEstimada: info.estimado, menstruacaoDias: menstruacaoDias, dataInicioCiclo: c.dataInicio, dataFimCiclo: c.dataFim || null };
}

function esc(s) {
  if (s === null || s === undefined) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ===================== SELEÇÃO GENÉRICA (pills / quem) =====================
window._sel = {}; // guarda seleções ativas de forms abertos
window._editId = {};      // guarda {quem, id} do registro em edição, por módulo
window._editBuffer = {};  // guarda valores dos campos de texto/data/hora em edição, por módulo

function pillOn(grupo, valor) {
  if (window._sel[grupo] === undefined && /Quem$/.test(grupo) && window._userQuem) window._sel[grupo] = window._userQuem;
  return (window._sel[grupo] === valor) ? ' on' : '';
}
function pillMultiOn(grupo, valor) {
  var arr = window._sel[grupo];
  return (arr && arr.indexOf(valor) > -1) ? ' on' : '';
}
function eb(modulo, campo, padrao) {
  var buf = window._editBuffer[modulo];
  if (buf && buf[campo] !== undefined && buf[campo] !== null) return buf[campo];
  return padrao === undefined ? '' : padrao;
}

// ===================== MODAL GENÉRICO DE DATA/HORA (evita bug do widget nativo perto do header sticky) =====================
window._valoresPendentes = {};
window._modalCampoId = null;
window._modalCampoCallback = null;

function abrirModalCampo(campoId, tipo, valorAtual, titulo, callbackNome) {
  window._modalCampoId = campoId;
  window._modalCampoCallback = callbackNome;
  var input = document.getElementById('modalCampoInput');
  input.type = tipo;
  input.value = valorAtual || '';
  document.getElementById('modalCampoTitulo').textContent = titulo;
  var btnAgora = document.getElementById('modalCampoAgoraBtn');
  if (tipo === 'time') btnAgora.textContent = 'Usar horário atual';
  else if (tipo === 'date') btnAgora.textContent = 'Usar hoje';
  else btnAgora.textContent = 'Usar agora';
  abrirModal('modal-campo');
}

function preencherAgoraModalCampo() {
  var input = document.getElementById('modalCampoInput');
  var tipo = input.type;
  var val;
  if (tipo === 'time') val = agoraHora();
  else if (tipo === 'date') val = hojeISO();
  else if (tipo === 'datetime-local') val = hojeISO() + 'T' + agoraHora();
  else return;
  input.value = val;
  sincronizarValorModalCampo(input);
  confirmarModalCampo();
}
window.preencherAgoraModalCampo = preencherAgoraModalCampo;
window.abrirModalCampo = abrirModalCampo;

function sincronizarValorModalCampo(el) {
  if (window._modalCampoId) window._valoresPendentes[window._modalCampoId] = el.value;
}
window.sincronizarValorModalCampo = sincronizarValorModalCampo;

window._camposTemp = window._camposTemp || {};
function capturarTodosCamposVisiveis() {
  var els = document.querySelectorAll('input[type="text"], input[type="number"], input:not([type]), textarea');
  for (var i = 0; i < els.length; i++) if (els[i].id) window._camposTemp[els[i].id] = els[i].value;
}
window.capturarTodosCamposVisiveis = capturarTodosCamposVisiveis;
function valorCampo(id, padrao) {
  if (window._camposTemp[id] !== undefined) return window._camposTemp[id];
  return padrao === undefined ? '' : padrao;
}
window.valorCampo = valorCampo;

function confirmarModalCampo() {
  var val = document.getElementById('modalCampoInput').value;
  window._valoresPendentes[window._modalCampoId] = val;
  fecharModal('modal-campo');
  capturarTodosCamposVisiveis();
  if (window._modalCampoId.indexOf('periodo_') === 0) {
    var partes = window._modalCampoId.split('_');
    var sufixo = partes[partes.length - 1];
    var key = partes.slice(1, partes.length - 1).join('_');
    var p = getPeriodo(key);
    if (sufixo === 'de') p.de = val;
    if (sufixo === 'ate') p.ate = val;
    if (MAPA_RERENDER[key]) MAPA_RERENDER[key]();
    return;
  }
  if (window._modalCampoCallback && window[window._modalCampoCallback]) window[window._modalCampoCallback]();
}
window.confirmarModalCampo = confirmarModalCampo;

function fecharModalCampo() {
  fecharModal('modal-campo');
}
window.fecharModalCampo = fecharModalCampo;

function valorPendente(campoId, padrao) {
  if (window._valoresPendentes[campoId] !== undefined) return window._valoresPendentes[campoId];
  return padrao === undefined ? '' : padrao;
}

function formatarValorCampo(tipo, valor) {
  if (!valor) return 'Toque para selecionar';
  if (tipo === 'time') return valor;
  if (tipo === 'date') {
    var p = valor.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  if (tipo === 'datetime-local') {
    var partes = valor.split('T');
    var p2 = partes[0].split('-');
    return p2[2] + '/' + p2[1] + '/' + p2[0] + ' às ' + (partes[1] || '');
  }
  return valor;
}

function campoModalHtml(campoId, tipo, valorAtual, titulo, callbackNome) {
  var texto = formatarValorCampo(tipo, valorAtual);
  return '<button type="button" class="input" style="text-align:left;background:#fff;cursor:pointer;-webkit-appearance:none;appearance:none;display:block;width:100%;box-sizing:border-box;" onclick="abrirModalCampo(\'' + campoId + '\',\'' + tipo + '\',\'' + (valorAtual || '') + '\',\'' + titulo + '\',\'' + callbackNome + '\')">' + texto + '</button>';
}

function limparValoresPendentes(campos) {
  for (var i = 0; i < campos.length; i++) delete window._valoresPendentes[campos[i]];
}

function cancelarEdicao(modulo) {
  window._editId[modulo] = null;
  window._editBuffer[modulo] = null;
  window._sel = {};
  window._camposTemp = {};
  if (modulo === 'treino') window._treinoCamposTemp = {};
  if (MAPA_RERENDER_MODULO[modulo]) MAPA_RERENDER_MODULO[modulo]();
  fecharModal('modal-form-' + modulo);
}
window.cancelarEdicao = cancelarEdicao;
var MAPA_RERENDER_MODULO = {};

function selectSingle(grupo, valor, el) {
  window._sel[grupo] = valor;
  var pais = el.parentElement;
  var botoes = pais.children;
  for (var i = 0; i < botoes.length; i++) {
    botoes[i].classList.remove('on');
  }
  el.classList.add('on');
}
window.selectSingle = selectSingle;

function selectMulti(grupo, valor, el) {
  if (!window._sel[grupo]) window._sel[grupo] = [];
  var arr = window._sel[grupo];
  var idx = arr.indexOf(valor);
  if (idx > -1) { arr.splice(idx, 1); el.classList.remove('on'); }
  else { arr.push(valor); el.classList.add('on'); }
}
window.selectMulti = selectMulti;

// ===================== FILTRO DE PERÍODO POR BLOCO (genérico, reutilizável) =====================
window._periodos = {};

function getPeriodo(key) {
  if (!window._periodos[key]) window._periodos[key] = { tipo: 'mes', de: null, ate: null };
  return window._periodos[key];
}

var MAPA_RERENDER = {};
function registrarRerender(key, fn) { MAPA_RERENDER[key] = fn; }

function setPeriodoBloco(key, tipo) {
  var p = getPeriodo(key);
  p.tipo = tipo;
  if (MAPA_RERENDER[key]) MAPA_RERENDER[key]();
}
window.setPeriodoBloco = setPeriodoBloco;

function renderPeriodoPicker(key) {
  var p = getPeriodo(key);
  var opcoes = [['semana', 'Semana'], ['mes', 'Mês'], ['tudo', 'Tudo'], ['custom', 'Personalizado']];
  var html = '<div class="period-pick">';
  for (var i = 0; i < opcoes.length; i++) {
    var v = opcoes[i][0], l = opcoes[i][1];
    html += '<button type="button" class="' + (p.tipo === v ? 'on' : '') + '" onclick="setPeriodoBloco(\'' + key + '\',\'' + v + '\')">' + l + '</button>';
  }
  html += '</div>';
  if (p.tipo === 'custom') {
    html += '<div class="field"><label>De</label>' + campoModalHtml('periodo_' + key + '_de', 'date', valorPendente('periodo_' + key + '_de', p.de), 'Período — de', '') + '</div>';
    html += '<div class="field"><label>Até</label>' + campoModalHtml('periodo_' + key + '_ate', 'date', valorPendente('periodo_' + key + '_ate', p.ate), 'Período — até', '') + '</div>';
  }
  return html;
}

function dataNoPeriodo(iso, key) {
  var p = getPeriodo(key);
  if (!iso) return false;
  if (p.tipo === 'tudo') return true;
  var hoje = hojeISO();
  if (p.tipo === 'semana') { var d = diffDias(iso, hoje); return d >= 0 && d <= 7; }
  if (p.tipo === 'mes') { var d2 = diffDias(iso, hoje); return d2 >= 0 && d2 <= 31; }
  if (p.tipo === 'custom') {
    if (!p.de || !p.ate) return true;
    return iso >= p.de && iso <= p.ate;
  }
  return true;
}

function filtrarPeriodo(arr, campoData, key) {
  var out = [];
  for (var i = 0; i < arr.length; i++) if (dataNoPeriodo(arr[i][campoData], key)) out.push(arr[i]);
  return out;
}
var MODULOS_COM_REGISTRO = ['treino', 'corpo', 'intimidade', 'saude', 'ciclo', 'alcool', 'biblia'];

// ===================== PROTEÇÃO CONTRA GESTO DE "VOLTAR" DO NAVEGADOR FECHANDO OS POPUPS =====================
// No iPhone, arrastar da borda da tela pra voltar pode navegar a página inteira e fechar todos os popups sem querer.
// Isso "prende" o botão/gesto de voltar: se algum popup estiver aberto, ele só fecha o popup em vez de sair da página.
var ORDEM_MODAIS_PARA_VOLTAR = ['modal-campo', 'modal-remedio', 'modal-foto', 'modal-referencia'];
MODULOS_COM_REGISTRO.forEach(function (m) { ORDEM_MODAIS_PARA_VOLTAR.push('modal-form-' + m); });

function inicializarProtecaoVoltar() {
  if (typeof history === 'undefined' || !history.pushState) return;
  history.pushState({ rotinaCasalTrap: true }, '', location.href);
  window.addEventListener('popstate', function () {
    var fechouAlgum = false;
    for (var i = 0; i < ORDEM_MODAIS_PARA_VOLTAR.length; i++) {
      if (modalEstaAberto(ORDEM_MODAIS_PARA_VOLTAR[i])) { fecharModal(ORDEM_MODAIS_PARA_VOLTAR[i]); fechouAlgum = true; break; }
    }
    history.pushState({ rotinaCasalTrap: true }, '', location.href);
  });
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  inicializarProtecaoVoltar();
}

function tab(nome, el) {
  var secs = document.querySelectorAll('.sec');
  for (var i = 0; i < secs.length; i++) secs[i].classList.remove('on');
  document.getElementById('sec-' + nome).classList.add('on');
  var tabs = document.querySelectorAll('.tab');
  for (var j = 0; j < tabs.length; j++) tabs[j].classList.remove('on');
  el.classList.add('on');
  window._abaAtual = nome;
  if (nome === 'inicio') renderInicio();
  var fab = document.getElementById('fabRegistrar');
  if (fab) fab.style.display = MODULOS_COM_REGISTRO.indexOf(nome) > -1 ? 'block' : 'none';
}
window.tab = tab;

function fecharModal(id) { var el = document.getElementById(id); if (el) el.classList.remove('on'); }
window.fecharModal = fecharModal;

function abrirFotoAmpliada(url) {
  document.getElementById('modalFotoImg').src = url;
  abrirModal('modal-foto');
}
window.abrirFotoAmpliada = abrirFotoAmpliada;
function abrirModal(id) { document.getElementById(id).classList.add('on'); }
window.abrirModal = abrirModal;

function modalEstaAberto(id) {
  var el = document.getElementById(id);
  return !!(el && el.classList.contains('on'));
}
window.modalEstaAberto = modalEstaAberto;

function mostrarToast(msg) {
  var t = document.getElementById('toastMsg');
  if (!t) return;
  t.textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(window._toastTimeout);
  window._toastTimeout = setTimeout(function () {
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(20px)';
  }, 1600);
}
window.mostrarToast = mostrarToast;

function abrirModalRegistroAtual() {
  var modulo = window._abaAtual;
  if (!modulo) return;
  abrirModal('modal-form-' + modulo);
}
window.abrirModalRegistroAtual = abrirModalRegistroAtual;

// ===================== RENDER DISPATCHER =====================

// ===================== TRATAMENTOS CONTÍNUOS =====================
var HORARIOS_TRAT = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00', '00:00'];

function nomeQuem(k) { return k === 'aline' ? 'Aline' : 'Tarcísio'; }
function tratamentosAtivos() {
  var r = [], l = window.ST.tratamentos.lista;
  for (var i = 0; i < l.length; i++) if (l[i].ativo !== false) r.push(l[i]);
  return r;
}
function tomadaDe(tratId, data, horario) {
  var t = window.ST.tratamentos.tomadas;
  for (var i = 0; i < t.length; i++) if (t[i].tratId === tratId && t[i].data === data && t[i].horario === horario) return t[i];
  return null;
}
function diaBR(iso) { if (!iso) return ''; var p = iso.split('-'); return p[2] + '/' + p[1]; }
function tratVigente(t, data) { return (!t.inicio || t.inicio <= data) && (!t.fim || t.fim >= data); }
function horariosTratLista(extra) {
  var r = HORARIOS_TRAT.slice();
  for (var i = 0; i < (extra || []).length; i++) if (r.indexOf(extra[i]) < 0) r.push(extra[i]);
  r.sort();
  return r;
}
function minutosAgora() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function horaParaMinTrat(h) { var p = h.split(':'); return Number(p[0]) * 60 + Number(p[1]); }

function renderTratamentosCard() {
  var lista = window.ST.tratamentos.lista;
  var html = '<div class="card"><div class="card-title">💊 Tratamentos contínuos</div>';
  if (lista.length === 0) html += '<div class="li-sub">Nenhum cadastrado. Cadastre os remédios de uso contínuo para ver as doses do dia no Início.</div>';
  for (var i = 0; i < lista.length; i++) {
    var t = lista[i];
    var ativo = t.ativo !== false;
    html += '<div class="list-item"><div><div class="li-main">' + (ativo ? '' : '⏸ ') + esc(t.nome) + ' · ' + nomeQuem(t.quem) + '</div>';
    html += '<div class="li-sub">' + (t.dose ? esc(t.dose) + ' · ' : '') + (t.horarios && t.horarios.length ? t.horarios.join(', ') : 'sem horário') + ' · ' + (t.controlar ? '✅ controla "tomei"' : 'sem controle') + (ativo ? '' : ' · pausado') + '</div>';
    var per = '';
    if (t.inicio || t.fim) {
      var hj = hojeISO();
      per = '📅 ' + (t.inicio ? 'de ' + diaBR(t.inicio) + ' ' : '') + (t.fim ? 'até ' + diaBR(t.fim) : '');
      if (t.fim && t.fim < hj) per += ' · encerrado';
      else if (t.inicio && t.inicio > hj) per += ' · ainda não começou';
    }
    if (per) html += '<div class="li-sub">' + per + '</div>';
    html += '</div>';
    html += '<div class="li-actions"><button onclick="alternarTratamento(' + t.id + ')">' + (ativo ? '⏸' : '▶️') + '</button><button onclick="editarTratamento(' + t.id + ')">✏️</button><button onclick="excluirTratamento(' + t.id + ')">🗑</button></div></div>';
  }
  if (!temReceitaAline()) html += '<button class="btn btn-ghost" style="margin-top:10px;" onclick="importarReceitaAline()">📄 Importar receita da Aline (início 07/12)</button>';
  html += '<button class="btn btn-ghost" style="margin-top:10px;" onclick="novoTratamento()">+ Novo tratamento contínuo</button></div>';
  return html;
}

function renderModalTratamento() {
  var ed = window._editId.trat;
  var html = '<div class="modal-bg" id="modal-trat"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-trat\')">✕</button><div class="card-title">💊 ' + (ed ? 'Editar tratamento' : 'Novo tratamento contínuo') + '</div>';
  html += '<div class="field"><div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('tratQuem', 'tarcisio') + '" onclick="selectSingle(\'tratQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('tratQuem', 'aline') + '" onclick="selectSingle(\'tratQuem\',\'aline\',this)">👩 Aline</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Remédio</label><input class="input" id="tratNome" value="' + esc(valorCampo('tratNome', eb('trat', 'nome'))) + '"></div>';
  html += '<div class="field"><label>Dose (opcional)</label><input class="input" id="tratDose" placeholder="Ex: 1 comprimido" value="' + esc(valorCampo('tratDose', eb('trat', 'dose'))) + '"></div>';
  html += '<div class="field"><label>Horários</label><div class="pill-row">';
  var hlist = horariosTratLista(window._sel.tratHorarios);
  for (var i = 0; i < hlist.length; i++) html += '<button type="button" class="tipo-pill' + pillMultiOn('tratHorarios', hlist[i]) + '" onclick="selectMulti(\'tratHorarios\',\'' + hlist[i] + '\',this)">' + hlist[i] + '</button>';
  html += '</div><div style="display:flex;gap:8px;margin-top:8px;"><input class="input" type="time" id="tratHoraExtra" style="flex:1;"><button type="button" class="btn btn-ghost" style="width:auto;" onclick="addHorarioTrat()">+ Outro horário</button></div></div>';
  html += '<div class="field"><label>Período (opcional)</label><div style="display:flex;gap:8px;"><div style="flex:1;"><small>Começa em</small><input class="input" type="date" id="tratInicio" value="' + esc(valorCampo('tratInicio', eb('trat', 'inicio'))) + '"></div><div style="flex:1;"><small>Termina em</small><input class="input" type="date" id="tratFim" value="' + esc(valorCampo('tratFim', eb('trat', 'fim'))) + '"></div></div></div>';
  if (window._sel.tratControlar === undefined) window._sel.tratControlar = 'sim';
  html += '<div class="field"><label>Registrar "tomei" e avisar se esquecer?</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('tratControlar', 'sim') + '" onclick="selectSingle(\'tratControlar\',\'sim\',this)">Sim, controlar</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('tratControlar', 'nao') + '" onclick="selectSingle(\'tratControlar\',\'nao\',this)">Não, só listar</button>';
  html += '</div></div>';
  html += '<button class="btn btn-primary" onclick="salvarTratamento()">' + (ed ? 'Salvar edição' : 'Salvar tratamento') + '</button></div></div>';
  return html;
}

var RECEITA_ALINE_HORARIOS = { quatro: ['06:00', '12:00', '18:00', '23:00'], dois: ['06:00', '18:00'], um: ['06:00'] };
// ajuste único (v2) dos horários da receita já importada: 06h/12h/18h/23h conforme a receita
function ajustarReceitaAline() {
  var l = window.ST.tratamentos.lista, mudou = false;
  for (var i = 0; i < l.length; i++) {
    var t = l[i];
    if (t.origem !== 'receita-aline-2026-12' || t.vHor === 2) continue;
    var n = t.nome;
    if (n.indexOf('Inzelm') === 0) t.horarios = (n.indexOf('fase 2') > -1) ? RECEITA_ALINE_HORARIOS.um.slice() : RECEITA_ALINE_HORARIOS.dois.slice();
    else if (n === 'Metronidazol' || n === 'Tetraciclina') t.horarios = RECEITA_ALINE_HORARIOS.quatro.slice();
    else if (n.indexOf('Subcitrato') === 0) t.horarios = RECEITA_ALINE_HORARIOS.dois.slice();
    else if (n === 'Probiatop') t.horarios = RECEITA_ALINE_HORARIOS.um.slice();
    t.vHor = 2; mudou = true;
  }
  if (mudou) window.saveState();
}
function temReceitaAline() {
  var l = window.ST.tratamentos.lista;
  for (var i = 0; i < l.length; i++) if (l[i].origem === 'receita-aline-2026-12') return true;
  return false;
}
function importarReceitaAline() {
  if (temReceitaAline()) return;
  var quatro = RECEITA_ALINE_HORARIOS.quatro;
  var itens = [
    { nome: 'Inzelm (vonoprazana) — fase 1', dose: '20 mg · 1 comprimido', h: ['06:00', '18:00'], i: '2026-12-07', f: '2026-12-16' },
    { nome: 'Inzelm (vonoprazana) — fase 2', dose: '20 mg · 1 comprimido', h: ['06:00'], i: '2026-12-17', f: '2027-01-05' },
    { nome: 'Metronidazol', dose: '400 mg · 1 comprimido', h: quatro, i: '2026-12-07', f: '2026-12-16' },
    { nome: 'Tetraciclina', dose: '500 mg · 1 cápsula', h: quatro, i: '2026-12-07', f: '2026-12-16' },
    { nome: 'Subcitrato de bismuto', dose: '240 mg · 1 cápsula', h: ['06:00', '18:00'], i: '2026-12-07', f: '2026-12-16' },
    { nome: 'Probiatop', dose: '1 comprimido', h: ['06:00'], i: '2026-12-07', f: '2027-01-05' }
  ];
  for (var k = 0; k < itens.length; k++) {
    var x = itens[k];
    window.ST.tratamentos.lista.push({ id: uid() + k, quem: 'aline', nome: x.nome, dose: x.dose, horarios: x.h, controlar: true, inicio: x.i, fim: x.f, ativo: true, criadoEm: hojeISO(), origem: 'receita-aline-2026-12', vHor: 2 });
  }
  window.saveState(); renderSaude(); renderInicio();
  mostrarToast('Receita da Aline importada ✅');
}
window.importarReceitaAline = importarReceitaAline;

function addHorarioTrat() {
  var v = (document.getElementById('tratHoraExtra').value || '').trim();
  if (!v) { alert('Escolha o horário'); return; }
  if (!window._sel.tratHorarios) window._sel.tratHorarios = [];
  if (window._sel.tratHorarios.indexOf(v) < 0) window._sel.tratHorarios.push(v);
  capturarTodosCamposVisiveis();
  renderSaude();
  abrirModal('modal-trat');
}
window.addHorarioTrat = addHorarioTrat;

function novoTratamento() {
  window._editId.trat = null; window._editBuffer.trat = null;
  window._sel = {}; window._camposTemp = {};
  renderSaude();
  abrirModal('modal-trat');
}
window.novoTratamento = novoTratamento;

function editarTratamento(id) {
  var l = window.ST.tratamentos.lista, t = null;
  for (var i = 0; i < l.length; i++) if (l[i].id === id) t = l[i];
  if (!t) return;
  window._camposTemp = {};
  window._sel = { tratQuem: t.quem, tratHorarios: (t.horarios || []).slice(), tratControlar: t.controlar ? 'sim' : 'nao' };
  window._editId.trat = { id: id };
  window._editBuffer.trat = { nome: t.nome, dose: t.dose, inicio: t.inicio || '', fim: t.fim || '' };
  renderSaude();
  abrirModal('modal-trat');
}
window.editarTratamento = editarTratamento;

function salvarTratamento() {
  var quem = window._sel.tratQuem;
  var nome = (document.getElementById('tratNome').value || '').trim();
  var horarios = (window._sel.tratHorarios || []).slice().sort();
  var controlar = window._sel.tratControlar !== 'nao';
  if (!quem) { alert('Selecione quem toma'); return; }
  if (!nome) { alert('Preencha o nome do remédio'); return; }
  if (controlar && horarios.length === 0) { alert('Escolha ao menos um horário para controlar o "tomei"'); return; }
  var inicio = document.getElementById('tratInicio').value || '';
  var fim = document.getElementById('tratFim').value || '';
  if (inicio && fim && fim < inicio) { alert('A data final é anterior à inicial'); return; }
  var ed = window._editId.trat;
  var l = window.ST.tratamentos.lista;
  var antigo = null;
  if (ed) for (var i = 0; i < l.length; i++) if (l[i].id === ed.id) antigo = l[i];
  var reg = { id: ed ? ed.id : uid(), quem: quem, nome: nome, dose: document.getElementById('tratDose').value || '', horarios: horarios, controlar: controlar, inicio: inicio, fim: fim, ativo: antigo ? antigo.ativo !== false : true, criadoEm: antigo ? antigo.criadoEm : hojeISO() };
  if (antigo) l.splice(l.indexOf(antigo), 1);
  l.push(reg);
  window._editId.trat = null; window._editBuffer.trat = null; window._sel = {}; window._camposTemp = {};
  window.saveState();
  renderSaude(); renderInicio();
  fecharModal('modal-trat');
  mostrarToast('Tratamento salvo ✅');
}
window.salvarTratamento = salvarTratamento;

function alternarTratamento(id) {
  var l = window.ST.tratamentos.lista;
  for (var i = 0; i < l.length; i++) if (l[i].id === id) l[i].ativo = (l[i].ativo === false);
  window.saveState(); renderSaude(); renderInicio();
}
window.alternarTratamento = alternarTratamento;

function excluirTratamento(id) {
  if (!confirm('Excluir este tratamento e o histórico de "tomei" dele?')) return;
  var l = window.ST.tratamentos.lista;
  for (var i = 0; i < l.length; i++) if (l[i].id === id) { l.splice(i, 1); break; }
  window.ST.tratamentos.tomadas = window.ST.tratamentos.tomadas.filter(function (x) { return x.tratId !== id; });
  window.saveState(); renderSaude(); renderInicio();
}
window.excluirTratamento = excluirTratamento;

function marcarTomei(tratId, horario) {
  var hoje = hojeISO();
  var ja = tomadaDe(tratId, hoje, horario);
  if (ja) {
    if (!confirm('Desfazer o registro de "tomei"?')) return;
    var t = window.ST.tratamentos.tomadas;
    t.splice(t.indexOf(ja), 1);
  } else {
    window.ST.tratamentos.tomadas.push({ id: uid(), tratId: tratId, data: hoje, horario: horario, hora: agoraHora(), por: window._userName || null });
  }
  window.saveState();
  renderInicio();
}
window.marcarTomei = marcarTomei;

// Doses de hoje dos tratamentos controlados: [{trat, horario, tomada, atrasada}]
function dosesDeHoje(filtroQuem) {
  var hoje = hojeISO(), agora = minutosAgora(), tol = ALERTAS_CFG.remedioTolerancia;
  var r = [], ativos = tratamentosAtivos();
  for (var i = 0; i < ativos.length; i++) {
    var t = ativos[i];
    if (!t.controlar || (t.criadoEm && t.criadoEm > hoje) || !tratVigente(t, hoje)) continue;
    if (filtroQuem && t.quem !== filtroQuem) continue;
    for (var h = 0; h < (t.horarios || []).length; h++) {
      var hr = t.horarios[h];
      var tomada = tomadaDe(t.id, hoje, hr);
      r.push({ trat: t, horario: hr, tomada: tomada, atrasada: !tomada && agora > horaParaMinTrat(hr) + tol });
    }
  }
  r.sort(function (a, b) { return a.horario < b.horario ? -1 : (a.horario > b.horario ? 1 : 0); });
  return r;
}


// ===================== FOLHA DE REMÉDIOS (grade dia x dose, igual à folha impressa) =====================
window._folha = { quem: null, pag: null };
function trataveisDe(quem) {
  var r = [], l = window.ST.tratamentos.lista;
  for (var i = 0; i < l.length; i++) if (l[i].quem === quem && l[i].ativo !== false && l[i].controlar && (l[i].horarios || []).length) r.push(l[i]);
  r.sort(function (a, b) { return (a.inicio || '') < (b.inicio || '') ? -1 : ((a.inicio || '') > (b.inicio || '') ? 1 : 0); });
  return r;
}
function addDiasISO(iso, n) {
  var p = iso.split('-'), d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function diaSemanaBR(iso) {
  var p = iso.split('-'), d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  return ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()] + ' ' + p[2] + '/' + p[1];
}
function nomeCurto(n) { return String(n).replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s*—.*$/, '').trim().split(' ')[0]; }

function folhaToggle(tratId, data, horario) {
  var hoje = hojeISO();
  if (data > hoje) { mostrarToast('Ainda não chegou esse dia'); return; }
  var ja = tomadaDe(tratId, data, horario);
  if (ja) {
    if (!confirm('Desfazer o registro de "tomei"?')) return;
    var t = window.ST.tratamentos.tomadas; t.splice(t.indexOf(ja), 1);
  } else {
    var reg = { id: uid(), tratId: tratId, data: data, horario: horario, hora: (data === hoje ? agoraHora() : horario), por: window._userName || null };
    if (data !== hoje) reg.retro = true;
    window.ST.tratamentos.tomadas.push(reg);
  }
  window.saveState();
  renderInicio();
}
window.folhaToggle = folhaToggle;
function folhaQuem(q) { window._folha.quem = q; window._folha.pag = null; renderInicio(); }
window.folhaQuem = folhaQuem;
function folhaPag(p) { window._folha.pag = p; renderInicio(); }
window.folhaPag = folhaPag;

function renderFolhaCard(quemPadrao) {
  var tem = { tarcisio: trataveisDe('tarcisio').length > 0, aline: trataveisDe('aline').length > 0 };
  if (!tem.tarcisio && !tem.aline) return '';
  var quem = window._folha.quem;
  if (!quem || !tem[quem]) quem = (quemPadrao && tem[quemPadrao]) ? quemPadrao : (tem.aline ? 'aline' : 'tarcisio');
  var trs = trataveisDe(quem), hoje = hojeISO();
  var ini = null, fim = null;
  for (var i = 0; i < trs.length; i++) {
    var a = trs[i].inicio || trs[i].criadoEm || hoje, b = trs[i].fim || addDiasISO(a, 9);
    if (ini === null || a < ini) ini = a;
    if (fim === null || b > fim) fim = b;
  }
  var total = diffDias(ini, fim) + 1; if (total < 1) total = 1;
  var porPag = 10, npag = Math.ceil(total / porPag);
  var pag = window._folha.pag;
  if (pag === null || pag === undefined) { var d0 = diffDias(ini, hoje); pag = d0 < 0 ? 0 : Math.min(npag - 1, Math.floor(d0 / porPag)); }
  if (pag < 0) pag = 0; if (pag > npag - 1) pag = npag - 1;
  var dias = [];
  for (var k = 0; k < porPag; k++) { var di = pag * porPag + k; if (di < total) dias.push(addDiasISO(ini, di)); }
  // colunas: (tratamento, horário) apenas dos tratamentos que existem em algum dia da página
  var cols = [], grupos = [];
  for (var t = 0; t < trs.length; t++) {
    var vig = false;
    for (var q = 0; q < dias.length; q++) if (tratVigente(trs[t], dias[q])) vig = true;
    if (!vig) continue;
    var hs = (trs[t].horarios || []).slice().sort();
    grupos.push({ nome: nomeCurto(trs[t].nome), n: hs.length });
    for (var h = 0; h < hs.length; h++) cols.push({ t: trs[t], h: hs[h] });
  }
  var html = '<div class="card"><div class="card-title">📋 Folha de remédios · ' + nomeQuem(quem) + '</div>';
  if (tem.tarcisio && tem.aline) {
    html += '<div class="pill-row" style="margin-bottom:6px;">';
    html += '<button type="button" class="tipo-pill' + (quem === 'tarcisio' ? ' on' : '') + '" onclick="folhaQuem(\'tarcisio\')">👨 Tarcísio</button>';
    html += '<button type="button" class="tipo-pill' + (quem === 'aline' ? ' on' : '') + '" onclick="folhaQuem(\'aline\')">👩 Aline</button></div>';
  }
  html += '<div class="li-sub">Toque na caixinha ao tomar. Para dias passados, marca no horário da receita.</div>';
  if (npag > 1) {
    html += '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 2px;">';
    html += '<button class="btn btn-ghost" style="width:auto;padding:6px 12px;"' + (pag === 0 ? ' disabled' : ' onclick="folhaPag(' + (pag - 1) + ')"') + '>◀</button>';
    html += '<b style="font-size:12.5px;">' + diaBR(dias[0]) + ' a ' + diaBR(dias[dias.length - 1]) + '</b>';
    html += '<button class="btn btn-ghost" style="width:auto;padding:6px 12px;"' + (pag >= npag - 1 ? ' disabled' : ' onclick="folhaPag(' + (pag + 1) + ')"') + '>▶</button></div>';
  }
  html += '<div class="folha-wrap"><table class="folha"><thead><tr><th rowspan="2" class="f-dia" style="background:var(--primary-x);">Dia</th>';
  for (var g = 0; g < grupos.length; g++) html += '<th colspan="' + grupos[g].n + '">' + esc(grupos[g].nome) + '</th>';
  html += '</tr><tr>';
  for (var c = 0; c < cols.length; c++) html += '<th class="f-hr">' + cols[c].h.replace(':00', 'h') + '</th>';
  html += '</tr></thead><tbody>';
  var agoraM = minutosAgora();
  for (var r = 0; r < dias.length; r++) {
    var dia = dias[r];
    html += '<tr class="' + (dia === hoje ? 'f-hoje' : '') + '"><td class="f-dia">' + diaSemanaBR(dia) + '</td>';
    for (var cc = 0; cc < cols.length; cc++) {
      var T = cols[cc].t, H = cols[cc].h;
      if (!tratVigente(T, dia)) { html += '<td><button class="f-cel fora" disabled>—</button></td>'; continue; }
      var tom = tomadaDe(T.id, dia, H);
      var cls = 'f-cel', inner = '<span class="f-box">☐</span>';
      if (tom) { cls += ' ok'; inner = '<span class="f-box">☑</span><small>' + tom.hora + '</small>'; }
      else if (dia < hoje || (dia === hoje && agoraM > horaParaMinTrat(H) + ALERTAS_CFG.remedioTolerancia)) { cls += ' atraso'; }
      html += '<td><button class="' + cls + '" onclick="folhaToggle(' + T.id + ',\'' + dia + '\',\'' + H + '\')">' + inner + '</button></td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table></div></div>';
  return html;
}

function renderDosesHojeCard(filtroQuem) {
  var doses = dosesDeHoje(filtroQuem);
  if (doses.length === 0) return '';
  var html = '<div class="card"><div class="card-title">💊 Remédios de hoje</div>';
  for (var i = 0; i < doses.length; i++) {
    var d = doses[i];
    var cls = d.tomada ? 'dose-ok' : (d.atrasada ? 'dose-atraso' : 'dose-pend');
    html += '<div class="dose ' + cls + '" onclick="marcarTomei(' + d.trat.id + ',\'' + d.horario + '\')">';
    html += '<span class="dose-hr">' + d.horario + '</span><span class="dose-nome">' + esc(d.trat.nome) + ' <small>· ' + nomeQuem(d.trat.quem) + (d.trat.dose ? ' · ' + esc(d.trat.dose) : '') + '</small></span>';
    html += '<span class="dose-st">' + (d.tomada ? '✓ ' + (d.tomada.por ? esc(d.tomada.por.split(' ')[0]) + ' ' : '') + d.tomada.hora : (d.atrasada ? 'Atrasado' : 'Tomei?')) + '</span></div>';
  }
  html += '</div>';
  return html;
}

// ===================== INÍCIO (resumo + alertas) =====================
var ALERTAS_CFG = {
  treinoAviso: 3, treinoAlerta: 7,
  intimAviso: 7, intimAlerta: 14,
  bibliaAviso: 3, bibliaAlerta: 7,
  pesoAviso: 14, pesoAlerta: 30,
  remedioTolerancia: 60 // minutos após o horário antes de avisar
};

function ultimaDataDe(arr, campo) {
  var u = null;
  for (var i = 0; i < arr.length; i++) { var d = arr[i][campo || 'data']; if (d && (!u || d > u)) u = d; }
  return u;
}
function diasDesdeISO(iso) { return iso ? diffDias(iso, hojeISO()) : null; }
function textoDiasSem(n) { return n === 0 ? 'hoje' : (n === 1 ? 'há 1 dia' : 'há ' + n + ' dias'); }

function visaoInicio() {
  if (!window._userQuem) return 'casal';
  return window._visaoInicio || 'eu';
}
function setVisaoInicio(v) { window._visaoInicio = v; renderInicio(); }
window.setVisaoInicio = setVisaoInicio;

function montarAlertas(visao) {
  var A = [];
  var C = ALERTAS_CFG;
  var eu = visao === 'eu' ? window._userQuem : null;
  var pessoas = [{ k: 'tarcisio', n: 'Tarcísio', e: '👨' }, { k: 'aline', n: 'Aline', e: '👩' }];
  if (eu) pessoas = pessoas.filter(function (p) { return p.k === eu; });
  for (var i = 0; i < pessoas.length; i++) {
    var p = pessoas[i];
    var dT = diasDesdeISO(ultimaDataDe(window.ST[p.k].treinos));
    if (dT === null) A.push({ nivel: 'info', ico: '🏃', txt: p.n + ' ainda não registrou nenhum treino', ir: 'treino' });
    else if (dT >= C.treinoAviso) A.push({ nivel: dT >= C.treinoAlerta ? 'alerta' : 'aviso', ico: '🏃', txt: p.n + ': ' + dT + ' dias sem treinar', ir: 'treino', peso: dT });
    var arrP = window.ST.corpo[p.k] || [];
    var dP = diasDesdeISO(ultimaDataDe(arrP));
    if (dP !== null && dP >= C.pesoAviso) A.push({ nivel: dP >= C.pesoAlerta ? 'alerta' : 'aviso', ico: '📏', txt: p.n + ': ' + dP + ' dias sem se pesar', ir: 'corpo', peso: dP });
  }
  var dI = eu ? null : diasDesdeISO(ultimaDataDe(window.ST.intimidade.encontros));
  if (dI !== null && dI >= C.intimAviso) A.push({ nivel: dI >= C.intimAlerta ? 'alerta' : 'aviso', ico: '❤️', txt: dI + ' dias sem intimidade', ir: 'intimidade', peso: dI });
  var lei = window.ST.biblia.leituras;
  if (eu) lei = lei.filter(function (x) { return x.quem === eu || x.quem === 'juntos'; });
  var dB = diasDesdeISO(ultimaDataDe(lei));
  if (dB !== null && dB >= C.bibliaAviso) A.push({ nivel: dB >= C.bibliaAlerta ? 'alerta' : 'aviso', ico: '📖', txt: dB + ' dias sem leitura da Bíblia', ir: 'biblia', peso: dB });
  var doses = dosesDeHoje(eu), agoraM = minutosAgora();
  for (var dz = 0; dz < doses.length; dz++) {
    var dd0 = doses[dz];
    if (dd0.tomada) continue;
    var difM = horaParaMinTrat(dd0.horario) - agoraM;
    var quemN = nomeQuem(dd0.trat.quem);
    var clk = 'marcarTomei(' + dd0.trat.id + ',\'' + dd0.horario + '\')';
    if (dd0.atrasada) {
      var atr = -difM, atrTxt = atr >= 60 ? Math.floor(atr / 60) + 'h' + (atr % 60 ? pad2(atr % 60) : '') : atr + ' min';
      A.push({ nivel: 'alerta', ico: '💊', txt: quemN + ': tomar ' + dd0.trat.nome + ' (era às ' + dd0.horario + ', atrasado há ' + atrTxt + ') — toque ao tomar', clk: clk, peso: 1000 + atr });
    } else if (difM <= 60) {
      var quando = difM > 0 ? 'às ' + dd0.horario + ' (em ' + difM + ' min)' : 'agora (' + dd0.horario + ')';
      A.push({ nivel: 'aviso', ico: '💊', txt: quemN + ': tomar ' + dd0.trat.nome + ' ' + quando + ' — toque ao tomar', clk: clk, peso: 900 - difM });
    }
  }
  var ord = { alerta: 0, aviso: 1, info: 2 };
  A.sort(function (a, b) { return (ord[a.nivel] - ord[b.nivel]) || ((b.peso || 0) - (a.peso || 0)); });
  return A;
}


function renderPushCard() {
  return '<div class="card" id="pushCard"><div class="card-title">🔔 Avisos neste aparelho</div><div id="pushCardCorpo" class="li-sub">Verificando…</div></div>';
}
function atualizarPushCard() {
  var el = document.getElementById('pushCardCorpo');
  if (!el || !window.pushStatus) return;
  window.pushStatus().then(function (st) {
    var e = document.getElementById('pushCardCorpo');
    if (!e) return;
    if (st === 'ativo') e.innerHTML = '✅ Ativado. Você recebe push (e e-mail) quando um remédio seu não for registrado.';
    else if (st === 'negado') e.innerHTML = 'Notificações bloqueadas neste aparelho. Libere nas configurações do navegador/iPhone e recarregue.';
    else if (st === 'nao-suportado') e.innerHTML = 'Push indisponível aqui. No iPhone, abra no Safari → Compartilhar → <b>Adicionar à Tela de Início</b> e abra o app por lá. Você continua recebendo o aviso por e-mail.';
    else e.innerHTML = 'Receba um aviso no celular quando um remédio seu não for registrado.<br><button class="btn btn-primary" style="margin-top:10px;" onclick="ativarAvisosPush()">Ativar avisos neste aparelho</button>';
  });
}

function renderInicio() {
  var el = document.getElementById('sec-inicio');
  if (!el) return;
  var hoje = hojeISO();
  var html = '';
  var visao = visaoInicio();
  var eu = visao === 'eu' ? window._userQuem : null;
  if (window._userQuem) {
    html += '<div class="pill-row" style="margin-bottom:10px;">';
    html += '<button type="button" class="tipo-pill' + (visao === 'eu' ? ' on' : '') + '" onclick="setVisaoInicio(\'eu\')">' + (window._userQuem === 'aline' ? '👩 Meus números' : '👨 Meus números') + '</button>';
    html += '<button type="button" class="tipo-pill' + (visao === 'casal' ? ' on' : '') + '" onclick="setVisaoInicio(\'casal\')">👫 Casal</button></div>';
  }
  var alertas = montarAlertas(visao);
  html += '<div class="card"><div class="card-title">🔔 Alertas' + (eu ? ' · ' + nomeQuem(eu) : '') + '</div>';
  if (alertas.length === 0) html += '<div class="li-sub">Tudo em dia por aqui ✅</div>';
  for (var i = 0; i < alertas.length; i++) {
    var a = alertas[i];
    html += '<div class="alerta alerta-' + a.nivel + '" onclick="' + (a.clk ? a.clk : 'tab(\'' + a.ir + '\', document.querySelector(\'[data-tab=' + a.ir + ']\'))') + '"><span class="alerta-ico">' + a.ico + '</span><span>' + a.txt + '</span></div>';
  }
  html += '</div>';

  html += renderDosesHojeCard(eu);
  html += renderFolhaCard(eu);

  // Semana (últimos 7 dias)
  function noPeriodo(arr) { var n = 0; for (var q = 0; q < arr.length; q++) { var d = diffDias(arr[q].data, hoje); if (d >= 0 && d < 7) n++; } return n; }
  var treT = noPeriodo(window.ST.tarcisio.treinos), treA = noPeriodo(window.ST.aline.treinos);
  var intim = noPeriodo(window.ST.intimidade.encontros);
  var bib = noPeriodo(eu ? window.ST.biblia.leituras.filter(function (x) { return x.quem === eu || x.quem === 'juntos'; }) : window.ST.biblia.leituras);
  var doses = 0;
  var fontesAlc = eu ? [window.ST[eu].alcool] : [window.ST.tarcisio.alcool, window.ST.aline.alcool, window.ST.juntos && window.ST.juntos.alcool];
  for (var f = 0; f < fontesAlc.length; f++) {
    var arrAl = fontesAlc[f] || [];
    for (var g = 0; g < arrAl.length; g++) { var dd = diffDias(arrAl[g].data, hoje); if (dd >= 0 && dd < 7) doses += dosesAlcool(arrAl[g]); }
  }
  html += '<div class="card"><div class="card-title">Últimos 7 dias' + (eu ? ' · ' + nomeQuem(eu) : '') + '</div><div class="stat-grid">';
  if (eu) html += '<div class="stat-box"><div class="num">' + (eu === 'aline' ? treA : treT) + '</div><div class="lbl">🏃 Meus treinos</div></div>';
  else {
    html += '<div class="stat-box"><div class="num">' + treT + '</div><div class="lbl">🏃 Treinos Tarcísio</div></div>';
    html += '<div class="stat-box"><div class="num">' + treA + '</div><div class="lbl">🏃 Treinos Aline</div></div>';
    html += '<div class="stat-box"><div class="num">' + intim + '</div><div class="lbl">❤️ Intimidade</div></div>';
  }
  html += '<div class="stat-box"><div class="num">' + bib + '</div><div class="lbl">📖 Leituras</div></div>';
  html += '<div class="stat-box"><div class="num">' + fmt1(doses) + '</div><div class="lbl">🍺 Doses (aprox.)</div></div>';
  html += '</div></div>';

  // Peso atual
  var pesos = '';
  var pp = [{ k: 'tarcisio', n: 'Tarcísio' }, { k: 'aline', n: 'Aline' }];
  if (eu) pp = pp.filter(function (x) { return x.k === eu; });
  for (var j = 0; j < pp.length; j++) {
    var arrC = (window.ST.corpo[pp[j].k] || []).slice().sort(function (x, y) { return x.data < y.data ? 1 : -1; });
    for (var m = 0; m < arrC.length; m++) if (arrC[m].peso) { pesos += '<div class="li-sub">' + pp[j].n + ': <b>' + fmt1(arrC[m].peso) + ' kg</b> (' + fmtDate(arrC[m].data) + ')</div>'; break; }
  }
  if (pesos) html += '<div class="card"><div class="card-title">📏 Último peso</div>' + pesos + '</div>';

  // Ciclo e viagem
  var fase = calcFaseCiclo(hoje, window.ST.aline.ciclos);
  var extra = '';
  if (fase && eu !== 'tarcisio') extra += '<div class="li-sub">🌸 Ciclo da Aline hoje: <b>' + fase.fase + '</b> (dia ' + fase.dia + ' de ' + fase.duracao + ')</div>';
  var viagens = window.ST.viagens.lista;
  for (var v = 0; v < viagens.length; v++) {
    var vg = viagens[v];
    if (vg.dataInicio && vg.dataInicio <= hoje && (!vg.dataFim || vg.dataFim >= hoje)) extra += '<div class="li-sub">🧳 Em viagem: <b>' + esc(vg.nome) + '</b></div>';
    else if (vg.dataInicio && vg.dataInicio > hoje && diffDias(hoje, vg.dataInicio) <= 30) extra += '<div class="li-sub">🧳 Próxima viagem: <b>' + esc(vg.nome) + '</b> (em ' + diffDias(hoje, vg.dataInicio) + ' dias)</div>';
  }
  if (extra) html += '<div class="card"><div class="card-title">Hoje</div>' + extra + '</div>';

  html += renderPushCard();
  el.innerHTML = html;
  atualizarPushCard();
}
window.renderInicio = renderInicio;

function renderAll() {
  try { if (window.ST && window.ST.tratamentos) ajustarReceitaAline(); } catch (e) {}
  if (!window._abaAtual) {
    window._abaAtual = 'inicio';
    var fabInit = document.getElementById('fabRegistrar');
    if (fabInit) fabInit.style.display = 'none';
  }
  renderTopbar();
  renderInicio();
  renderTreino();
  renderCorpo();
  renderViagens();
  renderIntimidade();
  renderSaude();
  renderCiclo();
  renderAlcool();
  renderComparativo();
  renderInsights();
  renderResumo();
  renderBiblia();
}
window.renderAll = renderAll;

function renderTopbar() {
  var sub = document.getElementById('topbarSub');
  var nome = window._userName || 'Casal';
  sub.textContent = 'Olá, ' + nome;
  var badgesEl = document.getElementById('topBadges');
  var fase = calcFaseCiclo(hojeISO(), window.ST.aline.ciclos, true);
  var html = '';
  if (fase) {
    if (fase.fase === 'Fértil') html += '<div class="badge badge-fertil">⭐ Fértil</div>';
    if (fase.fase === 'TPM') html += '<div class="badge badge-tpm">😤 TPM</div>';
    if (fase.fase === 'Menstruação') html += '<div class="badge badge-periodo">🔴 Período</div>';
  }
  badgesEl.innerHTML = html;
}

// ===================== TREINO =====================
var TIPOS_TREINO = [
  { v: 'corrida', l: '🏃 Corrida' }, { v: 'musculacao', l: '💪 Musculação' },
  { v: 'natacao', l: '🏊 Natação' }, { v: 'caminhada', l: '🚶 Caminhada' },
  { v: 'yoga', l: '🧘 Yoga' }, { v: 'ciclismo', l: '🚴 Ciclismo' },
  { v: 'futebol', l: '⚽ Futebol' }, { v: 'volei', l: '🏐 Vôlei' },
  { v: 'ping_pong', l: '🏓 Ping Pong' }, { v: 'beach_tenis', l: '🎾 Beach Tênis' },
  { v: 'pilates', l: '🤸 Pilates' }, { v: 'calistenia', l: '🤸‍♂️ Calistenia' },
  { v: 'outro', l: '➕ Outro' }
];

function renderTreino() {
  var modalAbertoAntes_renderTreino = modalEstaAberto('modal-form-treino');
  var el = document.getElementById('sec-treino');
  var editando = window._editId.treino;
  var html = '';
  html += renderInsightTreinoCard();
  html += '<div class="modal-bg" id="modal-form-treino"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-treino\')">✕</button><div class="card-title">🏃 ' + (editando ? 'Editar treino' : 'Registrar atividade física') + '</div>';
  html += '<div class="field"><div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('treinoQuem', 'tarcisio') + '" onclick="selectSingle(\'treinoQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('treinoQuem', 'aline') + '" onclick="selectSingle(\'treinoQuem\',\'aline\',this)">👩 Aline</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('treinoQuem', 'juntos') + '" onclick="selectSingle(\'treinoQuem\',\'juntos\',this)">👫 Juntos</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Tipo</label><div class="pill-row">';
  for (var i = 0; i < TIPOS_TREINO.length; i++) {
    html += '<button type="button" class="tipo-pill' + pillOn('treinoTipo', TIPOS_TREINO[i].v) + '" onclick="capturarCamposTreino();selectSingle(\'treinoTipo\',\'' + TIPOS_TREINO[i].v + '\',this);renderTreino();">' + TIPOS_TREINO[i].l + '</button>';
  }
  html += '</div></div>';
  html += '<div class="field"><label>Data</label>' + campoModalHtml('treinoData', 'date', valorPendente('treinoData', eb('treino', 'data', hojeISO())), 'Data do treino', 'renderTreino') + '</div>';
  var durSel = window._sel.treinoDuracao !== undefined ? window._sel.treinoDuracao : eb('treino', 'duracaoMin', '');
  html += '<div class="field"><label>Duração</label><div class="pill-row">';
  var DURS = [15, 30, 45, 60, 90, 120];
  for (var di = 0; di < DURS.length; di++) html += '<button type="button" class="tipo-pill' + (Number(durSel) === DURS[di] ? ' on' : '') + '" onclick="selectSingle(\'treinoDuracao\',' + DURS[di] + ',this);var _i=document.getElementById(\'treinoDuracaoMin\');if(_i)_i.value=\'\';">' + (DURS[di] >= 90 ? (DURS[di] / 60) + 'h' : DURS[di] + ' min') + '</button>';
  html += '</div></div>';
  if (window._sel.treinoTipo === 'corrida') {
    html += '<div class="field"><label>Duração exata em minutos (para calcular o ritmo)</label><input class="input" type="number" id="treinoDuracaoMin" value="' + valorCampoTreino('treinoDuracaoMin', (DURS.indexOf(Number(durSel)) > -1 ? '' : durSel)) + '"></div>';
    html += '<div class="field"><label>Distância (km)</label><input class="input" type="number" step="0.01" id="treinoDistancia" value="' + valorCampoTreino('treinoDistancia', eb('treino', 'distancia')) + '"></div>';
    html += '<div class="field"><label>Frequência cardíaca média (bpm, opcional)</label><input class="input" type="number" id="treinoFcMedia" value="' + valorCampoTreino('treinoFcMedia', eb('treino', 'fcMedia')) + '"></div>';
    html += '<div class="field"><label>Calorias (opcional)</label><input class="input" type="number" id="treinoCalorias" value="' + valorCampoTreino('treinoCalorias', eb('treino', 'calorias')) + '"></div>';
  }
  html += '<div class="field"><label>Intensidade</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('treinoIntensidade', 'leve') + '" onclick="selectSingle(\'treinoIntensidade\',\'leve\',this)">Leve</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('treinoIntensidade', 'moderada') + '" onclick="selectSingle(\'treinoIntensidade\',\'moderada\',this)">Moderada</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('treinoIntensidade', 'intensa') + '" onclick="selectSingle(\'treinoIntensidade\',\'intensa\',this)">Intensa</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Observação (opcional)</label><textarea class="input" id="treinoObs">' + valorCampo('treinoObs', eb('treino', 'obs')) + '</textarea></div>';
  html += '<button class="btn btn-primary" onclick="salvarTreino()">' + (editando ? 'Salvar edição' : 'Salvar treino') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'treino\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';
  html += '<div class="card"><div class="card-title">Estatísticas</div>' + renderPeriodoPicker('treino') + '</div>';
  html += renderStatsTreino();
  html += renderGraficoBarrasTreino();
  html += renderPerformanceCorridaCard();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="treinoLista"></div></div>';
  el.innerHTML = html;
  renderListaTreino();
  if (editando || modalAbertoAntes_renderTreino) abrirModal('modal-form-treino');
}

function tipoTreinoLabel(v) {
  for (var i = 0; i < TIPOS_TREINO.length; i++) if (TIPOS_TREINO[i].v === v) return TIPOS_TREINO[i].l;
  return v;
}

function calcularSequenciaTreino(arr) {
  var datasComTreino = {};
  for (var i = 0; i < arr.length; i++) datasComTreino[arr[i].data] = true;
  var streak = 0;
  var cursor = hojeISO();
  if (!datasComTreino[cursor]) cursor = addDias(cursor, -1);
  while (datasComTreino[cursor]) {
    streak++;
    cursor = addDias(cursor, -1);
  }
  return streak;
}

function renderInsightTreinoCard() {
  var html = '<div class="card ai-box"><div class="card-title">💡 Insight</div>';
  var linhas = [];
  ['tarcisio', 'aline'].forEach(function (quem) {
    var nomeLabel = quem === 'tarcisio' ? 'Tarcísio' : 'Aline';
    var arr = window.ST[quem].treinos;
    var streak = calcularSequenciaTreino(arr);
    var ultimos7 = 0;
    for (var i = 0; i < arr.length; i++) { var d = diffDias(arr[i].data, hojeISO()); if (d >= 0 && d <= 6) ultimos7++; }
    var frase = nomeLabel + ': ';
    if (streak > 0) frase += streak + ' dia' + (streak > 1 ? 's' : '') + ' seguido' + (streak > 1 ? 's' : '') + ' treinando 🔥';
    else frase += 'sem sequência ativa no momento';
    frase += ' · ' + ultimos7 + ' treino' + (ultimos7 !== 1 ? 's' : '') + ' nos últimos 7 dias';
    linhas.push(frase);
  });
  html += linhas.join('<br><br>');
  html += '</div>';
  return html;
}

function renderStatsTreino() {
  var treinoTF = filtrarPeriodo(window.ST.tarcisio.treinos, 'data', 'treino');
  var treinoAF = filtrarPeriodo(window.ST.aline.treinos, 'data', 'treino');
  var freqT = treinoTF.length, freqA = treinoAF.length;
  var minT = 0, minA = 0;
  for (var i = 0; i < treinoTF.length; i++) { var d = duracaoTreino(treinoTF[i]); if (d) minT += d; }
  for (var j = 0; j < treinoAF.length; j++) { var d2 = duracaoTreino(treinoAF[j]); if (d2) minA += d2; }
  var html = '<div class="card"><div class="card-title">Resumo do período</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + freqT + '</div><div class="lbl">Treinos — Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + freqA + '</div><div class="lbl">Treinos — Aline</div></div>';
  html += '<div class="stat-box"><div class="num">' + minParaHoras(minT) + '</div><div class="lbl">Total — Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + minParaHoras(minA) + '</div><div class="lbl">Total — Aline</div></div>';
  html += '</div></div>';

  var porTipo = {};
  for (var k = 0; k < TIPOS_TREINO.length; k++) porTipo[TIPOS_TREINO[k].v] = { tarcisio: 0, aline: 0 };
  for (var m = 0; m < treinoTF.length; m++) { var t1 = treinoTF[m].tipo || 'outro'; if (!porTipo[t1]) porTipo[t1] = { tarcisio: 0, aline: 0 }; porTipo[t1].tarcisio++; }
  for (var n = 0; n < treinoAF.length; n++) { var t2 = treinoAF[n].tipo || 'outro'; if (!porTipo[t2]) porTipo[t2] = { tarcisio: 0, aline: 0 }; porTipo[t2].aline++; }
  html += '<div class="card"><div class="card-title">Por tipo de treino</div><table class="tbl"><tr><th>Tipo</th><th>Tarcísio</th><th>Aline</th></tr>';
  for (var p = 0; p < TIPOS_TREINO.length; p++) {
    var tv = TIPOS_TREINO[p].v;
    var c = porTipo[tv];
    if (c.tarcisio === 0 && c.aline === 0) continue;
    html += '<tr><td>' + tipoTreinoLabel(tv) + '</td><td>' + c.tarcisio + '</td><td>' + c.aline + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

function renderListaTreino() {
  var todos = [];
  for (var i = 0; i < window.ST.tarcisio.treinos.length; i++) { var r = window.ST.tarcisio.treinos[i]; r._quem = 'tarcisio'; todos.push(r); }
  for (var j = 0; j < window.ST.aline.treinos.length; j++) { var r2 = window.ST.aline.treinos[j]; r2._quem = 'aline'; todos.push(r2); }
  todos.sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (todos.length === 0) html = '<div class="li-sub">Nenhum registro ainda.</div>';
  for (var k = 0; k < todos.length; k++) {
    var reg = todos[k];
    var quemLabel = reg._quem === 'tarcisio' ? '👨 Tarcísio' : (reg._quem === 'aline' ? '👩 Aline' : '👫 Juntos');
    var dur = duracaoTreino(reg);
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + quemLabel + ' — ' + tipoTreinoLabel(reg.tipo) + '</div>';
    html += '<div class="li-sub">' + fmtDate(reg.data) + ' · ' + minParaHoras(dur) + ' · ' + (reg.intensidade || '') + '</div>';
    if (reg.tipo === 'corrida' && reg.distancia) {
      var ritmo = calcRitmo(reg.distancia, dur);
      html += '<div class="li-sub">🏃‍♂️ ' + fmt1(reg.distancia) + 'km';
      if (ritmo !== null) html += ' · ' + formatarRitmo(ritmo);
      if (reg.fcMedia) html += ' · ' + reg.fcMedia + 'bpm';
      if (reg.calorias) html += ' · ' + reg.calorias + 'kcal';
      html += '</div>';
    }
    if (reg.obs) html += '<div class="li-sub">' + esc(reg.obs) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarTreino(\'' + reg._quem + '\',' + reg.id + ')">✏️</button><button onclick="excluirTreino(\'' + reg._quem + '\',' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('treinoLista').innerHTML = html;
}

function editarTreino(quem, id) {
  window._camposTemp = {};
  var arr = window.ST[quem].treinos;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.treinoQuem = quem;
  window._sel.treinoTipo = reg.tipo;
  window._sel.treinoIntensidade = reg.intensidade;
  window._editId.treino = { quem: quem, id: id };
  window._sel.treinoDuracao = duracaoTreino(reg) || undefined;
  window._editBuffer.treino = { data: reg.data, obs: reg.obs, distancia: reg.distancia, fcMedia: reg.fcMedia, calorias: reg.calorias };
  window._treinoCamposTemp = {};
  limparValoresPendentes(['treinoData']);
  renderTreino();
}
window.editarTreino = editarTreino;

function salvarTreino() {
  var quem = window._sel.treinoQuem;
  var tipo = window._sel.treinoTipo;
  var intensidade = window._sel.treinoIntensidade;
  if (!quem) { alert('Selecione quem'); return; }
  var elDurExata = document.getElementById('treinoDuracaoMin');
  var duracaoMin = (elDurExata && Number(elDurExata.value)) ? Number(elDurExata.value) : (Number(window._sel.treinoDuracao) || null);
  if (!duracaoMin) { alert('Selecione a duração'); return; }
  var editando = window._editId.treino;
  var elDist = document.getElementById('treinoDistancia');
  var elFc = document.getElementById('treinoFcMedia');
  var elCal = document.getElementById('treinoCalorias');
  var reg = {
    id: editando ? editando.id : uid(), data: valorPendente('treinoData', eb('treino', 'data', hojeISO())) || hojeISO(),
    tipo: tipo || 'outro', duracaoMin: duracaoMin, intensidade: intensidade || 'moderada',
    distancia: elDist ? (Number(elDist.value) || null) : null,
    fcMedia: elFc ? (Number(elFc.value) || null) : null,
    calorias: elCal ? (Number(elCal.value) || null) : null,
    obs: document.getElementById('treinoObs').value || '', registradoPor: window._userName || null
  };
  if (editando) {
    var arrAntigo = window.ST[editando.quem].treinos;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.treino = null;
    window._editBuffer.treino = null;
  }
  window.ST[quem].treinos.push(reg);
  window.saveState();
  window._treinoCamposTemp = {};
  window._sel = {};
  window._camposTemp = {};
  limparValoresPendentes(['treinoData']);
  renderTreino();
  fecharModal('modal-form-treino');
  mostrarToast('Treino registrado ✅');
}
window.salvarTreino = salvarTreino;

function excluirTreino(quem, id) {
  if (!confirm('Excluir este treino?')) return;
  var arr = window.ST[quem].treinos;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderTreino();
}
window.excluirTreino = excluirTreino;

// ===================== TEMPO JUNTOS =====================
// ===================== VIAGENS (viagem-mãe / sub-viagem) =====================
function renderViagens() {
  var el = document.getElementById('sec-viagens');
  var html = '';
  html += '<div class="card"><div class="card-title">Estatísticas</div>' + renderPeriodoPicker('viagens') + '</div>';
  html += renderStatsViagens();
  html += renderViagensCard();
  el.innerHTML = html;
  renderListaViagens();
}

function renderStatsViagens() {
  var todasViagens = filtrarPeriodo(window.ST.viagens.lista, 'dataInicio', 'viagens');
  var porCidade = {}, porHotel = {};
  var diasTotais = 0;
  for (var i = 0; i < todasViagens.length; i++) {
    var v = todasViagens[i];
    var dias = v.dataFim ? diffDias(v.dataInicio, v.dataFim) + 1 : 0;
    if (v.cidade) {
      if (!porCidade[v.cidade]) porCidade[v.cidade] = { count: 0, dias: 0 };
      porCidade[v.cidade].count++;
      porCidade[v.cidade].dias += dias;
    }
    if (v.hotel) porHotel[v.hotel] = (porHotel[v.hotel] || 0) + 1;
    if (!v.viagemPaiId) diasTotais += dias;
  }
  var html = '<div class="card"><div class="card-title">🧳 Estatísticas de viagens</div>';
  html += '<div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + diasTotais + '</div><div class="lbl">Dias totais em viagem</div></div>';
  html += '<div class="stat-box"><div class="num">' + todasViagens.length + '</div><div class="lbl">Viagens no período</div></div>';
  html += '</div>';
  var cidades = Object.keys(porCidade);
  if (cidades.length > 0) {
    cidades.sort(function (a, b) { return porCidade[b].dias - porCidade[a].dias; });
    html += '<div class="card-sub" style="margin-top:12px;font-weight:700;color:var(--txt);">Por cidade</div>';
    html += '<table class="tbl"><tr><th>Cidade</th><th>Viagens</th><th>Dias</th></tr>';
    for (var c = 0; c < cidades.length; c++) {
      var pc = porCidade[cidades[c]];
      html += '<tr><td>' + esc(cidades[c]) + '</td><td>' + pc.count + '</td><td>' + pc.dias + '</td></tr>';
    }
    html += '</table>';
  }
  var hoteis = Object.keys(porHotel);
  if (hoteis.length > 0) {
    html += '<div class="card-sub" style="margin-top:12px;font-weight:700;color:var(--txt);">Por hotel</div>';
    for (var h = 0; h < hoteis.length; h++) html += '<div class="li-sub" style="margin-bottom:4px;">' + esc(hoteis[h]) + ': ' + porHotel[hoteis[h]] + ' vez(es)</div>';
  }
  html += '</div>';
  return html;
}

function renderViagensCard() {
  var editando = window._editId.viagem;
  var html = '<div class="card"><div class="card-title">🧳 ' + (editando ? 'Editar viagem' : 'Nova viagem') + '</div>';
  html += '<div class="field"><label>Nome da viagem</label><input class="input" id="viagemNome" placeholder="Ex: Hotel Clara" value="' + eb('viagem', 'nome') + '"></div>';
  html += '<div class="row2">';
  html += '<div class="field"><label>Cidade</label><input class="input" id="viagemCidade" placeholder="Ex: Nova Lima" value="' + eb('viagem', 'cidade') + '"></div>';
  html += '<div class="field"><label>País</label><input class="input" id="viagemPais" value="' + eb('viagem', 'pais', 'Brasil') + '"></div>';
  html += '</div>';
  html += '<div class="field"><label>Data de início</label>' + campoModalHtml('viagemDataInicio', 'date', valorPendente('viagemDataInicio', eb('viagem', 'dataInicio', hojeISO())), 'Início da viagem', 'renderViagens') + '</div>';
  html += '<div class="field"><label>Data de fim</label>' + campoModalHtml('viagemDataFim', 'date', valorPendente('viagemDataFim', eb('viagem', 'dataFim')), 'Fim da viagem', 'renderViagens') + '</div>';
  var viagemMaisAberto = !!(editando || eb('viagem', 'hotel') || window._sel.viagemPaiId);
  html += '<details class="mais-detalhes"' + (viagemMaisAberto ? ' open' : '') + '><summary>Mais detalhes (hotel, viagem principal)</summary>';
  html += '<div class="field"><label>Hotel (opcional)</label><input class="input" id="viagemHotel" placeholder="Ex: Hotel Clara" value="' + eb('viagem', 'hotel') + '"></div>';
  html += '<div class="field"><label>Faz parte de outra viagem? (opcional)</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('viagemPaiId', '') + '" onclick="selectSingle(\'viagemPaiId\',\'\',this)">Nenhuma (viagem principal)</button>';
  var topo = window.ST.viagens.lista.filter(function (v) { return !v.viagemPaiId && (!editando || v.id !== editando.id); });
  for (var i = 0; i < topo.length; i++) {
    html += '<button type="button" class="tipo-pill' + pillOn('viagemPaiId', String(topo[i].id)) + '" onclick="selectSingle(\'viagemPaiId\',\'' + topo[i].id + '\',this)">' + esc(topo[i].nome) + '</button>';
  }
  html += '</div></div>';
  html += '</details>';
  html += '<button class="btn btn-primary" onclick="salvarViagem()">' + (editando ? 'Salvar edição' : 'Salvar viagem') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicaoViagem()" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div>';
  html += '<div class="card"><div class="card-title">Viagens registradas</div><div id="viagensLista"></div></div>';
  return html;
}

function renderListaViagens() {
  var elL = document.getElementById('viagensLista');
  if (!elL) return;
  var lista = window.ST.viagens.lista.slice().sort(function (a, b) { return a.dataInicio < b.dataInicio ? 1 : -1; });
  var topo = lista.filter(function (v) { return !v.viagemPaiId; });
  var html = '';
  if (topo.length === 0) html = '<div class="li-sub">Nenhuma viagem registrada.</div>';
  for (var i = 0; i < topo.length; i++) {
    html += renderItemViagem(topo[i], 0);
    var filhas = lista.filter(function (v) { return v.viagemPaiId === topo[i].id; });
    for (var j = 0; j < filhas.length; j++) html += renderItemViagem(filhas[j], 1);
  }
  elL.innerHTML = html;
}

function renderItemViagem(v, nivel) {
  var dias = v.dataFim ? diffDias(v.dataInicio, v.dataFim) + 1 : null;
  var estilo = nivel > 0 ? 'margin-left:16px;border-left:2px solid var(--border);padding-left:10px;' : '';
  var html = '<div class="list-item" style="' + estilo + '"><div>';
  html += '<div class="li-main">' + (nivel > 0 ? '↳ ' : '') + esc(v.nome) + '</div>';
  html += '<div class="li-sub">' + fmtDate(v.dataInicio) + (v.dataFim ? ' → ' + fmtDate(v.dataFim) : ' (em andamento)') + (dias ? ' · ' + dias + ' dia(s)' : '') + '</div>';
  if (v.cidade) html += '<div class="li-sub">📍 ' + esc(v.cidade) + (v.pais ? ', ' + esc(v.pais) : '') + '</div>';
  if (v.hotel) html += '<div class="li-sub">🏨 ' + esc(v.hotel) + '</div>';
  html += '</div><div class="li-actions"><button onclick="editarViagem(' + v.id + ')">✏️</button><button onclick="excluirViagem(' + v.id + ')">🗑</button></div></div>';
  return html;
}

function editarViagem(id) {
  var v = null;
  for (var i = 0; i < window.ST.viagens.lista.length; i++) if (window.ST.viagens.lista[i].id === id) { v = window.ST.viagens.lista[i]; break; }
  if (!v) return;
  window._editId.viagem = { id: id };
  window._editBuffer.viagem = { nome: v.nome, cidade: v.cidade, pais: v.pais, hotel: v.hotel, dataInicio: v.dataInicio, dataFim: v.dataFim };
  window._sel.viagemPaiId = v.viagemPaiId ? String(v.viagemPaiId) : '';
  limparValoresPendentes(['viagemDataInicio', 'viagemDataFim']);
  renderViagens();
}
window.editarViagem = editarViagem;

function cancelarEdicaoViagem() {
  window._editId.viagem = null;
  window._editBuffer.viagem = null;
  window._sel.viagemPaiId = null;
  limparValoresPendentes(['viagemDataInicio', 'viagemDataFim']);
  renderViagens();
}
window.cancelarEdicaoViagem = cancelarEdicaoViagem;

function salvarViagem() {
  var nome = document.getElementById('viagemNome').value;
  if (!nome) { alert('Preencha o nome da viagem'); return; }
  var dataInicio = valorPendente('viagemDataInicio', eb('viagem', 'dataInicio', hojeISO())) || hojeISO();
  var dataFim = valorPendente('viagemDataFim', eb('viagem', 'dataFim')) || null;
  if (dataFim && dataFim < dataInicio) { alert('A data de fim não pode ser antes do início'); return; }
  var editando = window._editId.viagem;
  var paiRaw = window._sel.viagemPaiId;
  var viagemPaiId = paiRaw ? Number(paiRaw) : null;
  if (editando && viagemPaiId === editando.id) { alert('Uma viagem não pode ser mãe dela mesma'); return; }
  var reg = {
    id: editando ? editando.id : uid(),
    nome: nome,
    cidade: document.getElementById('viagemCidade').value || '',
    pais: document.getElementById('viagemPais').value || '',
    hotel: document.getElementById('viagemHotel').value || '',
    dataInicio: dataInicio,
    dataFim: dataFim,
    viagemPaiId: viagemPaiId
  };
  if (editando) {
    var arr = window.ST.viagens.lista;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === editando.id) { arr.splice(i, 1); break; }
    window._editId.viagem = null;
    window._editBuffer.viagem = null;
  }
  window.ST.viagens.lista.push(reg);
  window.saveState();
  window._sel.viagemPaiId = null;
  limparValoresPendentes(['viagemDataInicio', 'viagemDataFim']);
  renderViagens();
}
window.salvarViagem = salvarViagem;

function excluirViagem(id) {
  if (!confirm('Excluir esta viagem? Sub-viagens vinculadas ficarão sem viagem-mãe.')) return;
  var arr = window.ST.viagens.lista;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  for (var j = 0; j < arr.length; j++) if (arr[j].viagemPaiId === id) arr[j].viagemPaiId = null;
  window.saveState();
  renderViagens();
}
window.excluirViagem = excluirViagem;


// ===================== INTIMIDADE =====================
function renderIntimidade() {
  var modalAbertoAntes_renderIntimidade = modalEstaAberto('modal-form-intimidade');
  var el = document.getElementById('sec-intimidade');
  var editando = window._editId.intimidade;
  var dataAtual = valorPendente('intimData', eb('intimidade', 'data', hojeISO())) || hojeISO();
  var fase = calcFaseCiclo(dataAtual, window.ST.aline.ciclos);
  var html = '';
  html += renderInsightIntimidadeCard();
  html += '<div class="modal-bg" id="modal-form-intimidade"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-intimidade\')">✕</button><div class="card-title">❤️ ' + (editando ? 'Editar encontro' : 'Registrar encontro') + '</div>';
  html += '<div class="field"><label>Data</label>' + campoModalHtml('intimData', 'date', dataAtual, 'Data do encontro', 'renderIntimidade') + '</div>';
  html += '<div class="field"><label>Período do dia</label><div class="pill-row">';
  for (var ipi = 0; ipi < PERIODOS_DIA.length; ipi++) html += '<button type="button" class="tipo-pill' + pillOn('intimPeriodo', PERIODOS_DIA[ipi].v) + '" onclick="selectSingle(\'intimPeriodo\',\'' + PERIODOS_DIA[ipi].v + '\',this)">' + PERIODOS_DIA[ipi].l + '</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Iniciativa</label><div class="pill-row">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('intimIniciativa', 'tarcisio') + '" onclick="selectSingle(\'intimIniciativa\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('intimIniciativa', 'aline') + '" onclick="selectSingle(\'intimIniciativa\',\'aline\',this)">👩 Aline</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('intimIniciativa', 'mutuo') + '" onclick="selectSingle(\'intimIniciativa\',\'mutuo\',this)">👫 Mútuo</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Local</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'casa') + '" onclick="selectSingle(\'intimLocal\',\'casa\',this);toggleComodoIntim();">🏠 Casa</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'hotel') + '" onclick="selectSingle(\'intimLocal\',\'hotel\',this);toggleComodoIntim();">🏨 Hotel</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'casa_familiares') + '" onclick="selectSingle(\'intimLocal\',\'casa_familiares\',this);toggleComodoIntim();">👨‍👩‍👧 Casa de familiares</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'outros') + '" onclick="selectSingle(\'intimLocal\',\'outros\',this);toggleComodoIntim();">➕ Outros</button>';
  html += '</div></div>';
  html += '<div class="field" id="intimComodoWrap"' + (window._sel.intimLocal === 'outros' ? ' style="display:none;"' : '') + '><label>Cômodo</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('intimComodo', 'quarto') + '" onclick="selectSingle(\'intimComodo\',\'quarto\',this)">🛏️ Quarto</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimComodo', 'sala') + '" onclick="selectSingle(\'intimComodo\',\'sala\',this)">🛋️ Sala</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimComodo', 'banheiro') + '" onclick="selectSingle(\'intimComodo\',\'banheiro\',this)">🚿 Banheiro</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimComodo', 'varanda') + '" onclick="selectSingle(\'intimComodo\',\'varanda\',this)">🌇 Varanda</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimComodo', 'outro') + '" onclick="selectSingle(\'intimComodo\',\'outro\',this)">➕ Outro</button>';
  html += '</div></div>';
  if (fase) html += '<div class="li-sub">Fase do ciclo: ' + fase.emoji + ' ' + fase.fase + '</div>';
  html += '<div class="field" style="margin-top:8px;"><textarea class="input" id="intimObs" placeholder="Observação (opcional)">' + valorCampo('intimObs', eb('intimidade', 'obs')) + '</textarea></div>';
  html += '<button class="btn btn-primary" onclick="salvarIntimidade()">' + (editando ? 'Salvar edição' : 'Salvar') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'intimidade\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';
  html += '<div class="card"><div class="card-title">Estatísticas</div>' + renderPeriodoPicker('intimidade') + '</div>';
  html += renderStatsIntimidade();
  html += renderMetaIntimidadeCard();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="intimLista"></div></div>';
  el.innerHTML = html;
  renderListaIntimidade();
  if (editando || modalAbertoAntes_renderIntimidade) abrirModal('modal-form-intimidade');
}

function renderStatsIntimidade() {
  var arr = filtrarPeriodo(window.ST.intimidade.encontros, 'data', 'intimidade');
  var total = arr.length;
  var iniciativa = { tarcisio: 0, aline: 0, mutuo: 0 };
  var consumadosPorIniciativa = { tarcisio: 0, aline: 0, mutuo: 0 };
  var consumados = 0;
  var porFase = {};
  var porLocal = {}, porComodo = {};
  for (var i = 0; i < arr.length; i++) {
    var r = arr[i];
    iniciativa[r.iniciativa] = (iniciativa[r.iniciativa] || 0) + 1;
    if (r.consumado === 'sim') {
      consumados++;
      consumadosPorIniciativa[r.iniciativa] = (consumadosPorIniciativa[r.iniciativa] || 0) + 1;
    }
    var f = calcFaseCiclo(r.data, window.ST.aline.ciclos);
    if (f) porFase[f.fase] = (porFase[f.fase] || 0) + 1;
    porLocal[r.local] = (porLocal[r.local] || 0) + 1;
    porComodo[r.comodo] = (porComodo[r.comodo] || 0) + 1;
  }
  var taxa = total > 0 ? Math.round((consumados / total) * 100) : 0;
  var html = '<div class="card"><div class="card-title">Resumo do período</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + total + '</div><div class="lbl">Frequência total</div></div>';
  html += '<div class="stat-box"><div class="num">' + taxa + '%</div><div class="lbl">Taxa de consumação geral</div></div>';
  html += '<div class="stat-box"><div class="num">' + (iniciativa.tarcisio || 0) + ' / ' + (iniciativa.aline || 0) + ' / ' + (iniciativa.mutuo || 0) + '</div><div class="lbl">Iniciativa T/A/Mútuo</div></div>';
  var faseTop = null, faseTopN = 0;
  for (var k in porFase) { if (porFase[k] > faseTopN) { faseTopN = porFase[k]; faseTop = k; } }
  html += '<div class="stat-box"><div class="num">' + (faseTop || '—') + '</div><div class="lbl">Fase com mais frequência</div></div>';
  html += '</div></div>';

  html += '<div class="card"><div class="card-title">Taxa de consumação por origem da iniciativa</div><table class="tbl"><tr><th>Iniciativa</th><th>Total</th><th>Consumados</th><th>Taxa</th></tr>';
  var inicOrdem = [['tarcisio', '👨 Tarcísio'], ['aline', '👩 Aline'], ['mutuo', '👫 Mútuo']];
  for (var m = 0; m < inicOrdem.length; m++) {
    var iv = inicOrdem[m][0];
    var totalI = iniciativa[iv] || 0;
    var consI = consumadosPorIniciativa[iv] || 0;
    var taxaI = totalI > 0 ? Math.round((consI / totalI) * 100) : 0;
    html += '<tr><td>' + inicOrdem[m][1] + '</td><td>' + totalI + '</td><td>' + consI + '</td><td>' + taxaI + '%</td></tr>';
  }
  html += '</table></div>';

  var localLbl = { casa: '🏠 Casa', hotel: '🏨 Hotel', casa_familiares: '👨‍👩‍👧 Casa de familiares', outros: '➕ Outros' };
  var comodoLbl = { quarto: '🛏️ Quarto', sala: '🛋️ Sala', banheiro: '🚿 Banheiro', varanda: '🌇 Varanda', outro: '➕ Outro' };
  html += '<div class="card"><div class="card-title">Por local</div>';
  for (var lk in localLbl) { if (porLocal[lk]) html += '<div class="li-sub" style="margin-bottom:6px;">' + localLbl[lk] + ': ' + porLocal[lk] + ' vez(es)</div>'; }
  html += '</div>';
  html += '<div class="card"><div class="card-title">Por cômodo</div>';
  for (var ck in comodoLbl) { if (porComodo[ck]) html += '<div class="li-sub" style="margin-bottom:6px;">' + comodoLbl[ck] + ': ' + porComodo[ck] + ' vez(es)</div>'; }
  html += '</div>';
  return html;
}

function renderListaIntimidade() {
  var arr = window.ST.intimidade.encontros.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (arr.length === 0) html = '<div class="li-sub">Nenhum registro ainda.</div>';
  var localLabel = { casa: '🏠 Casa', hotel: '🏨 Hotel', casa_familiares: '👨‍👩‍👧 Casa de familiares', outros: '➕ Outros' };
  var comodoLabel = { quarto: '🛏️ Quarto', sala: '🛋️ Sala', banheiro: '🚿 Banheiro', varanda: '🌇 Varanda', outro: '➕ Outro' };
  var inicLabel = { tarcisio: '👨 Tarcísio', aline: '👩 Aline', mutuo: '👫 Mútuo' };
  for (var i = 0; i < arr.length; i++) {
    var reg = arr[i];
    var fase = calcFaseCiclo(reg.data, window.ST.aline.ciclos);
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + fmtDate(reg.data) + (periodoDiaDe(reg) ? ' · ' + periodoDiaLabel(periodoDiaDe(reg)) : '') + '</div>';
    html += '<div class="li-sub">' + (inicLabel[reg.iniciativa] || '') + ' · ' + (reg.consumado === 'sim' ? '✅' : '❌') + ' · ' + (localLabel[reg.local] || '') + ' · ' + (comodoLabel[reg.comodo] || '') + (fase ? ' · ' + fase.emoji + ' ' + fase.fase : '') + '</div>';
    if (reg.obs) html += '<div class="discreet-note">' + esc(reg.obs) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarIntimidade(' + reg.id + ')">✏️</button><button onclick="excluirIntimidade(' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('intimLista').innerHTML = html;
}

function editarIntimidade(id) {
  window._camposTemp = {};
  var arr = window.ST.intimidade.encontros;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.intimIniciativa = reg.iniciativa;
  window._sel.intimLocal = reg.local;
  window._sel.intimComodo = reg.comodo;
  window._sel.intimPeriodo = periodoDiaDe(reg);
  window._editId.intimidade = { id: id };
  window._editBuffer.intimidade = { data: reg.data, obs: reg.obs };
  limparValoresPendentes(['intimData']);
  renderIntimidade();
}
window.editarIntimidade = editarIntimidade;

function toggleComodoIntim() {
  var w = document.getElementById('intimComodoWrap');
  if (w) w.style.display = window._sel.intimLocal === 'outros' ? 'none' : '';
}
window.toggleComodoIntim = toggleComodoIntim;

function salvarIntimidade() {
  var iniciativa = window._sel.intimIniciativa;
  var local = window._sel.intimLocal;
  var comodo = window._sel.intimComodo;
  if (!iniciativa || !local || (!comodo && local !== 'outros')) { alert('Preencha iniciativa, local e cômodo'); return; }
  var editando = window._editId.intimidade;
  var dataVal = valorPendente('intimData', eb('intimidade', 'data', hojeISO())) || hojeISO();
  var reg = {
    id: editando ? editando.id : uid(), data: dataVal,
    periodo: window._sel.intimPeriodo || periodoAtualDia(),
    iniciativa: iniciativa, consumado: 'sim', local: local, comodo: (local === 'outros' ? null : comodo),
    obs: document.getElementById('intimObs').value || ''
  };
  if (editando) {
    var arrAntigo = window.ST.intimidade.encontros;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.intimidade = null;
    window._editBuffer.intimidade = null;
  }
  window.ST.intimidade.encontros.push(reg);
  window.saveState();
  limparValoresPendentes(['intimData']);
  window._sel = {};
  window._camposTemp = {};
  renderIntimidade();
  fecharModal('modal-form-intimidade');
  mostrarToast('Registrado ✅');
}
window.salvarIntimidade = salvarIntimidade;

function excluirIntimidade(id) {
  if (!confirm('Excluir este registro?')) return;
  var arr = window.ST.intimidade.encontros;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderIntimidade();
}
window.excluirIntimidade = excluirIntimidade;

// ===================== SAÚDE =====================
var TIPOS_SAUDE = [
  { v: 'gripe', l: '🤧 Gripe/Resfriado' }, { v: 'dor_cabeca', l: '🤕 Dor de cabeça' },
  { v: 'dor_costas', l: '🦴 Dor nas costas' }, { v: 'virose', l: '🦠 Virose' },
  { v: 'ortopedico', l: '🦴 Ortopédico' }, { v: 'colica', l: '😣 Cólica' },
  { v: 'dor_garganta', l: '🗣️ Dor de garganta' }, { v: 'enjoo', l: '🤢 Enjoo' },
  { v: 'concentracao', l: '🧠 Concentração' }, { v: 'dor_muscular', l: '💪 Dor muscular' },
  { v: 'outro', l: '➕ Outro' }
];
function tipoSaudeLabel(v) { for (var i = 0; i < TIPOS_SAUDE.length; i++) if (TIPOS_SAUDE[i].v === v) return TIPOS_SAUDE[i].l; return v; }

var _remediosTemp = [];

function renderSaude() {
  var modalAbertoAntes_renderSaude = modalEstaAberto('modal-form-saude');
  var modalTratAberto = modalEstaAberto('modal-trat');
  var el = document.getElementById('sec-saude');
  var editando = window._editId.saude;
  var html = '';
  html += renderInsightSaudeCard();
  html += renderTratamentosCard();
  html += renderModalTratamento();
  html += '<div class="modal-bg" id="modal-form-saude"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-saude\')">✕</button><div class="card-title">🏥 ' + (editando ? 'Editar episódio de saúde' : 'Registrar episódio de saúde') + '</div>';
  html += '<div class="field"><div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('saudeQuem', 'tarcisio') + '" onclick="selectSingle(\'saudeQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('saudeQuem', 'aline') + '" onclick="selectSingle(\'saudeQuem\',\'aline\',this)">👩 Aline</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Tipo</label><div class="pill-row">';
  for (var i = 0; i < TIPOS_SAUDE.length; i++) html += '<button type="button" class="tipo-pill' + pillOn('saudeTipo', TIPOS_SAUDE[i].v) + '" onclick="selectSingle(\'saudeTipo\',\'' + TIPOS_SAUDE[i].v + '\',this)">' + TIPOS_SAUDE[i].l + '</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Início</label>' + campoModalHtml('saudeInicio', 'date', valorPendente('saudeInicio', eb('saude', 'inicio', hojeISO())), 'Início do episódio', 'renderSaude') + '</div>';
  html += '<div class="field"><label>Fim (opcional)</label>' + campoModalHtml('saudeFim', 'date', valorPendente('saudeFim', eb('saude', 'fim')), 'Fim do episódio', 'renderSaude') + '</div>';
  html += '<div class="field"><label>Remédios</label><div id="remediosTempLista"></div>';
  html += '<button type="button" class="btn btn-ghost" onclick="abrirModal(\'modal-remedio\')">+ Adicionar remédio</button></div>';
  html += '<div class="field"><label>Observação (opcional)</label><textarea class="input" id="saudeObs">' + valorCampo('saudeObs', eb('saude', 'obs')) + '</textarea></div>';
  html += '<button class="btn btn-primary" onclick="salvarSaude()">' + (editando ? 'Salvar edição' : 'Salvar episódio') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'saude\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';
  html += '<div class="card"><div class="card-title">Estatísticas</div>' + renderPeriodoPicker('saude') + '</div>';
  html += renderStatsSaude();
  html += renderPeriodosCard();
  html += renderGraficoPeriodosCard();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="saudeLista"></div></div>';
  el.innerHTML = html;
  renderRemediosComunsPills();
  renderRemediosTemp();
  renderListaSaude();
  renderListaPeriodos();
  if (editando || modalAbertoAntes_renderSaude) abrirModal('modal-form-saude');
  if (modalTratAberto) abrirModal('modal-trat');
}

var REMEDIOS_COMUNS = ['Dipirona', 'Vonau', 'Strepsils', 'Naproxeno', 'Allegra', 'Miosan', 'Ritalina', 'Rivotril'];

function renderRemediosComunsPills() {
  var el = document.getElementById('remediosComunsPills');
  if (!el) return;
  var html = '';
  for (var i = 0; i < REMEDIOS_COMUNS.length; i++) {
    html += '<button type="button" class="tipo-pill" onclick="preencherRemedioComum(\'' + REMEDIOS_COMUNS[i] + '\')">' + REMEDIOS_COMUNS[i] + '</button>';
  }
  el.innerHTML = html;
}

function preencherRemedioComum(nome) {
  _remediosTemp.push({ nome: nome, dose: '', horario: '', duracao: 0 });
  fecharModal('modal-remedio');
  renderRemediosTemp();
}
window.preencherRemedioComum = preencherRemedioComum;

function renderRemediosTemp() {
  var html = '';
  for (var i = 0; i < _remediosTemp.length; i++) {
    var r = _remediosTemp[i];
    html += '<div class="li-sub">💊 ' + esc(r.nome) + (r.dose ? ' — ' + esc(r.dose) : '') + (r.horario ? ' às ' + r.horario : '') + (r.duracao ? ' (' + r.duracao + ' dias)' : '') + ' <button onclick="removerRemedioTemp(' + i + ')" style="border:none;background:none;color:var(--red);">✕</button></div>';
  }
  var elL = document.getElementById('remediosTempLista');
  if (elL) elL.innerHTML = html;
}

function salvarRemedio() {
  var nome = document.getElementById('remNome').value;
  if (!nome) { alert('Preencha o nome do remédio'); return; }
  _remediosTemp.push({
    nome: nome, dose: document.getElementById('remDose').value || '',
    horario: document.getElementById('remHorario').value || '',
    duracao: Number(document.getElementById('remDuracao').value) || 0
  });
  document.getElementById('remNome').value = '';
  document.getElementById('remDose').value = '';
  document.getElementById('remHorario').value = '';
  document.getElementById('remDuracao').value = '';
  fecharModal('modal-remedio');
  renderRemediosTemp();
}
window.salvarRemedio = salvarRemedio;

function removerRemedioTemp(idx) { _remediosTemp.splice(idx, 1); renderRemediosTemp(); }
window.removerRemedioTemp = removerRemedioTemp;

function renderStatsSaude() {
  var doencasTF = filtrarPeriodo(window.ST.tarcisio.doencas, 'inicio', 'saude');
  var doencasAF = filtrarPeriodo(window.ST.aline.doencas, 'inicio', 'saude');
  var html = '<div class="card"><div class="card-title">Resumo do período</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + doencasTF.length + '</div><div class="lbl">Episódios — Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + doencasAF.length + '</div><div class="lbl">Episódios — Aline</div></div>';
  html += '</div></div>';

  var porTipo = {};
  for (var i = 0; i < TIPOS_SAUDE.length; i++) porTipo[TIPOS_SAUDE[i].v] = { tarcisio: 0, aline: 0 };
  for (var j = 0; j < doencasTF.length; j++) { var t1 = doencasTF[j].tipo || 'outro'; if (!porTipo[t1]) porTipo[t1] = { tarcisio: 0, aline: 0 }; porTipo[t1].tarcisio++; }
  for (var k = 0; k < doencasAF.length; k++) { var t2 = doencasAF[k].tipo || 'outro'; if (!porTipo[t2]) porTipo[t2] = { tarcisio: 0, aline: 0 }; porTipo[t2].aline++; }
  html += '<div class="card"><div class="card-title">Por tipo de doença</div><table class="tbl"><tr><th>Tipo</th><th>Tarcísio</th><th>Aline</th></tr>';
  for (var m = 0; m < TIPOS_SAUDE.length; m++) {
    var tv = TIPOS_SAUDE[m].v;
    var c = porTipo[tv];
    if (c.tarcisio === 0 && c.aline === 0) continue;
    html += '<tr><td>' + tipoSaudeLabel(tv) + '</td><td>' + c.tarcisio + '</td><td>' + c.aline + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

function renderListaSaude() {
  var todos = [];
  for (var i = 0; i < window.ST.tarcisio.doencas.length; i++) { var r = window.ST.tarcisio.doencas[i]; r._quem = 'tarcisio'; todos.push(r); }
  for (var j = 0; j < window.ST.aline.doencas.length; j++) { var r2 = window.ST.aline.doencas[j]; r2._quem = 'aline'; todos.push(r2); }
  todos.sort(function (a, b) { return a.inicio < b.inicio ? 1 : -1; });
  var html = '';
  if (todos.length === 0) html = '<div class="li-sub">Nenhum registro ainda.</div>';
  for (var k = 0; k < todos.length; k++) {
    var reg = todos[k];
    var quemLabel = reg._quem === 'tarcisio' ? '👨 Tarcísio' : '👩 Aline';
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + quemLabel + ' — ' + tipoSaudeLabel(reg.tipo) + '</div>';
    html += '<div class="li-sub">' + fmtDate(reg.inicio) + (reg.fim ? ' → ' + fmtDate(reg.fim) : ' (em curso)') + '</div>';
    if (reg.remedios && reg.remedios.length > 0) {
      for (var m = 0; m < reg.remedios.length; m++) {
        html += '<div class="li-sub">💊 ' + esc(reg.remedios[m].nome) + ' — ' + esc(reg.remedios[m].dose) + '</div>';
      }
    }
    if (reg.obs) html += '<div class="li-sub">' + esc(reg.obs) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarSaude(\'' + reg._quem + '\',' + reg.id + ')">✏️</button><button onclick="excluirSaude(\'' + reg._quem + '\',' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('saudeLista').innerHTML = html;
}

function editarSaude(quem, id) {
  window._camposTemp = {};
  var arr = window.ST[quem].doencas;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.saudeQuem = quem;
  window._sel.saudeTipo = reg.tipo;
  window._editId.saude = { quem: quem, id: id };
  window._editBuffer.saude = { inicio: reg.inicio, fim: reg.fim, obs: reg.obs };
  _remediosTemp = (reg.remedios || []).slice();
  limparValoresPendentes(['saudeInicio', 'saudeFim']);
  renderSaude();
}
window.editarSaude = editarSaude;

function salvarSaude() {
  var quem = window._sel.saudeQuem;
  var tipo = window._sel.saudeTipo;
  if (!quem || !tipo) { alert('Selecione quem e o tipo'); return; }
  var editando = window._editId.saude;
  var reg = {
    id: editando ? editando.id : uid(), tipo: tipo,
    inicio: valorPendente('saudeInicio', eb('saude', 'inicio', hojeISO())) || hojeISO(),
    fim: valorPendente('saudeFim', eb('saude', 'fim')) || null,
    remedios: _remediosTemp.slice(),
    obs: document.getElementById('saudeObs').value || '', registradoPor: window._userName || null
  };
  if (editando) {
    var arrAntigo = window.ST[editando.quem].doencas;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.saude = null;
    window._editBuffer.saude = null;
  }
  window.ST[quem].doencas.push(reg);
  window.saveState();
  _remediosTemp = [];
  limparValoresPendentes(['saudeInicio', 'saudeFim']);
  window._sel = {};
  window._camposTemp = {};
  renderSaude();
  fecharModal('modal-form-saude');
  mostrarToast('Episódio registrado ✅');
}
window.salvarSaude = salvarSaude;

function excluirSaude(quem, id) {
  if (!confirm('Excluir este episódio?')) return;
  var arr = window.ST[quem].doencas;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderSaude();
}
window.excluirSaude = excluirSaude;

// ===================== CICLO MENSTRUAL =====================
var FASE_COR = { 'Menstruação': '#FECDD3', 'Folicular': '#D1FAE5', 'Fértil': '#FEF9C3', 'Lútea': '#DCC7F5', 'TPM': '#FFCC99' };
var SINTOMAS_CICLO = ['Cólica', 'TPM', 'Humor baixo', 'Cansaço', 'Energia alta'];

window._cicloMesOffset = 0;
function navCicloMes(delta) {
  window._cicloMesOffset += delta;
  renderCiclo();
}
window.navCicloMes = navCicloMes;
function irParaMesAtualCiclo() {
  window._cicloMesOffset = 0;
  renderCiclo();
}
window.irParaMesAtualCiclo = irParaMesAtualCiclo;

function renderCiclo() {
  var modalAbertoAntes_renderCiclo = modalEstaAberto('modal-form-ciclo');
  var el = document.getElementById('sec-ciclo');
  var editando = window._editId.ciclo;
  var html = '';
  html += renderInsightCicloCard();
  html += '<div class="modal-bg" id="modal-form-ciclo"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-ciclo\')">✕</button><div class="card-title">🌸 ' + (editando ? 'Editar ciclo' : 'Registrar novo ciclo') + '</div>';
  html += '<div class="card-sub">Registre o início assim que a menstruação começar. Quando ela terminar, edite o mesmo registro e preencha o término.</div>';
  html += '<div class="field"><label>Início da menstruação</label>' + campoModalHtml('cicloData', 'date', valorPendente('cicloData', eb('ciclo', 'dataInicio', hojeISO())), 'Início da menstruação', 'renderCiclo') + '</div>';
  html += '<div class="field"><label>Término da menstruação (opcional)</label>' + campoModalHtml('cicloDataFim', 'date', valorPendente('cicloDataFim', eb('ciclo', 'dataFim')), 'Término da menstruação', 'renderCiclo') + '</div>';
  html += '<div class="field"><label>Sintomas (opcional)</label><div class="pill-row">';
  for (var i = 0; i < SINTOMAS_CICLO.length; i++) html += '<button type="button" class="tipo-pill' + pillMultiOn('cicloSintomas', SINTOMAS_CICLO[i]) + '" onclick="selectMulti(\'cicloSintomas\',\'' + SINTOMAS_CICLO[i] + '\',this)">' + SINTOMAS_CICLO[i] + '</button>';
  html += '</div></div>';
  html += '<button class="btn btn-primary" onclick="salvarCiclo()">' + (editando ? 'Salvar edição' : 'Salvar ciclo') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'ciclo\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';

  var fase = calcFaseCiclo(hojeISO(), window.ST.aline.ciclos);
  if (fase) {
    html += '<div class="card"><div class="card-title">Fase atual: ' + fase.emoji + ' ' + fase.fase + '</div>';
    html += '<div class="card-sub">Dia ' + fase.dia + ' de ' + fase.duracao + (fase.duracaoEstimada ? ' (estimado)' : '') + '</div>';
    html += renderCalendarioCiclo();
    html += '</div>';
  }

  html += renderEstimativasCiclo();
  html += renderGraficoCicloCard();
  html += '<div class="card"><div class="card-title">Histórico de ciclos</div><div id="cicloLista"></div></div>';
  el.innerHTML = html;
  renderListaCiclo();
  if (editando || modalAbertoAntes_renderCiclo) abrirModal('modal-form-ciclo');
}

function renderEstimativasCiclo() {
  var ciclos = window.ST.aline.ciclos;
  if (ciclos.length === 0) return '';
  var duracaoMedia = estimarDuracaoMedia(ciclos);
  var menstruacaoMedia = estimarDuracaoMenstruacao(ciclos);
  var ord = ciclosOrdenados(ciclos);
  var completos = ord.length - 1;
  var ultimo = ord[ord.length - 1];
  var previsao = addDias(ultimo.dataInicio, duracaoMedia);
  var html = '<div class="card"><div class="card-title">📈 Estimativas (baseado no histórico)</div>';
  html += '<div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + duracaoMedia + 'd</div><div class="lbl">Duração média do ciclo' + (completos > 0 ? ' (' + completos + ' completo' + (completos > 1 ? 's' : '') + ')' : ' (padrão)') + '</div></div>';
  html += '<div class="stat-box"><div class="num">' + menstruacaoMedia + 'd</div><div class="lbl">Duração média da menstruação</div></div>';
  html += '</div>';
  html += '<div class="li-sub" style="margin-top:10px;">🔮 Próxima menstruação prevista: <b>' + fmtDate(previsao) + '</b></div>';
  html += '</div>';
  return html;
}

function renderCalendarioCiclo() {
  var base = new Date();
  base.setDate(1);
  base.setMonth(base.getMonth() + window._cicloMesOffset);
  var ano = base.getFullYear(), mesIdx = base.getMonth();
  var nomesMes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var primeiroDia = new Date(ano, mesIdx, 1).getDay();
  var totalDias = new Date(ano, mesIdx + 1, 0).getDate();

  var ciclos = window.ST.aline.ciclos;
  var iniciosPorData = {}, fimsPorData = {};
  for (var c = 0; c < ciclos.length; c++) {
    iniciosPorData[ciclos[c].dataInicio] = true;
    if (ciclos[c].dataFim) fimsPorData[ciclos[c].dataFim] = true;
  }
  var intimidadePorData = {};
  var encontros = window.ST.intimidade.encontros;
  for (var e = 0; e < encontros.length; e++) {
    if (encontros[e].consumado === 'sim') intimidadePorData[encontros[e].data] = true;
  }

  var html = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">';
  html += '<button type="button" class="btn btn-ghost" style="padding:6px 12px;" onclick="navCicloMes(-1)">← </button>';
  html += '<div style="font-weight:700;color:var(--txt);">' + nomesMes[mesIdx] + ' de ' + ano + '</div>';
  html += '<button type="button" class="btn btn-ghost" style="padding:6px 12px;" onclick="navCicloMes(1)"> →</button>';
  html += '</div>';
  if (window._cicloMesOffset !== 0) html += '<div style="text-align:center;margin-bottom:8px;"><button type="button" class="btn btn-ghost" style="padding:4px 10px;font-size:11px;" onclick="irParaMesAtualCiclo()">Voltar para hoje</button></div>';
  html += '<div class="cal-grid" style="margin-top:0;">';
  for (var w = 0; w < 7; w++) html += '<div style="text-align:center;font-size:11px;font-weight:700;color:var(--muted);">' + diasSemana[w] + '</div>';
  for (var i = 0; i < primeiroDia; i++) html += '<div></div>';
  for (var d = 1; d <= totalDias; d++) {
    var iso = ano + '-' + pad2(mesIdx + 1) + '-' + pad2(d);
    var f = calcFaseCiclo(iso, ciclos);
    var cor = f ? FASE_COR[f.fase] : '#eee';
    var isToday = iso === hojeISO();
    var marcadores = '';
    if (iniciosPorData[iso]) marcadores += '🩸';
    if (fimsPorData[iso]) marcadores += '🏁';
    if (intimidadePorData[iso]) marcadores += '❤️';
    html += '<div class="cal-day' + (isToday ? ' today' : '') + '" style="background:' + cor + ';flex-direction:column;gap:0;line-height:1.1;">';
    html += '<div>' + d + '</div>';
    if (marcadores) html += '<div style="font-size:8px;">' + marcadores + '</div>';
    html += '</div>';
  }
  html += '</div>';
  html += '<div class="legend">';
  html += '<span><i style="background:#FECDD3;"></i>Menstruação</span>';
  html += '<span><i style="background:#D1FAE5;"></i>Folicular</span>';
  html += '<span><i style="background:#FEF9C3;"></i>Fértil</span>';
  html += '<span><i style="background:#DCC7F5;"></i>Lútea</span>';
  html += '<span><i style="background:#FFCC99;"></i>TPM</span>';
  html += '</div>';
  html += '<div class="legend" style="margin-top:4px;">';
  html += '<span>🩸 Início da menstruação</span>';
  html += '<span>🏁 Término da menstruação</span>';
  html += '<span>❤️ Intimidade consumada</span>';
  html += '</div>';
  return html;
}

function renderListaCiclo() {
  var arr = window.ST.aline.ciclos.slice().sort(function (a, b) { return a.dataInicio < b.dataInicio ? 1 : -1; });
  var html = '';
  if (arr.length === 0) html = '<div class="li-sub">Nenhum ciclo registrado.</div>';
  for (var i = 0; i < arr.length; i++) {
    var reg = arr[i];
    var info = infoCiclo(reg, window.ST.aline.ciclos);
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">🩸 Início: ' + fmtDate(reg.dataInicio) + (reg.dataFim ? ' · 🏁 Término: ' + fmtDate(reg.dataFim) : ' · menstruação em andamento') + '</div>';
    html += '<div class="li-sub">Duração do ciclo: ' + info.duracaoReal + ' dias' + (info.estimado ? ' (estimado)' : '') + '</div>';
    if (reg.sintomas && reg.sintomas.length > 0) html += '<div class="li-sub">' + reg.sintomas.join(', ') + '</div>';
    html += '</div></div>';
    html += '<div class="li-actions"><button onclick="editarCiclo(' + reg.id + ')">✏️</button><button onclick="excluirCiclo(' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('cicloLista').innerHTML = html;
}

function editarCiclo(id) {
  var arr = window.ST.aline.ciclos;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.cicloSintomas = (reg.sintomas || []).slice();
  window._editId.ciclo = { id: id };
  window._editBuffer.ciclo = { dataInicio: reg.dataInicio, dataFim: reg.dataFim };
  limparValoresPendentes(['cicloData', 'cicloDataFim']);
  renderCiclo();
}
window.editarCiclo = editarCiclo;

function salvarCiclo() {
  var data = valorPendente('cicloData', eb('ciclo', 'dataInicio', hojeISO()));
  if (!data) { alert('Preencha a data em que a menstruação começou'); return; }
  var dataFim = valorPendente('cicloDataFim', eb('ciclo', 'dataFim')) || null;
  if (dataFim && dataFim < data) { alert('A data de término não pode ser antes do início'); return; }
  var editando = window._editId.ciclo;
  var reg = {
    id: editando ? editando.id : uid(), dataInicio: data, dataFim: dataFim,
    sintomas: window._sel.cicloSintomas || []
  };
  if (editando) {
    var arrAntigo = window.ST.aline.ciclos;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.ciclo = null;
    window._editBuffer.ciclo = null;
  }
  window.ST.aline.ciclos.push(reg);
  window.saveState();
  window._sel = {};
  limparValoresPendentes(['cicloData', 'cicloDataFim']);
  renderCiclo();
  fecharModal('modal-form-ciclo');
  mostrarToast('Ciclo registrado ✅');
}
window.salvarCiclo = salvarCiclo;

function excluirCiclo(id) {
  if (!confirm('Excluir este ciclo?')) return;
  var arr = window.ST.aline.ciclos;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderCiclo();
}
window.excluirCiclo = excluirCiclo;

// ===================== ÁLCOOL =====================
var TIPOS_BEBIDA = [
  { v: 'cerveja', l: '🍺 Cerveja' }, { v: 'vinho', l: '🍷 Vinho' },
  { v: 'espumante', l: '🥂 Espumante' }, { v: 'drink', l: '🍹 Drink' },
  { v: 'whisky', l: '🥃 Whisky' }, { v: 'vodka', l: '🍸 Vodka' },
  { v: 'ice', l: '🧊 Ice' }, { v: 'cachaca', l: '🍶 Cachaça' },
  { v: 'caipirinha', l: '🍈 Caipirinha' }, { v: 'old_fashioned', l: '🥃 Old Fashioned' },
  { v: 'outro', l: '🫧 Outro' }
];
var NIVEIS_ALCOOL = [
  { v: 'pouco', l: 'Pouco', d: '1 a 2', dose: 1.5 },
  { v: 'medio', l: 'Médio', d: '2 a 4', dose: 3 },
  { v: 'muito', l: 'Muito', d: '4 a 6', dose: 5 },
  { v: 'exagerado', l: 'Exagerado', d: 'mais de 6', dose: 8 }
];
var PERIODOS_DIA = [
  { v: 'manha', l: '🌅 Manhã' }, { v: 'tarde', l: '☀️ Tarde' },
  { v: 'noite', l: '🌙 Noite' }, { v: 'madrugada', l: '🌌 Madrugada' }
];
function nivelAlcoolDe(reg) {
  if (reg.nivel) return reg.nivel;
  var q = reg.quantidade || 0;
  if (q <= 0) return null;
  if (q <= 2) return 'pouco';
  if (q <= 4) return 'medio';
  if (q <= 6) return 'muito';
  return 'exagerado';
}
function nivelAlcoolInfo(v) { for (var i = 0; i < NIVEIS_ALCOOL.length; i++) if (NIVEIS_ALCOOL[i].v === v) return NIVEIS_ALCOOL[i]; return null; }
function dosesAlcool(reg) {
  if (reg.nivel) { var n = nivelAlcoolInfo(reg.nivel); return n ? n.dose : 0; }
  return reg.quantidade || 0;
}
function periodoDiaDe(reg) {
  if (reg.periodo) return reg.periodo;
  if (!reg.hora) return null;
  var h = parseInt(reg.hora.substring(0, 2), 10);
  if (isNaN(h)) return null;
  if (h < 6) return 'madrugada';
  if (h < 12) return 'manha';
  if (h < 18) return 'tarde';
  return 'noite';
}
function periodoDiaLabel(v) { for (var i = 0; i < PERIODOS_DIA.length; i++) if (PERIODOS_DIA[i].v === v) return PERIODOS_DIA[i].l; return ''; }
function periodoAtualDia() {
  var h = new Date().getHours();
  return h < 6 ? 'madrugada' : h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite';
}
function tipoBebidaLabel(v) { for (var i = 0; i < TIPOS_BEBIDA.length; i++) if (TIPOS_BEBIDA[i].v === v) return TIPOS_BEBIDA[i].l; return v; }

function renderAlcool() {
  var modalAbertoAntes_renderAlcool = modalEstaAberto('modal-form-alcool');
  var el = document.getElementById('sec-alcool');
  var editando = window._editId.alcool;
  var html = '';
  html += renderInsightAlcoolCard();
  html += '<div class="modal-bg" id="modal-form-alcool"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-alcool\')">✕</button><div class="card-title">🍺 ' + (editando ? 'Editar registro' : 'Registrar consumo') + '</div>';
  html += '<div class="field"><div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('alcoolQuem', 'tarcisio') + '" onclick="selectSingle(\'alcoolQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('alcoolQuem', 'aline') + '" onclick="selectSingle(\'alcoolQuem\',\'aline\',this)">👩 Aline</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('alcoolQuem', 'juntos') + '" onclick="selectSingle(\'alcoolQuem\',\'juntos\',this)">👫 Juntos</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Bebida</label><div class="pill-row">';
  for (var i = 0; i < TIPOS_BEBIDA.length; i++) html += '<button type="button" class="tipo-pill' + pillOn('alcoolBebida', TIPOS_BEBIDA[i].v) + '" onclick="selectSingle(\'alcoolBebida\',\'' + TIPOS_BEBIDA[i].v + '\',this)">' + TIPOS_BEBIDA[i].l + '</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Quantidade (copos/doses/unidades)</label><div class="pill-row">';
  for (var ni = 0; ni < NIVEIS_ALCOOL.length; ni++) html += '<button type="button" class="tipo-pill' + pillOn('alcoolNivel', NIVEIS_ALCOOL[ni].v) + '" onclick="selectSingle(\'alcoolNivel\',\'' + NIVEIS_ALCOOL[ni].v + '\',this)">' + NIVEIS_ALCOOL[ni].l + ' <small style="opacity:.7;">(' + NIVEIS_ALCOOL[ni].d + ')</small></button>';
  html += '</div></div>';
  html += '<div class="field"><label>Acompanhamento</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'energetico') + '" onclick="selectMulti(\'alcoolAcomp\',\'energetico\',this)">Energético</button>';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'refrigerante') + '" onclick="selectMulti(\'alcoolAcomp\',\'refrigerante\',this)">Refrigerante</button>';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'suco') + '" onclick="selectMulti(\'alcoolAcomp\',\'suco\',this)">Suco</button>';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'puro') + '" onclick="selectMulti(\'alcoolAcomp\',\'puro\',this)">Puro</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Data</label>' + campoModalHtml('alcoolData', 'date', valorPendente('alcoolData', eb('alcool', 'data', hojeISO())), 'Data do consumo', 'renderAlcool') + '</div>';
  html += '<div class="field"><label>Período do dia</label><div class="pill-row">';
  for (var pi = 0; pi < PERIODOS_DIA.length; pi++) html += '<button type="button" class="tipo-pill' + pillOn('alcoolPeriodo', PERIODOS_DIA[pi].v) + '" onclick="selectSingle(\'alcoolPeriodo\',\'' + PERIODOS_DIA[pi].v + '\',this)">' + PERIODOS_DIA[pi].l + '</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Contexto (opcional)</label><input class="input" id="alcoolContexto" placeholder="Onde foi, ocasião" value="' + valorCampo('alcoolContexto', eb('alcool', 'contexto')) + '"></div>';
  html += '<button class="btn btn-primary" onclick="salvarAlcool()">' + (editando ? 'Salvar edição' : 'Salvar registro') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'alcool\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';
  html += '<div class="card"><div class="card-title">Estatísticas</div>' + renderPeriodoPicker('alcool') + '</div>';
  html += renderStatsAlcool();
  html += renderGraficoBarrasAlcool();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="alcoolLista"></div></div>';
  el.innerHTML = html;
  renderListaAlcool();
  if (editando || modalAbertoAntes_renderAlcool) abrirModal('modal-form-alcool');
}

function renderStatsAlcool() {
  var alcoolTF = filtrarPeriodo(window.ST.tarcisio.alcool, 'data', 'alcool');
  var alcoolAF = filtrarPeriodo(window.ST.aline.alcool, 'data', 'alcool');
  var html = '<div class="card"><div class="card-title">Resumo do período</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + alcoolTF.length + '</div><div class="lbl">Registros — Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + alcoolAF.length + '</div><div class="lbl">Registros — Aline</div></div>';
  html += '</div></div>';

  var porTipo = {};
  for (var i = 0; i < TIPOS_BEBIDA.length; i++) porTipo[TIPOS_BEBIDA[i].v] = { contagem: 0, quantidade: 0 };
  var todos = alcoolTF.concat(alcoolAF);
  for (var j = 0; j < todos.length; j++) {
    var tv = todos[j].bebida || 'outro';
    if (!porTipo[tv]) porTipo[tv] = { contagem: 0, quantidade: 0 };
    porTipo[tv].contagem++;
    porTipo[tv].quantidade += dosesAlcool(todos[j]);
  }
  html += '<div class="card"><div class="card-title">Por tipo de bebida</div><table class="tbl"><tr><th>Bebida</th><th>Registros</th><th>Doses (aprox.)</th></tr>';
  for (var k = 0; k < TIPOS_BEBIDA.length; k++) {
    var tv2 = TIPOS_BEBIDA[k].v;
    var c = porTipo[tv2];
    if (c.contagem === 0) continue;
    html += '<tr><td>' + tipoBebidaLabel(tv2) + '</td><td>' + c.contagem + '</td><td>' + fmt1(c.quantidade) + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

function renderListaAlcool() {
  var todos = [];
  for (var i = 0; i < window.ST.tarcisio.alcool.length; i++) { var r = window.ST.tarcisio.alcool[i]; r._quem = 'tarcisio'; todos.push(r); }
  for (var j = 0; j < window.ST.aline.alcool.length; j++) { var r2 = window.ST.aline.alcool[j]; r2._quem = 'aline'; todos.push(r2); }
  todos.sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (todos.length === 0) html = '<div class="li-sub">Nenhum registro ainda.</div>';
  var quemLabelMap = { tarcisio: '👨 Tarcísio', aline: '👩 Aline', juntos: '👫 Juntos' };
  for (var k = 0; k < todos.length; k++) {
    var reg = todos[k];
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + (quemLabelMap[reg._quem] || quemLabelMap[reg.quem]) + ' — ' + tipoBebidaLabel(reg.bebida) + '</div>';
    html += '<div class="li-sub">' + fmtDate(reg.data) + (periodoDiaDe(reg) ? ' · ' + periodoDiaLabel(periodoDiaDe(reg)) : '') + (nivelAlcoolDe(reg) ? ' · ' + nivelAlcoolInfo(nivelAlcoolDe(reg)).l : '') + '</div>';
    if (reg.contexto) html += '<div class="li-sub">' + esc(reg.contexto) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarAlcool(\'' + reg._quem + '\',' + reg.id + ')">✏️</button><button onclick="excluirAlcool(\'' + reg._quem + '\',' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('alcoolLista').innerHTML = html;
}

function editarAlcool(quemArmazenado, id) {
  window._camposTemp = {};
  var arr = window.ST[quemArmazenado].alcool;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.alcoolQuem = reg.quem || quemArmazenado;
  window._sel.alcoolBebida = reg.bebida;
  window._sel.alcoolNivel = nivelAlcoolDe(reg);
  window._sel.alcoolPeriodo = periodoDiaDe(reg);
  window._sel.alcoolAcomp = (reg.acompanhamento || []).slice();
  window._editId.alcool = { quem: quemArmazenado, id: id };
  window._editBuffer.alcool = { data: reg.data, contexto: reg.contexto };
  limparValoresPendentes(['alcoolData']);
  renderAlcool();
}
window.editarAlcool = editarAlcool;

function salvarAlcool() {
  var quem = window._sel.alcoolQuem;
  var bebida = window._sel.alcoolBebida;
  if (!quem || !bebida) { alert('Selecione quem e a bebida'); return; }
  var editando = window._editId.alcool;
  var nivel = window._sel.alcoolNivel;
  if (!nivel) { alert('Selecione a quantidade'); return; }
  var dataVal = valorPendente('alcoolData', eb('alcool', 'data', hojeISO())) || hojeISO();
  var reg = {
    id: editando ? editando.id : uid(), data: dataVal,
    periodo: window._sel.alcoolPeriodo || periodoAtualDia(),
    bebida: bebida, nivel: nivel, acompanhamento: window._sel.alcoolAcomp || [],
    contexto: document.getElementById('alcoolContexto').value || '', registradoPor: window._userName || null
  };
  var alvo = quem === 'juntos' ? 'tarcisio' : quem;
  reg.quem = quem;
  if (editando) {
    var arrAntigo = window.ST[editando.quem].alcool;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.alcool = null;
    window._editBuffer.alcool = null;
  }
  window.ST[alvo].alcool.push(reg);
  window.saveState();
  limparValoresPendentes(['alcoolData']);
  window._sel = {};
  window._camposTemp = {};
  renderAlcool();
  fecharModal('modal-form-alcool');
  mostrarToast('Consumo registrado ✅');
}
window.salvarAlcool = salvarAlcool;

function excluirAlcool(quemArmazenado, id) {
  if (!confirm('Excluir este registro?')) return;
  var arr = window.ST[quemArmazenado].alcool;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderAlcool();
}
window.excluirAlcool = excluirAlcool;

// ===================== COMPARATIVO =====================
window._periodoAtivo = 'mes';
function setPeriodo(p, el) {
  window._periodoAtivo = p;
  var btns = el.parentElement.children;
  for (var i = 0; i < btns.length; i++) btns[i].classList.remove('on');
  el.classList.add('on');
  renderComparativo();
}
window.setPeriodo = setPeriodo;

function dataDentroPeriodo(iso) {
  var p = window._periodoAtivo;
  if (p === 'tudo') return true;
  var hoje = hojeISO();
  if (p === 'semana') return diffDias(iso, hoje) <= 7 && diffDias(iso, hoje) >= 0;
  if (p === 'mes') return diffDias(iso, hoje) <= 31 && diffDias(iso, hoje) >= 0;
  return true;
}

function filtrar(arr, campoData) {
  var out = [];
  for (var i = 0; i < arr.length; i++) if (dataDentroPeriodo(arr[i][campoData])) out.push(arr[i]);
  return out;
}

function renderComparativo() {
  var el = document.getElementById('sec-comparativo');
  var html = '';
  html += '<div class="period-pick">';
  html += '<button class="on" onclick="setPeriodo(\'semana\',this)">Semana</button>';
  html += '<button onclick="setPeriodo(\'mes\',this)">Mês</button>';
  html += '<button onclick="setPeriodo(\'tudo\',this)">Tudo</button>';
  html += '</div>';

  var treinoT = filtrar(window.ST.tarcisio.treinos, 'data');
  var treinoA = filtrar(window.ST.aline.treinos, 'data');
  var saudeT = filtrar(window.ST.tarcisio.doencas, 'inicio');
  var saudeA = filtrar(window.ST.aline.doencas, 'inicio');
  var alcoolT = filtrar(window.ST.tarcisio.alcool, 'data');
  var alcoolA = filtrar(window.ST.aline.alcool, 'data');

  html += '<div class="card"><div class="card-title">🏃 Atividade física</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + treinoT.length + '</div><div class="lbl">Treinos Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + treinoA.length + '</div><div class="lbl">Treinos Aline</div></div>';
  html += '</div></div>';

  html += '<div class="card"><div class="card-title">🏥 Saúde</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + saudeT.length + '</div><div class="lbl">Episódios Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + saudeA.length + '</div><div class="lbl">Episódios Aline</div></div>';
  html += '</div></div>';

  html += '<div class="card"><div class="card-title">🍺 Álcool</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + alcoolT.length + '</div><div class="lbl">Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + alcoolA.length + '</div><div class="lbl">Aline</div></div>';
  html += '</div></div>';

  html += renderEvolucaoMensal();
  el.innerHTML = html;
}

function chaveMs(iso) { var p = iso.split('-'); return p[0] + '-' + p[1]; }

function renderEvolucaoMensal() {
  var meses = {};
  function reg(iso, campo, quem, valor) {
    var k = chaveMs(iso);
    if (!meses[k]) meses[k] = { tarcisio: {}, aline: {} };
    meses[k][quem][campo] = meses[k][quem][campo] || [];
    meses[k][quem][campo].push(valor);
  }
  for (var k = 0; k < window.ST.tarcisio.treinos.length; k++) reg(window.ST.tarcisio.treinos[k].data, 'treino', 'tarcisio', 1);
  for (var l = 0; l < window.ST.aline.treinos.length; l++) reg(window.ST.aline.treinos[l].data, 'treino', 'aline', 1);
  for (var m = 0; m < window.ST.tarcisio.doencas.length; m++) reg(window.ST.tarcisio.doencas[m].inicio, 'saude', 'tarcisio', 1);
  for (var n = 0; n < window.ST.aline.doencas.length; n++) reg(window.ST.aline.doencas[n].inicio, 'saude', 'aline', 1);

  var chaves = Object.keys(meses).sort();
  var html = '<div class="card"><div class="card-title">Evolução mês a mês</div>';
  html += '<table class="tbl"><tr><th>Mês</th><th>Treinos T</th><th>Treinos A</th><th>Saúde T</th><th>Saúde A</th></tr>';
  for (var o = 0; o < chaves.length; o++) {
    var ch = chaves[o];
    var mm = meses[ch];
    var tT = mm.tarcisio.treino ? mm.tarcisio.treino.length : 0;
    var tA = mm.aline.treino ? mm.aline.treino.length : 0;
    var hT = mm.tarcisio.saude ? mm.tarcisio.saude.length : 0;
    var hA = mm.aline.saude ? mm.aline.saude.length : 0;
    html += '<tr><td>' + ch + '</td><td>' + tT + '</td><td>' + tA + '</td><td>' + hT + '</td><td>' + hA + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

// ===================== INSIGHTS (correlações fixas) =====================
function renderInsights() {
  var el = document.getElementById('sec-insights');
  var html = '';

  var ordem5 = ['Menstruação', 'Folicular', 'Fértil', 'Lútea', 'TPM'];
  var encontros = window.ST.intimidade.encontros;

  // Bloco: fase do ciclo vs intimidade
  var contFase = {}; for (var m3 = 0; m3 < ordem5.length; m3++) contFase[ordem5[m3]] = { consumado: 0, naoConsumado: 0 };
  for (var e = 0; e < encontros.length; e++) {
    var fe = calcFaseCiclo(encontros[e].data, window.ST.aline.ciclos);
    if (!fe) continue;
    if (encontros[e].consumado === 'sim') contFase[fe.fase].consumado++; else contFase[fe.fase].naoConsumado++;
  }
  var html6 = '<div class="card"><div class="card-title">Fase do ciclo vs intimidade</div><table class="tbl"><tr><th>Fase</th><th>Consumados</th><th>Não consumados</th></tr>';
  for (var m4 = 0; m4 < ordem5.length; m4++) { var cf = contFase[ordem5[m4]]; html6 += '<tr><td>' + ordem5[m4] + '</td><td>' + cf.consumado + '</td><td>' + cf.naoConsumado + '</td></tr>'; }
  html6 += '</table></div>';
  html += html6;

  // Bloco: iniciativa por fase
  var inicPorFase = {}; for (var m5 = 0; m5 < ordem5.length; m5++) inicPorFase[ordem5[m5]] = { tarcisio: 0, aline: 0, mutuo: 0 };
  for (var e3 = 0; e3 < encontros.length; e3++) {
    var fe2 = calcFaseCiclo(encontros[e3].data, window.ST.aline.ciclos);
    if (!fe2) continue;
    inicPorFase[fe2.fase][encontros[e3].iniciativa] = (inicPorFase[fe2.fase][encontros[e3].iniciativa] || 0) + 1;
  }
  var html8 = '<div class="card"><div class="card-title">Iniciativa por fase do ciclo</div><table class="tbl"><tr><th>Fase</th><th>Tarcísio</th><th>Aline</th><th>Mútuo</th></tr>';
  for (var m6 = 0; m6 < ordem5.length; m6++) { var ip = inicPorFase[ordem5[m6]]; html8 += '<tr><td>' + ordem5[m6] + '</td><td>' + (ip.tarcisio || 0) + '</td><td>' + (ip.aline || 0) + '</td><td>' + (ip.mutuo || 0) + '</td></tr>'; }
  html8 += '</table></div>';
  html += html8;

  html += '<div class="card"><div class="card-title">✨ Análise por IA (opcional)</div>';
  html += '<button class="btn btn-primary" onclick="gerarInsightsIA()">Gerar análise com IA</button>';
  html += '<div id="insightsIAResultado" style="margin-top:12px;"></div></div>';

  html += '<div class="card"><div class="card-title">Histórico de análises</div><div id="insightsHistorico"></div></div>';
  el.innerHTML = html;
  renderHistoricoInsights();
}

function renderHistoricoInsights() {
  var arr = window.ST.insights.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (arr.length === 0) html = '<div class="li-sub">Nenhuma análise gerada ainda.</div>';
  for (var i = 0; i < arr.length; i++) {
    var r = arr[i];
    html += '<div class="list-item"><div><div class="li-main">' + fmtDate(r.data) + '</div><div class="ai-box">' + esc(r.texto) + '</div></div>';
    html += '<div class="li-actions"><button onclick="excluirInsight(' + r.id + ')">🗑</button></div></div>';
  }
  document.getElementById('insightsHistorico').innerHTML = html;
}

function excluirInsight(id) {
  var arr = window.ST.insights;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderInsights();
}
window.excluirInsight = excluirInsight;

async function gerarInsightsIA() {
  var resEl = document.getElementById('insightsIAResultado');
  resEl.innerHTML = '<div class="li-sub">Gerando análise...</div>';
  try {
    var token = await window._getIdToken();
    var resp = await fetch(window.FUNCTION_URL_INSIGHTS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ dados: window.ST })
    });
    var data = await resp.json();
    var texto = data.resultado || 'Não foi possível gerar a análise.';
    resEl.innerHTML = '<div class="ai-box">' + esc(texto) + '</div>';
    window.ST.insights.push({ id: uid(), data: hojeISO(), texto: texto });
    window.saveState();
    renderHistoricoInsights();
  } catch (e) {
    resEl.innerHTML = '<div class="li-sub">Erro ao gerar análise. Verifique a Cloud Function.</div>';
  }
}
window.gerarInsightsIA = gerarInsightsIA;

// ===================== RESUMO IA (semanal) =====================
function renderResumo() {
  var el = document.getElementById('sec-resumo');
  var html = '';
  html += '<div class="card"><div class="card-title">✨ Resumo semanal do casal</div>';
  html += '<div class="card-sub">Gera uma análise da última semana com sugestões práticas</div>';
  html += '<button class="btn btn-primary" onclick="gerarResumoIA()">Gerar resumo da semana</button>';
  html += '<div id="resumoIAResultado" style="margin-top:12px;"></div></div>';
  html += '<div class="card"><div class="card-title">Histórico de resumos</div><div id="resumoHistorico"></div></div>';
  el.innerHTML = html;
  renderHistoricoResumo();
}

function renderHistoricoResumo() {
  var arr = window.ST.resumos.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (arr.length === 0) html = '<div class="li-sub">Nenhum resumo gerado ainda.</div>';
  for (var i = 0; i < arr.length; i++) {
    var r = arr[i];
    html += '<div class="list-item"><div><div class="li-main">' + fmtDate(r.data) + (r.periodo ? ' — ' + esc(r.periodo) : '') + '</div><div class="ai-box">' + esc(r.texto) + '</div></div>';
    html += '<div class="li-actions"><button onclick="excluirResumo(' + r.id + ')">🗑</button></div></div>';
  }
  document.getElementById('resumoHistorico').innerHTML = html;
}

function excluirResumo(id) {
  var arr = window.ST.resumos;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderResumo();
}
window.excluirResumo = excluirResumo;

async function gerarResumoIA() {
  var resEl = document.getElementById('resumoIAResultado');
  resEl.innerHTML = '<div class="li-sub">Gerando resumo...</div>';
  try {
    var token = await window._getIdToken();
    var resp = await fetch(window.FUNCTION_URL_RESUMO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ dados: window.ST })
    });
    var data = await resp.json();
    var texto = data.resultado || 'Não foi possível gerar o resumo.';
    resEl.innerHTML = '<div class="ai-box">' + esc(texto) + '</div>';
    window.ST.resumos.push({ id: uid(), data: hojeISO(), periodo: 'Últimos 7 dias', texto: texto });
    window.saveState();
    renderHistoricoResumo();
  } catch (e) {
    resEl.innerHTML = '<div class="li-sub">Erro ao gerar resumo. Verifique a Cloud Function.</div>';
  }
}
window.gerarResumoIA = gerarResumoIA;

// ===================== LEITURA DA BÍBLIA =====================
function renderBiblia() {
  var modalAbertoAntes_renderBiblia = modalEstaAberto('modal-form-biblia');
  var el = document.getElementById('sec-biblia');
  if (!el) return;
  var editando = window._editId.biblia;
  var html = '';
  html += renderInsightBibliaCard();
  html += '<div class="modal-bg" id="modal-form-biblia"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-biblia\')">✕</button><div class="card-title">📖 ' + (editando ? 'Editar leitura' : 'Registrar leitura') + '</div>';
  html += '<div class="field"><div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('bibliaQuem', 'tarcisio') + '" onclick="selectSingle(\'bibliaQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('bibliaQuem', 'aline') + '" onclick="selectSingle(\'bibliaQuem\',\'aline\',this)">👩 Aline</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('bibliaQuem', 'casal') + '" onclick="selectSingle(\'bibliaQuem\',\'casal\',this)">👫 Casal</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('bibliaQuem', 'familia') + '" onclick="selectSingle(\'bibliaQuem\',\'familia\',this)">👨‍👩‍👦‍👦 Família</button>';
  html += '</div></div>';
  html += '<div class="row2">';
  html += '<div class="field"><label>Livro</label><input class="input" id="bibliaLivro" placeholder="Ex: Salmos" value="' + valorCampo('bibliaLivro', eb('biblia', 'livro')) + '"></div>';
  html += '<div class="field"><label>Capítulo(s)</label><input class="input" id="bibliaCapitulo" placeholder="Ex: 23 ou 1-3" value="' + valorCampo('bibliaCapitulo', eb('biblia', 'capitulo')) + '"></div>';
  html += '</div>';
  var bibliaMaisAberto = !!(editando || valorCampo('bibliaVersiculo', eb('biblia', 'versiculo')) || valorCampo('bibliaObs', eb('biblia', 'obs')) || valorPendente('bibliaData', eb('biblia', 'data', hojeISO())) !== hojeISO());
  html += '<details class="mais-detalhes"' + (bibliaMaisAberto ? ' open' : '') + '><summary>Mais detalhes (versículo, data, reflexão)</summary>';
  html += '<div class="field"><label>Versículo(s) (opcional)</label><input class="input" id="bibliaVersiculo" placeholder="Ex: 1-6" value="' + valorCampo('bibliaVersiculo', eb('biblia', 'versiculo')) + '"></div>';
  html += '<div class="field"><label>Data</label>' + campoModalHtml('bibliaData', 'date', valorPendente('bibliaData', eb('biblia', 'data', hojeISO())), 'Data da leitura', 'renderBiblia') + '</div>';
  html += '<div class="field"><label>Reflexão / observação (opcional)</label><textarea class="input" id="bibliaObs">' + valorCampo('bibliaObs', eb('biblia', 'obs')) + '</textarea></div>';
  html += '</details>';
  html += '<button class="btn btn-primary" onclick="salvarBiblia()">' + (editando ? 'Salvar edição' : 'Salvar leitura') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'biblia\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';
  html += renderStatsBiblia();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="bibliaLista"></div></div>';
  el.innerHTML = html;
  renderListaBiblia();
  if (editando || modalAbertoAntes_renderBiblia) abrirModal('modal-form-biblia');
}

function bibliaQuemLabel(v) {
  if (v === 'tarcisio') return '👨 Tarcísio';
  if (v === 'aline') return '👩 Aline';
  if (v === 'familia') return '👨‍👩‍👦‍👦 Família';
  return '👫 Casal';
}

function renderStatsBiblia() {
  var arr = window.ST.biblia.leituras;
  var cont = { tarcisio: 0, aline: 0, casal: 0, familia: 0 };
  for (var i = 0; i < arr.length; i++) cont[arr[i].quem] = (cont[arr[i].quem] || 0) + 1;
  var html = '<div class="card"><div class="card-title">Estatísticas</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + arr.length + '</div><div class="lbl">Total de leituras</div></div>';
  html += '<div class="stat-box"><div class="num">' + (cont.tarcisio || 0) + ' / ' + (cont.aline || 0) + '</div><div class="lbl">Tarcísio / Aline</div></div>';
  html += '</div></div>';
  return html;
}

function renderListaBiblia() {
  var arr = window.ST.biblia.leituras.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (arr.length === 0) html = '<div class="li-sub">Nenhuma leitura registrada ainda.</div>';
  for (var i = 0; i < arr.length; i++) {
    var reg = arr[i];
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + esc(reg.livro) + ' ' + esc(reg.capitulo) + (reg.versiculo ? ':' + esc(reg.versiculo) : '') + ' — ' + bibliaQuemLabel(reg.quem) + '</div>';
    html += '<div class="li-sub">' + fmtDate(reg.data) + '</div>';
    if (reg.obs) html += '<div class="li-sub">' + esc(reg.obs) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarBiblia(' + reg.id + ')">✏️</button><button onclick="excluirBiblia(' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('bibliaLista').innerHTML = html;
}

function editarBiblia(id) {
  window._camposTemp = {};
  var arr = window.ST.biblia.leituras;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.bibliaQuem = reg.quem;
  window._editId.biblia = { id: id };
  window._editBuffer.biblia = { livro: reg.livro, capitulo: reg.capitulo, versiculo: reg.versiculo, data: reg.data, obs: reg.obs };
  limparValoresPendentes(['bibliaData']);
  renderBiblia();
}
window.editarBiblia = editarBiblia;

function salvarBiblia() {
  var quem = window._sel.bibliaQuem;
  var livro = document.getElementById('bibliaLivro').value;
  if (!quem) { alert('Selecione quem fez a leitura'); return; }
  if (!livro) { alert('Preencha o livro'); return; }
  var editando = window._editId.biblia;
  var reg = {
    id: editando ? editando.id : uid(), quem: quem, livro: livro,
    capitulo: document.getElementById('bibliaCapitulo').value || '',
    versiculo: document.getElementById('bibliaVersiculo').value || '',
    data: valorPendente('bibliaData', eb('biblia', 'data', hojeISO())) || hojeISO(),
    obs: document.getElementById('bibliaObs').value || ''
  };
  if (editando) {
    var arrAntigo = window.ST.biblia.leituras;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.biblia = null;
    window._editBuffer.biblia = null;
  }
  window.ST.biblia.leituras.push(reg);
  window.saveState();
  limparValoresPendentes(['bibliaData']);
  window._sel = {};
  window._camposTemp = {};
  renderBiblia();
  fecharModal('modal-form-biblia');
  mostrarToast('Leitura registrada ✅');
}
window.salvarBiblia = salvarBiblia;

function excluirBiblia(id) {
  if (!confirm('Excluir esta leitura?')) return;
  var arr = window.ST.biblia.leituras;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderBiblia();
}
window.excluirBiblia = excluirBiblia;

// ===================== REGISTRO DE RERENDER PARA FILTROS DE PERÍODO =====================
registrarRerender('treino', renderTreino);
registrarRerender('viagens', renderViagens);
registrarRerender('intimidade', renderIntimidade);
registrarRerender('saude', renderSaude);
registrarRerender('alcool', renderAlcool);

// ===================== REGISTRO DE RERENDER PARA CANCELAR EDIÇÃO =====================
MAPA_RERENDER_MODULO.treino = renderTreino;
MAPA_RERENDER_MODULO.intimidade = renderIntimidade;
MAPA_RERENDER_MODULO.saude = renderSaude;
MAPA_RERENDER_MODULO.ciclo = renderCiclo;
MAPA_RERENDER_MODULO.alcool = renderAlcool;
MAPA_RERENDER_MODULO.biblia = renderBiblia;
MAPA_RERENDER_MODULO.corpo = renderCorpo;

// ===================== CORPO / MEDIDAS =====================
window._corpoFotosExistentes = []; // URLs já salvas (ao editar)
window._corpoFotosNovas = []; // { blob, previewUrl } pendentes de upload
window._corpoCamposTemp = {}; // preserva campos digitados entre re-renders parciais (ex: ao anexar foto)
window._corpoGraficoMetrica = window._corpoGraficoMetrica || 'peso';

function limparFotosCorpoTemp() {
  window._corpoFotosExistentes = [];
  window._corpoFotosNovas = [];
}

var CAMPOS_CORPO_TEXTO = ['corpoPeso', 'corpoAltura', 'corpoCintura', 'corpoQuadril', 'corpoCoxa', 'corpoBraco', 'corpoObs'];

function capturarCamposCorpo() {
  for (var i = 0; i < CAMPOS_CORPO_TEXTO.length; i++) {
    var elC = document.getElementById(CAMPOS_CORPO_TEXTO[i]);
    if (elC) window._corpoCamposTemp[CAMPOS_CORPO_TEXTO[i]] = elC.value;
  }
}
function valorCampoCorpo(id, padrao) {
  if (window._corpoCamposTemp[id] !== undefined) return window._corpoCamposTemp[id];
  return padrao === undefined ? '' : padrao;
}

function renderCorpo() {
  var modalAbertoAntes_renderCorpo = modalEstaAberto('modal-form-corpo');
  var el = document.getElementById('sec-corpo');
  var editando = window._editId.corpo;
  var html = '';
  html += renderInsightPesoCard();
  html += '<div class="modal-bg" id="modal-form-corpo"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-corpo\')">✕</button><div class="card-title">📏 ' + (editando ? 'Editar medição' : 'Registrar medição') + '</div>';
  html += '<div class="field"><div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('corpoQuem', 'tarcisio') + '" onclick="selectSingle(\'corpoQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('corpoQuem', 'aline') + '" onclick="selectSingle(\'corpoQuem\',\'aline\',this)">👩 Aline</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Data</label>' + campoModalHtml('corpoData', 'date', valorPendente('corpoData', eb('corpo', 'data', hojeISO())), 'Data da medição', 'renderCorpo') + '</div>';
  html += '<div class="field"><label>Peso (kg)</label><input class="input" type="number" step="0.1" id="corpoPeso" value="' + valorCampoCorpo('corpoPeso', eb('corpo', 'peso')) + '"></div>';
  var corpoMaisAberto = !!(valorCampoCorpo('corpoCintura', eb('corpo', 'cintura')) || valorCampoCorpo('corpoQuadril', eb('corpo', 'quadril')) || valorCampoCorpo('corpoCoxa', eb('corpo', 'coxa')) || valorCampoCorpo('corpoBraco', eb('corpo', 'braco')));
  html += '<details class="mais-detalhes"' + (corpoMaisAberto ? ' open' : '') + '><summary>Altura e medidas (opcional)</summary>';
  html += '<div class="field"><label>Altura (cm) — será lembrada</label><input class="input" type="number" id="corpoAltura" value="' + valorCampoCorpo('corpoAltura', eb('corpo', 'altura', ultimaAlturaCorpo(window._sel.corpoQuem))) + '"></div>';
  html += '<div class="field"><label>Cintura (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoCintura" value="' + valorCampoCorpo('corpoCintura', eb('corpo', 'cintura')) + '"></div>';
  html += '<div class="field"><label>Quadril (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoQuadril" value="' + valorCampoCorpo('corpoQuadril', eb('corpo', 'quadril')) + '"></div>';
  html += '<div class="field"><label>Coxa (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoCoxa" value="' + valorCampoCorpo('corpoCoxa', eb('corpo', 'coxa')) + '"></div>';
  html += '<div class="field"><label>Braço (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoBraco" value="' + valorCampoCorpo('corpoBraco', eb('corpo', 'braco')) + '"></div>';
  html += '</details>';

  var totalFotos = window._corpoFotosExistentes.length + window._corpoFotosNovas.length;
  html += '<div class="field"><label>Fotos (até 5, opcional) — ' + totalFotos + '/5</label>';
  if (totalFotos < 5) html += '<input type="file" accept="image/*" id="corpoFotoInput" class="input" onchange="selecionarFotoCorpo(this)">';
  else html += '<div class="li-sub">Limite de 5 fotos atingido. Remova uma para adicionar outra.</div>';
  if (totalFotos > 0) {
    html += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">';
    for (var e = 0; e < window._corpoFotosExistentes.length; e++) {
      html += '<div style="position:relative;"><img src="' + window._corpoFotosExistentes[e] + '" style="width:90px;height:90px;object-fit:cover;border-radius:10px;">';
      html += '<button type="button" onclick="removerFotoExistenteCorpo(' + e + ')" style="position:absolute;top:-6px;right:-6px;background:var(--red);color:#fff;border:none;border-radius:50%;width:22px;height:22px;">✕</button></div>';
    }
    for (var n = 0; n < window._corpoFotosNovas.length; n++) {
      html += '<div style="position:relative;"><img src="' + window._corpoFotosNovas[n].previewUrl + '" style="width:90px;height:90px;object-fit:cover;border-radius:10px;">';
      html += '<button type="button" onclick="removerFotoNovaCorpo(' + n + ')" style="position:absolute;top:-6px;right:-6px;background:var(--red);color:#fff;border:none;border-radius:50%;width:22px;height:22px;">✕</button></div>';
    }
    html += '</div>';
  }
  html += '</div>';
  html += '<div class="field"><label>Observação (opcional)</label><textarea class="input" id="corpoObs">' + valorCampoCorpo('corpoObs', eb('corpo', 'obs')) + '</textarea></div>';
  html += '<button class="btn btn-primary" onclick="salvarCorpo()">' + (editando ? 'Salvar edição' : 'Salvar medição') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicaoCorpo()" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';

  html += renderMetaPesoCard();
  html += renderGraficoCorpoCard();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="corpoLista"></div></div>';
  el.innerHTML = html;
  renderListaCorpo();
  if (editando || modalAbertoAntes_renderCorpo) abrirModal('modal-form-corpo');
}

function ultimaAlturaCorpo(quem) {
  if (!quem || !window.ST.corpo[quem]) return undefined;
  var arr = window.ST.corpo[quem].slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  for (var i = 0; i < arr.length; i++) if (arr[i].altura) return arr[i].altura;
  return undefined;
}

function selecionarFotoCorpo(input) {
  if (!input.files || !input.files[0]) return;
  var totalAtual = window._corpoFotosExistentes.length + window._corpoFotosNovas.length;
  if (totalAtual >= 5) { alert('Limite de 5 fotos por registro.'); return; }
  comprimirImagem(input.files[0], function (blob) {
    window._corpoFotosNovas.push({ blob: blob, previewUrl: URL.createObjectURL(blob) });
    capturarCamposCorpo();
    renderCorpo();
  });
}
window.selecionarFotoCorpo = selecionarFotoCorpo;

function removerFotoExistenteCorpo(idx) {
  window._corpoFotosExistentes.splice(idx, 1);
  capturarCamposCorpo();
  renderCorpo();
}
window.removerFotoExistenteCorpo = removerFotoExistenteCorpo;

function removerFotoNovaCorpo(idx) {
  window._corpoFotosNovas.splice(idx, 1);
  capturarCamposCorpo();
  renderCorpo();
}
window.removerFotoNovaCorpo = removerFotoNovaCorpo;

function setGraficoCorpoMetrica(m) {
  window._corpoGraficoMetrica = m;
  capturarCamposCorpo();
  renderCorpo();
}
window.setGraficoCorpoMetrica = setGraficoCorpoMetrica;

function renderInsightPesoCard() {
  var html = '<div class="card ai-box"><div class="card-title">💡 Insight</div>';
  var linhas = [];
  ['tarcisio', 'aline'].forEach(function (quem) {
    var nomeLabel = quem === 'tarcisio' ? 'Tarcísio' : 'Aline';
    var arr = window.ST.corpo[quem].slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    if (arr.length === 0) return;
    var atual = arr[arr.length - 1];
    var meta = window.ST.corpo.metas[quem];
    var frase = nomeLabel + ': ';
    if (meta) {
      var diff = atual.peso - meta;
      if (Math.abs(diff) < 0.05) frase += 'está exatamente na meta de peso (' + meta + 'kg). 🎉';
      else frase += 'está a ' + Math.abs(diff).toFixed(1) + 'kg da meta (' + meta + 'kg).';
    } else {
      frase += 'ainda não definiu uma meta de peso.';
    }
    if (arr.length >= 2) {
      var anterior = arr[arr.length - 2];
      var evolucao = atual.peso - anterior.peso;
      if (Math.abs(evolucao) < 0.05) frase += ' Peso estável desde a última medição (' + fmtDate(anterior.data) + ').';
      else frase += ' Desde a última medição (' + fmtDate(anterior.data) + '), ' + (evolucao < 0 ? 'perdeu ' : 'ganhou ') + Math.abs(evolucao).toFixed(1) + 'kg.';
    }
    linhas.push(frase);
  });
  html += linhas.length ? linhas.join('<br><br>') : 'Registre pelo menos uma medição para ver o insight.';
  html += '</div>';
  return html;
}

function renderMetaPesoCard() {
  var html = '<div class="card"><div class="card-title">🎯 Meta de peso</div>';
  ['tarcisio', 'aline'].forEach(function (quem) {
    var nomeLabel = quem === 'tarcisio' ? '👨 Tarcísio' : '👩 Aline';
    var arr = window.ST.corpo[quem].slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    var pesoAtual = arr.length ? arr[arr.length - 1].peso : null;
    var pesoInicial = arr.length ? arr[0].peso : null;
    var meta = window.ST.corpo.metas[quem];
    html += '<div class="card-sub" style="font-weight:700;color:var(--txt);margin-top:10px;">' + nomeLabel + '</div>';
    html += '<div class="row2">';
    html += '<div class="field"><label>Meta de peso (kg)</label><input class="input" type="number" step="0.1" id="metaPeso_' + quem + '" value="' + (meta !== null && meta !== undefined ? meta : '') + '"></div>';
    html += '<div class="field" style="display:flex;align-items:flex-end;"><button type="button" class="btn btn-ghost" style="width:100%;" onclick="salvarMetaPeso(\'' + quem + '\')">Salvar meta</button></div>';
    html += '</div>';
    if (meta && pesoAtual) {
      var diferenca = pesoAtual - meta;
      if (Math.abs(diferenca) < 0.05) {
        html += '<div class="li-sub" style="color:#2D6A4F;font-weight:700;">🎉 Meta atingida!</div>';
      } else {
        var direcao = diferenca > 0 ? 'perder' : 'ganhar';
        html += '<div class="li-sub">Peso atual: ' + pesoAtual + 'kg · Faltam <b>' + Math.abs(diferenca).toFixed(1) + 'kg</b> para ' + direcao + '</div>';
        var progresso = 0;
        if (pesoInicial !== null && pesoInicial !== meta) progresso = ((pesoInicial - pesoAtual) / (pesoInicial - meta)) * 100;
        var progressoClamp = Math.max(0, Math.min(100, progresso));
        html += '<div style="background:var(--border);border-radius:8px;height:10px;overflow:hidden;margin-top:6px;"><div style="background:var(--primary);height:100%;width:' + progressoClamp + '%;"></div></div>';
        html += '<div class="li-sub" style="margin-top:4px;">' + Math.round(progresso) + '% do caminho percorrido</div>';
      }
    } else if (meta) {
      html += '<div class="li-sub">Registre um peso para ver o progresso.</div>';
    }
  });
  html += '</div>';
  return html;
}

function salvarMetaPeso(quem) {
  var val = Number(document.getElementById('metaPeso_' + quem).value) || null;
  window.ST.corpo.metas[quem] = val;
  window.saveState();
  renderCorpo();
}
window.salvarMetaPeso = salvarMetaPeso;

function renderGraficoCorpoCard() {
  var metrica = window._corpoGraficoMetrica;
  var opcoes = [['peso', 'Peso'], ['imc', 'IMC'], ['cintura', 'Cintura'], ['quadril', 'Quadril'], ['coxa', 'Coxa'], ['braco', 'Braço'], ['rcq', 'RCQ'], ['rcest', 'RCEst']];
  var html = '<div class="card"><div class="card-title" style="display:flex;align-items:center;justify-content:space-between;">📈 Evolução <button type="button" onclick="abrirModalReferencia()" style="border:none;background:var(--primary-x);color:var(--primary);width:26px;height:26px;border-radius:50%;font-weight:700;font-size:14px;">ⓘ</button></div>';
  html += '<div class="pill-row" style="margin-bottom:10px;">';
  for (var i = 0; i < opcoes.length; i++) {
    html += '<button type="button" class="tipo-pill' + (metrica === opcoes[i][0] ? ' on' : '') + '" onclick="setGraficoCorpoMetrica(\'' + opcoes[i][0] + '\')">' + opcoes[i][1] + '</button>';
  }
  html += '</div>';
  html += renderFiltroPeriodoGrafico('corpo', 'renderCorpo');

  ['tarcisio', 'aline'].forEach(function (quem) {
    var arr = window.ST.corpo[quem].slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    var pontos = [];
    for (var i = 0; i < arr.length; i++) {
      var v = null;
      var alturaSuspeitaG = arr[i].altura && (arr[i].altura < 100 || arr[i].altura > 230);
      if (metrica === 'imc') v = alturaSuspeitaG ? null : calcIMC(arr[i].peso, arr[i].altura);
      else if (metrica === 'rcq') v = calcRCQ(arr[i].cintura, arr[i].quadril);
      else if (metrica === 'rcest') v = alturaSuspeitaG ? null : calcRCEst(arr[i].cintura, arr[i].altura);
      else v = arr[i][metrica];
      if (v !== null && v !== undefined && v !== '') pontos.push({ x: arr[i].data, y: Number(v) });
    }
    pontos = filtrarPontosPorPeriodoGrafico(pontos, 'corpo');
    var cor = quem === 'tarcisio' ? '#1A6B9A' : '#C2185B';
    var nomeLabel = quem === 'tarcisio' ? '👨 Tarcísio' : '👩 Aline';
    html += '<div class="card-sub" style="font-weight:700;color:var(--txt);margin-top:8px;">' + nomeLabel + '</div>';
    html += renderGraficoLinha(pontos, cor);
  });
  html += '</div>';
  return html;
}

function renderListaCorpo() {
  var todos = [];
  ['tarcisio', 'aline'].forEach(function (quem) {
    for (var i = 0; i < window.ST.corpo[quem].length; i++) {
      var r = window.ST.corpo[quem][i]; r._quem = quem; todos.push(r);
    }
  });
  todos.sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (todos.length === 0) html = '<div class="li-sub">Nenhuma medição registrada.</div>';
  for (var k = 0; k < todos.length; k++) {
    var reg = todos[k];
    var quemLabel = reg._quem === 'tarcisio' ? '👨 Tarcísio' : '👩 Aline';
    var alturaSuspeita = reg.altura && (reg.altura < 100 || reg.altura > 230);
    var imc = alturaSuspeita ? null : calcIMC(reg.peso, reg.altura);
    var rcq = calcRCQ(reg.cintura, reg.quadril);
    var rcest = alturaSuspeita ? null : calcRCEst(reg.cintura, reg.altura);
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + quemLabel + ' — ' + fmtDate(reg.data) + '</div>';
    html += '<div class="li-sub">Peso: ' + (reg.peso || '—') + 'kg' + (reg.altura ? ' · Altura: ' + reg.altura + 'cm' : '') + (imc ? ' · IMC: ' + fmt1(imc) + ' (' + classificarIMC(imc, reg._quem) + ')' : '') + '</div>';
    if (alturaSuspeita) html += '<div class="li-sub" style="color:var(--red);">⚠️ Altura registrada (' + reg.altura + 'cm) parece incorreta — edite este registro para corrigir.</div>';
    if (reg.cintura || reg.quadril || reg.coxa || reg.braco) {
      html += '<div class="li-sub">' + (reg.cintura ? 'Cintura: ' + reg.cintura + 'cm ' : '') + (reg.quadril ? '· Quadril: ' + reg.quadril + 'cm ' : '') + (reg.coxa ? '· Coxa: ' + reg.coxa + 'cm ' : '') + (reg.braco ? '· Braço: ' + reg.braco + 'cm' : '') + '</div>';
    }
    if (rcq) html += '<div class="li-sub">RCQ: ' + rcq.toFixed(2) + ' (' + classificarRCQ(rcq, reg._quem) + ')</div>';
    if (rcest) html += '<div class="li-sub">RCEst: ' + rcest.toFixed(2) + ' (' + classificarRCEst(rcest, reg._quem) + ')</div>';
    var fotosReg = reg.fotos && reg.fotos.length ? reg.fotos : (reg.fotoUrl ? [reg.fotoUrl] : []);
    if (fotosReg.length > 0) {
      html += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">';
      for (var fi = 0; fi < fotosReg.length; fi++) html += '<img src="' + fotosReg[fi] + '" style="width:80px;height:80px;object-fit:cover;border-radius:8px;cursor:pointer;" onclick="abrirFotoAmpliada(\'' + fotosReg[fi] + '\')">';
      html += '</div>';
    }
    if (reg.obs) html += '<div class="li-sub">' + esc(reg.obs) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarCorpo(\'' + reg._quem + '\',' + reg.id + ')">✏️</button><button onclick="excluirCorpo(\'' + reg._quem + '\',' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('corpoLista').innerHTML = html;
}

function editarCorpo(quem, id) {
  var arr = window.ST.corpo[quem];
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.corpoQuem = quem;
  window._editId.corpo = { quem: quem, id: id };
  window._editBuffer.corpo = { data: reg.data, peso: reg.peso, altura: reg.altura, cintura: reg.cintura, quadril: reg.quadril, coxa: reg.coxa, braco: reg.braco, obs: reg.obs };
  window._corpoCamposTemp = {};
  window._corpoFotosExistentes = (reg.fotos && reg.fotos.length ? reg.fotos.slice() : (reg.fotoUrl ? [reg.fotoUrl] : []));
  window._corpoFotosNovas = [];
  limparValoresPendentes(['corpoData']);
  renderCorpo();
}
window.editarCorpo = editarCorpo;

function cancelarEdicaoCorpo() {
  window._editId.corpo = null;
  window._editBuffer.corpo = null;
  window._corpoCamposTemp = {};
  limparFotosCorpoTemp();
  limparValoresPendentes(['corpoData']);
  renderCorpo();
  fecharModal('modal-form-corpo');
}
window.cancelarEdicaoCorpo = cancelarEdicaoCorpo;

async function salvarCorpo() {
  var quem = window._sel.corpoQuem;
  if (!quem) { alert('Selecione quem'); return; }
  var peso = Number(document.getElementById('corpoPeso').value) || null;
  if (!peso) { alert('Preencha o peso'); return; }
  var alturaDigitada = Number(document.getElementById('corpoAltura').value) || null;
  if (alturaDigitada && alturaDigitada < 3) alturaDigitada = alturaDigitada * 100; // corrige quando a pessoa digita em metros (ex: 1.78) num campo que espera cm
  if (alturaDigitada && (alturaDigitada < 100 || alturaDigitada > 230)) {
    if (!confirm('A altura ficou em ' + alturaDigitada + 'cm, o que parece incomum. Confirma que está correto?')) return;
  }
  var editando = window._editId.corpo;
  var reg = {
    id: editando ? editando.id : uid(),
    data: valorPendente('corpoData', eb('corpo', 'data', hojeISO())) || hojeISO(),
    peso: peso,
    altura: alturaDigitada,
    cintura: Number(document.getElementById('corpoCintura').value) || null,
    quadril: Number(document.getElementById('corpoQuadril').value) || null,
    coxa: Number(document.getElementById('corpoCoxa').value) || null,
    braco: Number(document.getElementById('corpoBraco').value) || null,
    fotos: window._corpoFotosExistentes.slice(),
    obs: document.getElementById('corpoObs').value || '',
    registradoPor: window._userName || null
  };

  if (window._corpoFotosNovas.length > 0) {
    for (var f = 0; f < window._corpoFotosNovas.length; f++) {
      try {
        var caminho = 'corpo/' + quem + '/' + reg.id + '_' + f + '_' + uid() + '.jpg';
        var url = await window._uploadFoto(window._corpoFotosNovas[f].blob, caminho);
        reg.fotos.push(url);
      } catch (e) {
        alert('Não foi possível enviar uma das fotos, mas o resto do registro será salvo. Tente reenviar editando este registro.');
      }
    }
  }

  if (editando) {
    var arrAntigo = window.ST.corpo[editando.quem];
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.corpo = null;
    window._editBuffer.corpo = null;
  }
  window.ST.corpo[quem].push(reg);
  window.saveState();
  window._corpoCamposTemp = {};
  limparFotosCorpoTemp();
  limparValoresPendentes(['corpoData']);
  window._sel = {};
  renderCorpo();
  fecharModal('modal-form-corpo');
  mostrarToast('Medição registrada ✅');
}
window.salvarCorpo = salvarCorpo;

function excluirCorpo(quem, id) {
  if (!confirm('Excluir esta medição?')) return;
  var arr = window.ST.corpo[quem];
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderCorpo();
}
window.excluirCorpo = excluirCorpo;

// ===================== PERÍODOS DE USO CONTÍNUO (remédio ou atividade) =====================
var TIPOS_REMEDIO_CONTINUO = ['Antidepressivo', 'Emagrecimento', 'Queda de cabelo', 'Reposição de vitaminas'];
var TIPOS_SUPLEMENTO_CONTINUO = ['Whey Protein', 'Creatina', 'Ômega 3', 'Vitamina D', 'Multivitamínico'];

window._periodoCamposTemp = {};
var CAMPOS_PERIODO_TEXTO = ['periodoNome', 'periodoObs'];
function capturarCamposPeriodo() {
  for (var i = 0; i < CAMPOS_PERIODO_TEXTO.length; i++) {
    var elP = document.getElementById(CAMPOS_PERIODO_TEXTO[i]);
    if (elP) window._periodoCamposTemp[CAMPOS_PERIODO_TEXTO[i]] = elP.value;
  }
}
window.capturarCamposPeriodo = capturarCamposPeriodo;
function valorCampoPeriodo(id, padrao) {
  if (window._periodoCamposTemp[id] !== undefined) return window._periodoCamposTemp[id];
  return padrao === undefined ? '' : padrao;
}
function renderSaudeComCapturaPeriodo() {
  capturarCamposPeriodo();
  renderSaude();
}
window.renderSaudeComCapturaPeriodo = renderSaudeComCapturaPeriodo;

function renderPeriodosCard() {
  var editando = window._editId.periodo;
  var tipoAtual = window._sel.periodoTipo || 'remedio';
  var html = '<div class="card"><div class="card-title">💊 ' + (editando ? 'Editar uso contínuo' : 'Registrar uso contínuo') + '</div>';
  html += '<div class="card-sub">Para remédio ou suplemento que você usa por um período (ex: antidepressivo, whey protein)</div>';
  html += '<div class="field"><div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('periodoQuem', 'tarcisio') + '" onclick="selectSingle(\'periodoQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('periodoQuem', 'aline') + '" onclick="selectSingle(\'periodoQuem\',\'aline\',this)">👩 Aline</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Tipo</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('periodoTipo', 'remedio') + '" onclick="capturarCamposPeriodo();selectSingle(\'periodoTipo\',\'remedio\',this);renderSaude();">💊 Remédio</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('periodoTipo', 'suplemento') + '" onclick="capturarCamposPeriodo();selectSingle(\'periodoTipo\',\'suplemento\',this);renderSaude();">🧴 Suplemento</button>';
  html += '</div></div>';
  if (tipoAtual === 'remedio') {
    html += '<div class="field"><label>Comuns (toque para adicionar direto)</label><div class="pill-row">';
    for (var i = 0; i < TIPOS_REMEDIO_CONTINUO.length; i++) html += '<button type="button" class="tipo-pill" onclick="preencherPeriodoNome(\'' + TIPOS_REMEDIO_CONTINUO[i] + '\')">' + TIPOS_REMEDIO_CONTINUO[i] + '</button>';
    html += '</div></div>';
  } else if (tipoAtual === 'suplemento') {
    html += '<div class="field"><label>Comuns (toque para adicionar direto)</label><div class="pill-row">';
    for (var si = 0; si < TIPOS_SUPLEMENTO_CONTINUO.length; si++) html += '<button type="button" class="tipo-pill" onclick="preencherPeriodoNome(\'' + TIPOS_SUPLEMENTO_CONTINUO[si] + '\')">' + TIPOS_SUPLEMENTO_CONTINUO[si] + '</button>';
    html += '</div></div>';
  }
  html += '<div class="field"><label>Nome</label><input class="input" id="periodoNome" placeholder="Ex: Sertralina 50mg" value="' + valorCampoPeriodo('periodoNome', eb('periodo', 'nome')) + '"></div>';
  html += '<div class="field"><label>Início</label>' + campoModalHtml('periodoDataInicio', 'date', valorPendente('periodoDataInicio', eb('periodo', 'dataInicio', hojeISO())), 'Início do uso', 'renderSaudeComCapturaPeriodo') + '</div>';
  html += '<div class="field"><label>Fim (deixe vazio se ainda está em uso)</label>' + campoModalHtml('periodoDataFim', 'date', valorPendente('periodoDataFim', eb('periodo', 'dataFim')), 'Fim do uso', 'renderSaudeComCapturaPeriodo') + '</div>';
  html += '<div class="field"><label>Observação (opcional)</label><textarea class="input" id="periodoObs">' + valorCampoPeriodo('periodoObs', eb('periodo', 'obs')) + '</textarea></div>';
  html += '<button class="btn btn-primary" onclick="salvarPeriodo()">' + (editando ? 'Salvar edição' : 'Salvar') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicaoPeriodo()" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div>';
  html += '<div class="card"><div class="card-title">Usos contínuos registrados</div><div id="periodosLista"></div></div>';
  return html;
}

function preencherPeriodoNome(nome) {
  document.getElementById('periodoNome').value = nome;
}
window.preencherPeriodoNome = preencherPeriodoNome;

function renderListaPeriodos() {
  var elL = document.getElementById('periodosLista');
  if (!elL) return;
  var lista = window.ST.periodos.lista.slice().sort(function (a, b) { return a.dataInicio < b.dataInicio ? 1 : -1; });
  var html = '';
  if (lista.length === 0) html = '<div class="li-sub">Nenhum uso contínuo registrado.</div>';
  for (var i = 0; i < lista.length; i++) {
    var p = lista[i];
    var quemLabel = p.quem === 'tarcisio' ? '👨 Tarcísio' : '👩 Aline';
    var emUso = !p.dataFim;
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + (p.tipo === 'remedio' ? '💊' : '🧴') + ' ' + esc(p.nome) + ' — ' + quemLabel + '</div>';
    html += '<div class="li-sub">' + fmtDate(p.dataInicio) + (p.dataFim ? ' → ' + fmtDate(p.dataFim) : '') + ' · <span style="font-weight:700;color:' + (emUso ? '#2D6A4F' : 'var(--muted)') + ';">' + (emUso ? 'Em uso' : 'Concluído') + '</span></div>';
    if (p.obs) html += '<div class="li-sub">' + esc(p.obs) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarPeriodo(' + p.id + ')">✏️</button><button onclick="excluirPeriodo(' + p.id + ')">🗑</button></div></div>';
  }
  elL.innerHTML = html;
}

function editarPeriodo(id) {
  var arr = window.ST.periodos.lista;
  var p = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { p = arr[i]; break; }
  if (!p) return;
  window._sel.periodoQuem = p.quem;
  window._sel.periodoTipo = p.tipo;
  window._editId.periodo = { id: id };
  window._editBuffer.periodo = { nome: p.nome, dataInicio: p.dataInicio, dataFim: p.dataFim, obs: p.obs };
  window._periodoCamposTemp = {};
  limparValoresPendentes(['periodoDataInicio', 'periodoDataFim']);
  renderSaude();
}
window.editarPeriodo = editarPeriodo;

function cancelarEdicaoPeriodo() {
  window._editId.periodo = null;
  window._editBuffer.periodo = null;
  window._periodoCamposTemp = {};
  limparValoresPendentes(['periodoDataInicio', 'periodoDataFim']);
  renderSaude();
}
window.cancelarEdicaoPeriodo = cancelarEdicaoPeriodo;

function salvarPeriodo() {
  var quem = window._sel.periodoQuem;
  var tipo = window._sel.periodoTipo || 'remedio';
  var nome = document.getElementById('periodoNome').value;
  if (!quem) { alert('Selecione quem'); return; }
  if (!nome) { alert('Preencha o nome'); return; }
  var dataInicio = valorPendente('periodoDataInicio', eb('periodo', 'dataInicio', hojeISO())) || hojeISO();
  var dataFim = valorPendente('periodoDataFim', eb('periodo', 'dataFim')) || null;
  if (dataFim && dataFim < dataInicio) { alert('A data de fim não pode ser antes do início'); return; }
  var editando = window._editId.periodo;
  var reg = {
    id: editando ? editando.id : uid(), quem: quem, tipo: tipo, nome: nome,
    dataInicio: dataInicio, dataFim: dataFim,
    obs: document.getElementById('periodoObs').value || ''
  };
  if (editando) {
    var arr = window.ST.periodos.lista;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === editando.id) { arr.splice(i, 1); break; }
    window._editId.periodo = null;
    window._editBuffer.periodo = null;
  }
  window.ST.periodos.lista.push(reg);
  window.saveState();
  window._periodoCamposTemp = {};
  limparValoresPendentes(['periodoDataInicio', 'periodoDataFim']);
  renderSaude();
}
window.salvarPeriodo = salvarPeriodo;

function excluirPeriodo(id) {
  if (!confirm('Excluir este registro de uso contínuo?')) return;
  var arr = window.ST.periodos.lista;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderSaude();
}
window.excluirPeriodo = excluirPeriodo;

// ===================== MODAL DE REFERÊNCIA (IMC, RCQ, RCEst) =====================
function abrirModalReferencia() {
  var html = '';
  html += '<div class="card-sub" style="font-weight:700;color:var(--txt);">IMC (Índice de Massa Corporal)</div>';
  html += '<table class="tbl"><tr><th>IMC</th><th>Classificação</th></tr>';
  html += '<tr><td>&lt; 18,5</td><td>Abaixo do peso</td></tr>';
  html += '<tr><td>18,5 – 24,9</td><td>Peso normal</td></tr>';
  html += '<tr><td>25 – 29,9</td><td>Sobrepeso</td></tr>';
  html += '<tr><td>≥ 30</td><td>Obesidade</td></tr></table>';
  html += '<div class="li-sub" style="margin-top:6px;">A partir de 65 anos, o teto de "peso normal" sobe para 27 (diretriz geriátrica).</div>';

  html += '<div class="card-sub" style="font-weight:700;color:var(--txt);margin-top:16px;">RCQ (Relação Cintura-Quadril)</div>';
  html += '<table class="tbl"><tr><th>Sexo</th><th>Baixo risco</th><th>Risco aumentado</th></tr>';
  html += '<tr><td>Homens</td><td>≤ 0,90</td><td>&gt; 0,90</td></tr>';
  html += '<tr><td>Mulheres</td><td>≤ 0,85</td><td>&gt; 0,85</td></tr></table>';
  html += '<div class="li-sub" style="margin-top:6px;">Referência OMS. Sem diferenciação por idade.</div>';

  html += '<div class="card-sub" style="font-weight:700;color:var(--txt);margin-top:16px;">RCEst (Relação Cintura-Estatura)</div>';
  html += '<table class="tbl"><tr><th>Idade</th><th>Baixo risco</th><th>Risco aumentado</th></tr>';
  html += '<tr><td>Até 50 anos</td><td>&lt; 0,50</td><td>≥ 0,50</td></tr>';
  html += '<tr><td>50+ anos</td><td>&lt; 0,60</td><td>≥ 0,60</td></tr></table>';
  html += '<div class="li-sub" style="margin-top:6px;">Regra prática: manter a cintura abaixo de metade da altura. Sem diferenciação por sexo.</div>';

  html += '<div class="li-sub" style="margin-top:16px;font-style:italic;">Essas tabelas são referências gerais de saúde pública, não substituem avaliação médica individual.</div>';

  document.getElementById('modalReferenciaConteudo').innerHTML = html;
  abrirModal('modal-referencia');
}
window.abrirModalReferencia = abrirModalReferencia;

// ===================== INSIGHT: SAÚDE =====================
function renderInsightSaudeCard() {
  var linhas = [];
  ['tarcisio', 'aline'].forEach(function (quem) {
    var nomeLabel = quem === 'tarcisio' ? 'Tarcísio' : 'Aline';
    var arr = window.ST[quem].doencas;
    var esteMes = 0, mesAnterior = 0;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].tipo === 'concentracao') continue;
      var d = diffDias(arr[i].inicio, hojeISO());
      if (d >= 0 && d <= 29) esteMes++;
      else if (d >= 30 && d <= 59) mesAnterior++;
    }
    var frase = nomeLabel + ': ' + esteMes + ' episódio(s) nos últimos 30 dias';
    if (mesAnterior > 0 || esteMes > 0) {
      if (esteMes < mesAnterior) frase += ', menos que no mês anterior (' + mesAnterior + ').';
      else if (esteMes > mesAnterior) frase += ', mais que no mês anterior (' + mesAnterior + ').';
      else frase += ', igual ao mês anterior.';
    } else {
      frase += '.';
    }
    linhas.push(frase);
  });
  var emUso = window.ST.periodos.lista.filter(function (p) { return !p.dataFim; }).length;
  linhas.push(emUso + ' uso(s) contínuo(s) ativo(s) no momento.');
  return '<div class="card ai-box"><div class="card-title">💡 Insight</div>' + linhas.join('<br><br>') + '</div>';
}

// ===================== INSIGHT: CICLO =====================
function renderInsightCicloCard() {
  var ciclos = window.ST.aline.ciclos;
  if (ciclos.length === 0) return '<div class="card ai-box"><div class="card-title">💡 Insight</div>Registre pelo menos um ciclo para ver o insight.</div>';
  var ord = ciclosOrdenados(ciclos);
  var ultimo = ord[ord.length - 1];
  var duracaoMedia = estimarDuracaoMedia(ciclos);
  var frase = 'Duração média histórica do ciclo: ' + duracaoMedia + ' dias (baseado em ' + Math.max(ord.length - 1, 0) + ' ciclo(s) completo(s)).';
  var previsao = addDias(ultimo.dataInicio, duracaoMedia);
  var diasAtraso = diffDias(previsao, hojeISO());
  if (diasAtraso > 0) frase += ' A menstruação está ' + diasAtraso + ' dia(s) além do previsto (esperada em ' + fmtDate(previsao) + ').';
  else frase += ' Próxima menstruação prevista para ' + fmtDate(previsao) + '.';
  return '<div class="card ai-box"><div class="card-title">💡 Insight</div>' + frase + '</div>';
}

// ===================== INSIGHT: ÁLCOOL (com referência de consumo moderado) =====================
function classificarAlcoolSemana(doses, quem) {
  var limite = quem === 'aline' ? 7 : 14;
  return doses <= limite ? 'Moderado' : 'Consumo excessivo';
}
function houveBingeNaSemana(arr, quem) {
  var limiteBinge = quem === 'aline' ? 4 : 5;
  for (var i = 0; i < arr.length; i++) {
    var d = diffDias(arr[i].data, hojeISO());
    if (d >= 0 && d <= 6 && dosesAlcool(arr[i]) >= limiteBinge) return true;
  }
  return false;
}

function renderInsightAlcoolCard() {
  var linhas = [];
  ['tarcisio', 'aline'].forEach(function (quem) {
    var nomeLabel = quem === 'tarcisio' ? 'Tarcísio' : 'Aline';
    var arr = window.ST[quem].alcool;
    var doses7 = 0, semanasAnteriores = [0, 0, 0, 0];
    for (var i = 0; i < arr.length; i++) {
      var d = diffDias(arr[i].data, hojeISO());
      if (d >= 0 && d <= 6) doses7 += dosesAlcool(arr[i]);
      else if (d >= 7 && d <= 34) {
        var semanaIdx = Math.floor((d - 7) / 7);
        if (semanaIdx >= 0 && semanaIdx < 4) semanasAnteriores[semanaIdx] += dosesAlcool(arr[i]);
      }
    }
    var mediaAnterior = media(semanasAnteriores);
    var classificacao = classificarAlcoolSemana(doses7, quem);
    var frase = nomeLabel + ': ' + fmt1(doses7) + ' dose(s) (aprox.) nos últimos 7 dias — ' + classificacao + '.';
    if (mediaAnterior !== null) {
      if (doses7 < mediaAnterior - 0.5) frase += ' Abaixo da média das últimas semanas (' + fmt1(mediaAnterior) + ').';
      else if (doses7 > mediaAnterior + 0.5) frase += ' Acima da média das últimas semanas (' + fmt1(mediaAnterior) + ').';
    }
    if (houveBingeNaSemana(arr, quem)) frase += ' ⚠️ Consumo elevado em um único dia nos últimos 7 dias.';
    linhas.push(frase);
  });
  var titulo = '<div class="card-title" style="display:flex;align-items:center;justify-content:space-between;">💡 Insight <button type="button" onclick="abrirModalReferenciaAlcool()" style="border:none;background:var(--primary-x);color:var(--primary);width:26px;height:26px;border-radius:50%;font-weight:700;font-size:14px;">ⓘ</button></div>';
  return '<div class="card ai-box">' + titulo + linhas.join('<br><br>') + '</div>';
}

function abrirModalReferenciaAlcool() {
  var html = '';
  html += '<div class="card-sub" style="font-weight:700;color:var(--txt);">Consumo semanal (doses)</div>';
  html += '<table class="tbl"><tr><th>Sexo</th><th>Moderado</th><th>Excessivo</th></tr>';
  html += '<tr><td>Homens</td><td>até 14/semana</td><td>≥ 15/semana</td></tr>';
  html += '<tr><td>Mulheres</td><td>até 7/semana</td><td>≥ 8/semana</td></tr></table>';
  html += '<div class="card-sub" style="font-weight:700;color:var(--txt);margin-top:16px;">Consumo elevado em um único dia (binge)</div>';
  html += '<table class="tbl"><tr><th>Sexo</th><th>Limite</th></tr>';
  html += '<tr><td>Homens</td><td>5+ doses em ~2h</td></tr>';
  html += '<tr><td>Mulheres</td><td>4+ doses em ~2h</td></tr></table>';
  html += '<div class="li-sub" style="margin-top:12px;">Nos registros, Pouco ≈ 1,5 dose, Médio ≈ 3, Muito ≈ 5 e Exagerado ≈ 8 (valores aproximados usados nas somas e no insight).</div>';
  html += '<div class="li-sub" style="margin-top:12px;">Referência: NIAAA/CDC. A OMS considera que nenhuma quantidade de álcool é totalmente livre de risco — essas faixas indicam nível de risco relativo, não um "seguro".</div>';
  document.getElementById('modalReferenciaConteudo').innerHTML = html;
  abrirModal('modal-referencia');
}
window.abrirModalReferenciaAlcool = abrirModalReferenciaAlcool;

// ===================== INSIGHT: LAZER =====================
// ===================== INSIGHT + META + CRUZAMENTO: INTIMIDADE =====================
function renderInsightIntimidadeCard() {
  var arr = window.ST.intimidade.encontros;
  var tent7 = 0, cons7 = 0, tentAnt = 0, consAnt = 0;
  for (var i = 0; i < arr.length; i++) {
    var d = diffDias(arr[i].data, hojeISO());
    if (d >= 0 && d <= 6) { tent7++; if (arr[i].consumado === 'sim') cons7++; }
    else if (d >= 7 && d <= 13) { tentAnt++; if (arr[i].consumado === 'sim') consAnt++; }
  }
  var frase = tent7 + ' tentativa(s) nos últimos 7 dias (' + cons7 + ' consumada' + (cons7 !== 1 ? 's' : '') + ')';
  if (tentAnt > 0 || tent7 > 0) {
    if (tent7 > tentAnt) frase += ', mais tentativas que na semana anterior (' + tentAnt + ').';
    else if (tent7 < tentAnt) frase += ', menos tentativas que na semana anterior (' + tentAnt + ').';
    else frase += ', mesma quantidade de tentativas que na semana anterior.';
  } else {
    frase += '.';
  }

  var taxa7 = tent7 > 0 ? (cons7 / tent7 * 100) : null;
  var taxaAnt = tentAnt > 0 ? (consAnt / tentAnt * 100) : null;
  var fraseTaxa;
  if (taxa7 !== null) {
    fraseTaxa = 'Taxa de sucesso: ' + Math.round(taxa7) + '%';
    if (taxaAnt !== null) {
      var diffTaxa = taxa7 - taxaAnt;
      if (Math.abs(diffTaxa) < 5) fraseTaxa += ', estável em relação à semana anterior (' + Math.round(taxaAnt) + '%).';
      else if (diffTaxa > 0) fraseTaxa += ', subindo em relação à semana anterior (' + Math.round(taxaAnt) + '%).';
      else fraseTaxa += ', caindo em relação à semana anterior (' + Math.round(taxaAnt) + '%).';
    } else {
      fraseTaxa += '.';
    }
  } else {
    fraseTaxa = 'Sem tentativas nos últimos 7 dias para calcular taxa de sucesso.';
  }

  var meta = window.ST.intimidade.meta;
  if (meta) frase += ' Meta do casal: ' + meta + '/semana.';

  var tabelaEvolucao = '<table class="tbl" style="margin-top:10px;"><tr><th>Semana</th><th>Tentativas</th><th>Consumados</th><th>Taxa</th></tr>';
  for (var s = 5; s >= 0; s--) {
    var ini = s * 7, fim = s * 7 + 6, t = 0, c = 0;
    for (var k = 0; k < arr.length; k++) {
      var dk = diffDias(arr[k].data, hojeISO());
      if (dk >= ini && dk <= fim) { t++; if (arr[k].consumado === 'sim') c++; }
    }
    var taxaSemana = t > 0 ? Math.round(c / t * 100) + '%' : '—';
    var rotuloSemana = s === 0 ? 'Esta semana' : 'Há ' + s + ' sem.';
    tabelaEvolucao += '<tr><td>' + rotuloSemana + '</td><td>' + t + '</td><td>' + c + '</td><td>' + taxaSemana + '</td></tr>';
  }
  tabelaEvolucao += '</table>';

  return '<div class="card ai-box"><div class="card-title">💡 Insight</div>' + frase + '<br><br>' + fraseTaxa + tabelaEvolucao + '</div>';
}

function renderMetaIntimidadeCard() {
  var meta = window.ST.intimidade.meta;
  var html = '<div class="card"><div class="card-title">🎯 Meta do casal</div>';
  html += '<div class="card-sub">Não existe um número "correto" definido pela ciência — essa meta é só o que vocês dois consideram bom.</div>';
  html += '<div class="row2">';
  html += '<div class="field"><label>Frequência desejada (por semana)</label><input class="input" type="number" step="0.5" id="intimMetaInput" value="' + (meta !== null && meta !== undefined ? meta : '') + '"></div>';
  html += '<div class="field" style="display:flex;align-items:flex-end;"><button type="button" class="btn btn-ghost" style="width:100%;" onclick="salvarMetaIntimidade()">Salvar meta</button></div>';
  html += '</div></div>';
  return html;
}

function salvarMetaIntimidade() {
  var val = Number(document.getElementById('intimMetaInput').value) || null;
  window.ST.intimidade.meta = val;
  window.saveState();
  renderIntimidade();
}
window.salvarMetaIntimidade = salvarMetaIntimidade;

// ===================== INSIGHT: BÍBLIA (sequência de leitura) =====================
function calcularSequenciaBiblia() {
  var datas = {};
  for (var i = 0; i < window.ST.biblia.leituras.length; i++) datas[window.ST.biblia.leituras[i].data] = true;
  var streak = 0;
  var cursor = hojeISO();
  if (!datas[cursor]) cursor = addDias(cursor, -1);
  while (datas[cursor]) { streak++; cursor = addDias(cursor, -1); }
  return streak;
}

function renderInsightBibliaCard() {
  var streak = calcularSequenciaBiblia();
  var ultimos7 = 0;
  for (var i = 0; i < window.ST.biblia.leituras.length; i++) {
    var d = diffDias(window.ST.biblia.leituras[i].data, hojeISO());
    if (d >= 0 && d <= 6) ultimos7++;
  }
  var frase = streak > 0 ? streak + ' dia(s) seguido(s) de leitura 🔥' : 'Sem sequência ativa no momento';
  frase += ' · ' + ultimos7 + ' leitura(s) nos últimos 7 dias';
  return '<div class="card ai-box"><div class="card-title">💡 Insight</div>' + frase + '</div>';
}

// ===================== GRÁFICO DE BARRAS: SONO COMPARATIVO (últimos 7 dias) =====================
// ===================== FILTRO DE PERÍODO GENÉRICO PARA GRÁFICOS (7 dias / Mês / Completo) =====================
window._graficoPeriodo = window._graficoPeriodo || {};
function getGraficoPeriodo(chave, padrao) {
  if (!window._graficoPeriodo[chave]) window._graficoPeriodo[chave] = padrao || '7d';
  return window._graficoPeriodo[chave];
}
function setGraficoPeriodo(chave, valor, callbackNome) {
  window._graficoPeriodo[chave] = valor;
  if (window[callbackNome]) window[callbackNome]();
}
window.setGraficoPeriodo = setGraficoPeriodo;

function renderFiltroPeriodoGrafico(chave, callbackNome, padrao) {
  var atual = getGraficoPeriodo(chave, padrao);
  var opcoes = [['7d', '7 dias'], ['mes', 'Mês'], ['completo', 'Completo']];
  var html = '<div class="period-pick" style="margin-bottom:8px;">';
  for (var i = 0; i < opcoes.length; i++) {
    html += '<button type="button" class="' + (atual === opcoes[i][0] ? 'on' : '') + '" onclick="setGraficoPeriodo(\'' + chave + '\',\'' + opcoes[i][0] + '\',\'' + callbackNome + '\')">' + opcoes[i][1] + '</button>';
  }
  html += '</div>';
  return html;
}

var NOMES_MES_ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// Gera intervalos (buckets) de acordo com o período: 7d = 1 dia cada, mês = 4 semanas, completo = 12 meses
function gerarBucketsGrafico(periodo) {
  var hoje = hojeISO();
  var buckets = [];
  if (periodo === '7d') {
    for (var i = 6; i >= 0; i--) { var d = addDias(hoje, -i); buckets.push({ inicio: d, fim: d, rotulo: diaSemanaAbrev(d) }); }
  } else if (periodo === 'mes') {
    for (var s = 3; s >= 0; s--) { var fim = addDias(hoje, -s * 7); var inicio = addDias(fim, -6); buckets.push({ inicio: inicio, fim: fim, rotulo: fmtDateShort(inicio) }); }
  } else {
    for (var m = 11; m >= 0; m--) {
      var ref = new Date(); ref.setDate(1); ref.setMonth(ref.getMonth() - m);
      var anoM = ref.getFullYear(), mesM = ref.getMonth();
      var inicioM = anoM + '-' + pad2(mesM + 1) + '-01';
      var proxMes = new Date(anoM, mesM + 1, 1);
      var fimM = addDias(proxMes.getFullYear() + '-' + pad2(proxMes.getMonth() + 1) + '-01', -1);
      buckets.push({ inicio: inicioM, fim: fimM, rotulo: NOMES_MES_ABREV[mesM] });
    }
  }
  return buckets;
}

// Filtra pontos {x:data, y:valor} de um gráfico de linha conforme o período selecionado
function filtrarPontosPorPeriodoGrafico(pontos, chave) {
  var periodo = getGraficoPeriodo(chave);
  if (periodo === 'completo') return pontos;
  var hoje = hojeISO();
  var limiteDias = periodo === '7d' ? 6 : 29;
  return pontos.filter(function (p) { var d = diffDias(p.x, hoje); return d >= 0 && d <= limiteDias; });
}

function diaSemanaAbrev(iso) {
  var dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  var d = new Date(iso + 'T00:00:00');
  return dias[d.getDay()];
}

// ===================== GRÁFICO DE BARRAS: TREINO (minutos, com filtro de período) =====================
function renderGraficoBarrasTreino() {
  var periodo = getGraficoPeriodo('treinoComp');
  var buckets = gerarBucketsGrafico(periodo);

  var valores = buckets.map(function (b) {
    var minT = 0, minA = 0;
    for (var j = 0; j < window.ST.tarcisio.treinos.length; j++) {
      var rt = window.ST.tarcisio.treinos[j];
      if (rt.data >= b.inicio && rt.data <= b.fim) { var dt = duracaoTreino(rt); if (dt) minT += dt; }
    }
    for (var k = 0; k < window.ST.aline.treinos.length; k++) {
      var ra = window.ST.aline.treinos[k];
      if (ra.data >= b.inicio && ra.data <= b.fim) { var da = duracaoTreino(ra); if (da) minA += da; }
    }
    return { rotulo: b.rotulo, t: minT || null, a: minA || null };
  });

  var html = renderFiltroPeriodoGrafico('treinoComp', 'renderTreino');
  html += renderBarrasDuasSeries(valores, '📊 Treino comparativo (minutos)');
  return html;
}

// ===================== GRÁFICO DE BARRAS: ÁLCOOL (doses, com filtro de período) =====================
function renderGraficoBarrasAlcool() {
  var periodo = getGraficoPeriodo('alcool');
  var buckets = gerarBucketsGrafico(periodo);

  var valores = buckets.map(function (b) {
    var doseT = 0, doseA = 0;
    for (var j = 0; j < window.ST.tarcisio.alcool.length; j++) { var rt = window.ST.tarcisio.alcool[j]; if (rt.data >= b.inicio && rt.data <= b.fim) doseT += dosesAlcool(rt); }
    for (var k = 0; k < window.ST.aline.alcool.length; k++) { var ra = window.ST.aline.alcool[k]; if (ra.data >= b.inicio && ra.data <= b.fim) doseA += dosesAlcool(ra); }
    return { rotulo: b.rotulo, t: doseT || null, a: doseA || null };
  });

  var html = renderFiltroPeriodoGrafico('alcool', 'renderAlcool');
  html += renderBarrasDuasSeries(valores, '📊 Álcool comparativo (doses)');
  return html;
}

// Função genérica de barras agrupadas (2 séries) — reaproveitada por Sono, Treino e Álcool
function renderBarrasDuasSeries(valores, titulo) {
  var max = 1;
  for (var m = 0; m < valores.length; m++) {
    if (valores[m].t && valores[m].t > max) max = valores[m].t;
    if (valores[m].a && valores[m].a > max) max = valores[m].a;
  }
  var W = 340, H = 180, PAD_BOTTOM = 24, PAD_TOP = 10;
  var slotW = (W - 20) / valores.length;
  var barW = slotW * 0.35;
  var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;">';
  for (var n = 0; n < valores.length; n++) {
    var v = valores[n];
    var slotX = 10 + n * slotW;
    if (v.t) {
      var hT = (v.t / max) * (H - PAD_BOTTOM - PAD_TOP);
      svg += '<rect x="' + slotX + '" y="' + (H - PAD_BOTTOM - hT) + '" width="' + barW + '" height="' + hT + '" fill="#1A6B9A" rx="3"/>';
    }
    if (v.a) {
      var hA = (v.a / max) * (H - PAD_BOTTOM - PAD_TOP);
      svg += '<rect x="' + (slotX + barW + 3) + '" y="' + (H - PAD_BOTTOM - hA) + '" width="' + barW + '" height="' + hA + '" fill="#C2185B" rx="3"/>';
    }
    svg += '<text x="' + (slotX + barW) + '" y="' + (H - 6) + '" font-size="9" fill="var(--muted)" text-anchor="middle">' + v.rotulo + '</text>';
  }
  svg += '</svg>';

  var legenda = '<div style="display:flex;gap:16px;margin-bottom:8px;font-size:12px;">';
  legenda += '<span style="display:flex;align-items:center;gap:4px;"><i style="width:10px;height:10px;background:#1A6B9A;border-radius:2px;display:inline-block;"></i>Tarcísio</span>';
  legenda += '<span style="display:flex;align-items:center;gap:4px;"><i style="width:10px;height:10px;background:#C2185B;border-radius:2px;display:inline-block;"></i>Aline</span>';
  legenda += '</div>';

  return '<div class="card"><div class="card-title">' + titulo + '</div>' + legenda + svg + '</div>';
}

// ===================== GRÁFICO DE LINHA: DURAÇÃO DOS CICLOS AO LONGO DO TEMPO =====================
function renderGraficoCicloCard() {
  var ciclos = window.ST.aline.ciclos;
  var html = '<div class="card"><div class="card-title">📊 Duração dos ciclos ao longo do tempo</div>';
  if (ciclos.length < 2) {
    html += '<div class="li-sub">Registre pelo menos 2 ciclos para ver o gráfico.</div></div>';
    return html;
  }
  html += renderFiltroPeriodoGrafico('ciclo', 'renderCiclo', 'completo');
  var ord = ciclosOrdenados(ciclos);
  var pontos = [];
  for (var i = 0; i < ord.length; i++) {
    var info = infoCiclo(ord[i], ciclos);
    pontos.push({ x: ord[i].dataInicio, y: info.duracaoReal });
  }
  pontos = filtrarPontosPorPeriodoGrafico(pontos, 'ciclo');
  html += renderGraficoLinha(pontos, '#9C7A54');
  html += '</div>';
  return html;
}

// ===================== LINHA DO TEMPO: USO CONTÍNUO (remédios/suplementos) =====================
function renderGraficoPeriodosCard() {
  var lista = window.ST.periodos.lista.slice().sort(function (a, b) { return a.dataInicio < b.dataInicio ? -1 : 1; });
  var html = '<div class="card"><div class="card-title">📊 Linha do tempo — uso contínuo</div>';
  if (lista.length === 0) {
    html += '<div class="li-sub">Nenhum uso contínuo registrado ainda.</div></div>';
    return html;
  }
  var hoje = hojeISO();
  var minD = lista[0].dataInicio;
  for (var i = 1; i < lista.length; i++) if (lista[i].dataInicio < minD) minD = lista[i].dataInicio;
  var totalDias = Math.max(diffDias(minD, hoje), 1);

  html += '<div style="display:flex;flex-direction:column;gap:12px;">';
  for (var j = 0; j < lista.length; j++) {
    var p = lista[j];
    var fimEfetivo = p.dataFim || hoje;
    var offsetPct = (diffDias(minD, p.dataInicio) / totalDias) * 100;
    var larguraPct = Math.max((diffDias(p.dataInicio, fimEfetivo) / totalDias) * 100, 1.5);
    var cor = p.quem === 'tarcisio' ? '#1A6B9A' : '#C2185B';
    var icone = p.tipo === 'remedio' ? '💊' : '🧴';
    var emUso = !p.dataFim;
    html += '<div>';
    html += '<div style="font-size:12px;font-weight:600;color:var(--txt);margin-bottom:4px;">' + icone + ' ' + esc(p.nome) + (emUso ? ' <span style="color:#2D6A4F;">(em uso)</span>' : '') + '</div>';
    html += '<div style="position:relative;background:var(--bg);border-radius:6px;height:14px;width:100%;">';
    html += '<div style="position:absolute;left:' + offsetPct + '%;width:' + larguraPct + '%;background:' + cor + ';height:100%;border-radius:6px;"></div>';
    html += '</div>';
    html += '</div>';
  }
  html += '</div>';
  html += '<div class="li-sub" style="margin-top:12px;">' + fmtDate(minD) + ' até hoje (' + fmtDate(hoje) + ')</div>';
  html += '<div class="legend" style="margin-top:6px;"><span><i style="background:#1A6B9A;"></i>Tarcísio</span><span><i style="background:#C2185B;"></i>Aline</span></div>';
  html += '</div>';
  return html;
}

// ===================== CAPTURA DE CAMPOS DO TREINO (evita perda ao trocar tipo) =====================
window._treinoCamposTemp = {};
var CAMPOS_TREINO_TEXTO = ['treinoDuracaoMin', 'treinoDistancia', 'treinoFcMedia', 'treinoCalorias'];
function capturarCamposTreino() {
  for (var i = 0; i < CAMPOS_TREINO_TEXTO.length; i++) {
    var elT = document.getElementById(CAMPOS_TREINO_TEXTO[i]);
    if (elT) window._treinoCamposTemp[CAMPOS_TREINO_TEXTO[i]] = elT.value;
  }
}
window.capturarCamposTreino = capturarCamposTreino;
function valorCampoTreino(id, padrao) {
  if (window._treinoCamposTemp[id] !== undefined) return window._treinoCamposTemp[id];
  return padrao === undefined ? '' : padrao;
}

// ===================== PERFORMANCE DE CORRIDA (ritmo/pace ao longo do tempo) =====================
window._perfCorridaPessoa = window._perfCorridaPessoa || 'tarcisio';

function calcRitmo(distanciaKm, duracaoMin) {
  if (!distanciaKm || !duracaoMin) return null;
  return duracaoMin / distanciaKm; // min/km
}
function formatarRitmo(ritmo) {
  if (ritmo === null || ritmo === undefined) return '—';
  var minutos = Math.floor(ritmo);
  var segundos = Math.round((ritmo - minutos) * 60);
  if (segundos === 60) { minutos++; segundos = 0; }
  return minutos + "'" + pad2(segundos) + '"/km';
}

function setPerfCorridaPessoa(quem) {
  window._perfCorridaPessoa = quem;
  renderTreino();
}
window.setPerfCorridaPessoa = setPerfCorridaPessoa;

window._perfCorridaMetrica = window._perfCorridaMetrica || 'ritmo';
function setPerfCorridaMetrica(m) {
  window._perfCorridaMetrica = m;
  renderTreino();
}
window.setPerfCorridaMetrica = setPerfCorridaMetrica;

function renderPerformanceCorridaCard() {
  var pessoa = window._perfCorridaPessoa;
  var metrica = window._perfCorridaMetrica || 'ritmo';
  var nomeLabel = pessoa === 'tarcisio' ? 'Tarcísio' : 'Aline';
  var corridas = window.ST[pessoa].treinos.filter(function (t) { return t.tipo === 'corrida' && t.distancia; }).slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });

  var html = '<div class="card"><div class="card-title">🏃‍♂️ Performance de corrida</div>';
  html += '<div class="period-pick" style="margin-bottom:10px;">';
  html += '<button type="button" class="' + (pessoa === 'tarcisio' ? 'on' : '') + '" onclick="setPerfCorridaPessoa(\'tarcisio\')">👨 Tarcísio</button>';
  html += '<button type="button" class="' + (pessoa === 'aline' ? 'on' : '') + '" onclick="setPerfCorridaPessoa(\'aline\')">👩 Aline</button>';
  html += '</div>';

  if (corridas.length === 0) {
    html += '<div class="li-sub">Nenhuma corrida com distância registrada ainda para ' + nomeLabel + '.</div></div>';
    return html;
  }

  var distanciaTotal = 0, melhorRitmo = null;
  for (var i = 0; i < corridas.length; i++) {
    distanciaTotal += corridas[i].distancia;
    var duracaoR = duracaoTreino(corridas[i]);
    var ritmoR = calcRitmo(corridas[i].distancia, duracaoR);
    if (ritmoR !== null && (melhorRitmo === null || ritmoR < melhorRitmo)) melhorRitmo = ritmoR;
  }

  html += '<div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + fmt1(distanciaTotal) + 'km</div><div class="lbl">Distância total</div></div>';
  html += '<div class="stat-box"><div class="num">' + formatarRitmo(melhorRitmo) + '</div><div class="lbl">Melhor ritmo (recorde)</div></div>';
  html += '</div>';

  var opcoesMetrica = [['ritmo', 'Ritmo'], ['distancia', 'Distância'], ['calorias', 'Calorias'], ['fcMedia', 'FC média']];
  html += '<div class="pill-row" style="margin-top:12px;margin-bottom:6px;">';
  for (var o = 0; o < opcoesMetrica.length; o++) {
    html += '<button type="button" class="tipo-pill' + (metrica === opcoesMetrica[o][0] ? ' on' : '') + '" onclick="setPerfCorridaMetrica(\'' + opcoesMetrica[o][0] + '\')">' + opcoesMetrica[o][1] + '</button>';
  }
  html += '</div>';
  html += renderFiltroPeriodoGrafico('treinoPerf', 'renderTreino', 'completo');

  var pontos = [];
  for (var j = 0; j < corridas.length; j++) {
    var c = corridas[j];
    var v = null;
    if (metrica === 'ritmo') { var dur = duracaoTreino(c); v = calcRitmo(c.distancia, dur); }
    else if (metrica === 'distancia') v = c.distancia;
    else if (metrica === 'calorias') v = c.calorias || null;
    else if (metrica === 'fcMedia') v = c.fcMedia || null;
    if (v !== null && v !== undefined) pontos.push({ x: c.data, y: v });
  }
  pontos = filtrarPontosPorPeriodoGrafico(pontos, 'treinoPerf');

  var rotulos = { ritmo: 'Ritmo (min/km)', distancia: 'Distância (km)', calorias: 'Calorias', fcMedia: 'FC média (bpm)' };
  var formatadores = { ritmo: formatarRitmo, distancia: fmt1, calorias: fmt1, fcMedia: fmt1 };
  html += '<div class="card-sub" style="font-weight:700;color:var(--txt);margin-top:6px;">' + rotulos[metrica] + ' ao longo do tempo</div>';
  var cor = pessoa === 'tarcisio' ? '#1A6B9A' : '#C2185B';
  html += renderGraficoLinha(pontos, cor, formatadores[metrica]);
  html += '</div>';
  return html;
}



// atualiza o Início a cada minuto para os alertas de remédio mudarem de aviso para atraso
setInterval(function () {
  try {
    var sec = document.getElementById('sec-inicio');
    if (sec && sec.classList.contains('on') && window.ST && window.ST.tratamentos && !document.querySelector('.modal-bg.on')) renderInicio();
  } catch (e) {}
}, 60000);
