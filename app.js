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
function calcDuracaoSono(dormir, acordar) {
  var a = horaParaMin(dormir);
  var b = horaParaMin(acordar);
  if (a === null || b === null) return null;
  var dur = b - a;
  if (dur <= 0) dur += 24 * 60;
  return dur;
}
function calcSonoReal(dormir, acordar, intervalo) {
  var bruto = calcDuracaoSono(dormir, acordar);
  if (bruto === null) return null;
  var i = Number(intervalo) || 0;
  var real = bruto - i;
  return real < 0 ? 0 : real;
}
function calcDuracaoAtividade(inicio, fim) {
  var a = horaParaMin(inicio);
  var b = horaParaMin(fim);
  if (a === null || b === null) return null;
  var dur = b - a;
  if (dur < 0) dur += 24 * 60;
  return dur;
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
var MODULOS_COM_REGISTRO = ['sono', 'treino', 'corpo', 'juntos', 'intimidade', 'saude', 'ciclo', 'alcool', 'biblia'];

// ===================== PROTEÇÃO CONTRA GESTO DE "VOLTAR" DO NAVEGADOR FECHANDO OS POPUPS =====================
// No iPhone, arrastar da borda da tela pra voltar pode navegar a página inteira e fechar todos os popups sem querer.
// Isso "prende" o botão/gesto de voltar: se algum popup estiver aberto, ele só fecha o popup em vez de sair da página.
var ORDEM_MODAIS_PARA_VOLTAR = ['modal-campo', 'modal-remedio', 'modal-foto', 'modal-referencia', 'modal-prompt-sono'];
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
function renderAll() {
  if (!window._abaAtual) {
    window._abaAtual = 'sono';
    var fabInit = document.getElementById('fabRegistrar');
    if (fabInit) fabInit.style.display = 'block';
  }
  renderTopbar();
  renderSono();
  renderTreino();
  renderCorpo();
  renderJuntos();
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

// ===================== SONO =====================
function renderSono() {
  var modalAbertoAntes_renderSono = modalEstaAberto('modal-form-sono');
  var el = document.getElementById('sec-sono');
  var editando = window._editId.sono;
  var html = '';
  html += renderInsightSonoCard();
  html += renderIndoDormirCard();
  html += '<div class="modal-bg" id="modal-form-sono">';
  html += '<div class="modal">';
  html += '<button class="modal-close" onclick="fecharModal(\'modal-form-sono\')">✕</button>';
  html += '<div class="card-title">😴 ' + (editando ? 'Editar registro de sono' : 'Registrar sono') + '</div>';
  html += '<div class="card-sub">Selecione quem e preencha os horários</div>';
  html += '<div class="field"><div class="quem-pick" id="sonoQuemPick">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('sonoQuem', 'tarcisio') + '" onclick="selectSingle(\'sonoQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('sonoQuem', 'aline') + '" onclick="selectSingle(\'sonoQuem\',\'aline\',this)">👩 Aline</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Horário de dormir</label>' + campoModalHtml('sonoDormir', 'time', valorPendente('sonoDormir', eb('sono', 'dormir')), 'Horário de dormir', 'renderSono') + '</div>';
  html += '<div class="field"><label>Horário de acordar</label>' + campoModalHtml('sonoAcordar', 'time', valorPendente('sonoAcordar', eb('sono', 'acordar')), 'Horário de acordar', 'renderSono') + '</div>';
  html += '<div class="field"><label>Data (da noite de dormir)</label>' + campoModalHtml('sonoData', 'date', valorPendente('sonoData', eb('sono', 'data', hojeISO())), 'Data da noite de dormir', 'renderSono') + '</div>';
  html += '<div class="field"><label>Despertares (número, sem contar banheiro)</label><input class="input" type="number" id="sonoDespertares" value="' + valorCampo('sonoDespertares', eb('sono', 'despertares', 0)) + '"></div>';
  html += '<div class="field"><label>Tempo total acordado durante a noite (min, opcional)</label><input class="input" type="number" id="sonoIntervalo" value="' + valorCampo('sonoIntervalo', eb('sono', 'intervalo', 0)) + '"></div>';
  html += '<div class="field"><label>Observação (opcional)</label><textarea class="input" id="sonoObs">' + valorCampo('sonoObs', eb('sono', 'obs')) + '</textarea></div>';
  html += '<button class="btn btn-primary" onclick="salvarSono()">' + (editando ? 'Salvar edição' : 'Salvar registro') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'sono\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';

  html += '<div class="card"><div class="card-title">Estatísticas</div>' + renderPeriodoPicker('sono') + '</div>';
  html += renderStatsSono();
  html += renderGraficoBarrasSono();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="sonoLista"></div></div>';
  el.innerHTML = html;
  renderListaSono();
  if (editando || modalAbertoAntes_renderSono) abrirModal('modal-form-sono');
}

function renderIndoDormirCard() {
  var html = '<div class="card"><div class="card-title">😴 Indo dormir agora?</div>';
  html += '<div class="card-sub">Um toque registra o horário de agora como início do sono de hoje</div>';
  html += '<div class="quem-pick">';
  html += '<button type="button" class="quem-btn q-tarcisio" onclick="registrarIndoDormir(\'tarcisio\')">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline" onclick="registrarIndoDormir(\'aline\')">👩 Aline</button>';
  html += '</div></div>';
  return html;
}

function registrarIndoDormir(quem) {
  var agora = agoraHora();
  if (!confirm('Registrar que ' + (quem === 'tarcisio' ? 'Tarcísio' : 'Aline') + ' foi dormir agora (' + agora + ')?')) return;
  var hoje = hojeISO();
  var arr = window.ST[quem].sono;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].data === hoje) { reg = arr[i]; break; }
  if (!reg) { reg = { id: uid(), data: hoje, despertares: 0, intervalo: 0, obs: '', registradoPor: window._userName || null }; arr.push(reg); }
  reg.dormir = agora;
  window.saveState();
  mostrarToast('Boa noite, ' + (quem === 'tarcisio' ? 'Tarcísio' : 'Aline') + '! 😴');
  renderSono();
}
window.registrarIndoDormir = registrarIndoDormir;

function renderInsightSonoCard() {
  var html = '<div class="card ai-box"><div class="card-title">💡 Insight</div>';
  var linhas = [];
  ['tarcisio', 'aline'].forEach(function (quem) {
    var nomeLabel = quem === 'tarcisio' ? 'Tarcísio' : 'Aline';
    var arr = window.ST[quem].sono;
    if (arr.length === 0) { linhas.push(nomeLabel + ': nenhum registro de sono ainda.'); return; }
    var ordenadoDesc = arr.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    var ultimo = ordenadoDesc[0];
    var diasSemRegistro = diffDias(ultimo.data, hojeISO());

    var recentes = [], anteriores = [];
    for (var i = 0; i < arr.length; i++) {
      var d = diffDias(arr[i].data, hojeISO());
      if (d >= 0 && d <= 6) recentes.push(arr[i]);
      else if (d >= 7 && d <= 13) anteriores.push(arr[i]);
    }
    var minsRecentes = [], minsAnteriores = [];
    for (var j = 0; j < recentes.length; j++) { var mr = calcSonoReal(recentes[j].dormir, recentes[j].acordar, recentes[j].intervalo); if (mr !== null) minsRecentes.push(mr); }
    for (var k = 0; k < anteriores.length; k++) { var ma = calcSonoReal(anteriores[k].dormir, anteriores[k].acordar, anteriores[k].intervalo); if (ma !== null) minsAnteriores.push(ma); }
    var mediaRecente = media(minsRecentes), mediaAnterior = media(minsAnteriores);

    var frase = nomeLabel + ': ';
    if (mediaRecente !== null) {
      frase += 'média de ' + minParaHoras(mediaRecente) + ' de sono real por noite nos últimos 7 dias';
      if (mediaAnterior !== null) {
        var diffMin = mediaRecente - mediaAnterior;
        if (Math.abs(diffMin) < 10) frase += ', estável em relação à semana anterior.';
        else if (diffMin > 0) frase += ', melhorando em relação à semana anterior (+' + Math.round(diffMin) + 'min).';
        else frase += ', piorando em relação à semana anterior (' + Math.round(diffMin) + 'min).';
      } else {
        frase += '.';
      }
    } else {
      frase += 'sem registros de sono nos últimos 7 dias.';
    }
    if (diasSemRegistro >= 2) frase += ' ⚠️ Já se passaram ' + diasSemRegistro + ' dias sem nenhum registro novo.';
    linhas.push(frase);
  });
  html += linhas.join('<br><br>');
  html += '</div>';
  return html;
}

function renderStatsSono() {
  var st = window.ST;
  var durT = [], durA = [], desT = [], desA = [];
  var sonoTF = filtrarPeriodo(st.tarcisio.sono, 'data', 'sono');
  var sonoAF = filtrarPeriodo(st.aline.sono, 'data', 'sono');
  for (var i = 0; i < sonoTF.length; i++) {
    var r = sonoTF[i];
    var d = calcSonoReal(r.dormir, r.acordar, r.intervalo);
    if (d !== null) durT.push(d);
    desT.push(r.despertares || 0);
  }
  for (var j = 0; j < sonoAF.length; j++) {
    var r2 = sonoAF[j];
    var d2 = calcSonoReal(r2.dormir, r2.acordar, r2.intervalo);
    if (d2 !== null) durA.push(d2);
    desA.push(r2.despertares || 0);
  }
  var html = '<div class="card"><div class="card-title">Comparativo de sono</div>';
  html += '<div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + minParaHoras(media(durT)) + '</div><div class="lbl">👨 Tarcísio — média</div></div>';
  html += '<div class="stat-box"><div class="num">' + minParaHoras(media(durA)) + '</div><div class="lbl">👩 Aline — média</div></div>';
  html += '<div class="stat-box"><div class="num">' + fmt1(media(desT)) + '</div><div class="lbl">Despertares/noite — Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + fmt1(media(desA)) + '</div><div class="lbl">Despertares/noite — Aline</div></div>';
  html += '</div></div>';
  return html;
}

function renderListaSono() {
  var todos = [];
  for (var i = 0; i < window.ST.tarcisio.sono.length; i++) {
    var r = window.ST.tarcisio.sono[i]; r._quem = 'tarcisio'; todos.push(r);
  }
  for (var j = 0; j < window.ST.aline.sono.length; j++) {
    var r2 = window.ST.aline.sono[j]; r2._quem = 'aline'; todos.push(r2);
  }
  todos.sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (todos.length === 0) html = '<div class="li-sub">Nenhum registro ainda.</div>';
  for (var k = 0; k < todos.length; k++) {
    var reg = todos[k];
    var quemLabel = reg._quem === 'tarcisio' ? '👨 Tarcísio' : '👩 Aline';
    var dur = calcSonoReal(reg.dormir, reg.acordar, reg.intervalo);
    html += '<div class="list-item">';
    html += '<div><div class="li-main">' + quemLabel + ' — ' + fmtDate(reg.data) + '</div>';
    html += '<div class="li-sub">' + reg.dormir + ' → ' + reg.acordar + (reg.intervalo ? ' (−' + reg.intervalo + 'min acordado)' : '') + ' · sono real: ' + minParaHoras(dur) + ' · ' + (reg.despertares || 0) + ' despertar(es)</div>';
    if (reg.obs) html += '<div class="li-sub">' + esc(reg.obs) + '</div>';
    html += '</div>';
    html += '<div class="li-actions"><button onclick="editarSono(\'' + reg._quem + '\',' + reg.id + ')">✏️</button><button onclick="excluirSono(\'' + reg._quem + '\',' + reg.id + ')">🗑</button></div>';
    html += '</div>';
  }
  document.getElementById('sonoLista').innerHTML = html;
}

function editarSono(quem, id) {
  window._camposTemp = {};
  var arr = window.ST[quem].sono;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.sonoQuem = quem;
  window._editId.sono = { quem: quem, id: id };
  window._editBuffer.sono = { dormir: reg.dormir, acordar: reg.acordar, data: reg.data, despertares: reg.despertares, intervalo: reg.intervalo, obs: reg.obs };
  limparValoresPendentes(['sonoDormir', 'sonoAcordar', 'sonoData']);
  renderSono();
}
window.editarSono = editarSono;

function salvarSono() {
  var quem = window._sel.sonoQuem;
  if (!quem) { alert('Selecione quem (Tarcísio ou Aline)'); return; }
  var dormir = valorPendente('sonoDormir', eb('sono', 'dormir'));
  var acordar = valorPendente('sonoAcordar', eb('sono', 'acordar'));
  var data = valorPendente('sonoData', eb('sono', 'data', hojeISO())) || hojeISO();
  if (!dormir || !acordar) { alert('Preencha os horários'); return; }
  var editando = window._editId.sono;
  var reg = {
    id: editando ? editando.id : uid(),
    data: data,
    dormir: dormir,
    acordar: acordar,
    despertares: Number(document.getElementById('sonoDespertares').value) || 0,
    intervalo: Number(document.getElementById('sonoIntervalo').value) || 0,
    obs: document.getElementById('sonoObs').value || '',
    registradoPor: window._userName || null
  };
  if (editando) {
    var arrAntigo = window.ST[editando.quem].sono;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.sono = null;
    window._editBuffer.sono = null;
  }
  window.ST[quem].sono.push(reg);
  window.saveState();
  window._sel = {};
  window._camposTemp = {};
  limparValoresPendentes(['sonoDormir', 'sonoAcordar', 'sonoData']);
  renderSono();
  fecharModal('modal-form-sono');
  mostrarToast('Sono registrado ✅');
}
window.salvarSono = salvarSono;

function excluirSono(quem, id) {
  if (!confirm('Excluir este registro de sono?')) return;
  var arr = window.ST[quem].sono;
  for (var i = 0; i < arr.length; i++) {
    if (arr[i].id === id) { arr.splice(i, 1); break; }
  }
  window.saveState();
  renderSono();
}
window.excluirSono = excluirSono;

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
  html += '<div class="field"><label>Início</label>' + campoModalHtml('treinoInicio', 'time', valorPendente('treinoInicio', eb('treino', 'inicio')), 'Início do treino', 'renderTreino') + '</div>';
  html += '<div class="field"><label>Fim</label>' + campoModalHtml('treinoFim', 'time', valorPendente('treinoFim', eb('treino', 'fim')), 'Fim do treino', 'renderTreino') + '</div>';
  if (window._sel.treinoTipo === 'corrida') {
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
  for (var i = 0; i < treinoTF.length; i++) { var d = calcDuracaoAtividade(treinoTF[i].inicio, treinoTF[i].fim); if (d) minT += d; }
  for (var j = 0; j < treinoAF.length; j++) { var d2 = calcDuracaoAtividade(treinoAF[j].inicio, treinoAF[j].fim); if (d2) minA += d2; }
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
    var dur = calcDuracaoAtividade(reg.inicio, reg.fim);
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + quemLabel + ' — ' + tipoTreinoLabel(reg.tipo) + '</div>';
    html += '<div class="li-sub">' + fmtDate(reg.data) + ' · ' + reg.inicio + '–' + reg.fim + ' (' + minParaHoras(dur) + ') · ' + (reg.intensidade || '') + '</div>';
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
  window._editBuffer.treino = { data: reg.data, inicio: reg.inicio, fim: reg.fim, obs: reg.obs, distancia: reg.distancia, fcMedia: reg.fcMedia, calorias: reg.calorias };
  window._treinoCamposTemp = {};
  limparValoresPendentes(['treinoData', 'treinoInicio', 'treinoFim']);
  renderTreino();
}
window.editarTreino = editarTreino;

function salvarTreino() {
  var quem = window._sel.treinoQuem;
  var tipo = window._sel.treinoTipo;
  var intensidade = window._sel.treinoIntensidade;
  if (!quem) { alert('Selecione quem'); return; }
  var inicio = valorPendente('treinoInicio', eb('treino', 'inicio'));
  var fim = valorPendente('treinoFim', eb('treino', 'fim'));
  if (!inicio || !fim) { alert('Preencha horário de início e fim'); return; }
  var editando = window._editId.treino;
  var elDist = document.getElementById('treinoDistancia');
  var elFc = document.getElementById('treinoFcMedia');
  var elCal = document.getElementById('treinoCalorias');
  var reg = {
    id: editando ? editando.id : uid(), data: valorPendente('treinoData', eb('treino', 'data', hojeISO())) || hojeISO(),
    tipo: tipo || 'outro', inicio: inicio, fim: fim, intensidade: intensidade || 'moderada',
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
  limparValoresPendentes(['treinoData', 'treinoInicio', 'treinoFim']);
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
var TIPOS_JUNTOS = [
  { v: 'jantar_fora', l: '🍽️ Jantar/Almoço fora' }, { v: 'jantar_casa', l: '🏠 Jantar em casa a dois' },
  { v: 'serie_filme', l: '📺 Série/filme' }, { v: 'passeio', l: '🚶 Passeio juntos' },
  { v: 'shopping', l: '🛍️ Shopping' }, { v: 'poker', l: '🃏 Poker' },
  { v: 'receber_pessoas', l: '🏡 Receber pessoas em casa' }, { v: 'casa_amigos', l: '👥 Casa de amigos' },
  { v: 'museu', l: '🏛️ Museu' }, { v: 'hotel', l: '🏨 Hotel' },
  { v: 'parque', l: '🌳 Parque' }, { v: 'piscina', l: '🏊 Piscina' },
  { v: 'praia', l: '🏖️ Praia' }, { v: 'outro', l: '➕ Outro' }
];

function juntosQuemLabel(v) {
  if (v === 'tarcisio') return '👨 Tarcísio';
  if (v === 'aline') return '👩 Aline';
  if (v === 'familia') return '👨‍👩‍👦‍👦 Família';
  return '👫 Casal';
}

function tipoJuntosLabel(v) {
  for (var i = 0; i < TIPOS_JUNTOS.length; i++) if (TIPOS_JUNTOS[i].v === v) return TIPOS_JUNTOS[i].l;
  return v;
}

function renderJuntos() {
  var modalAbertoAntes_renderJuntos = modalEstaAberto('modal-form-juntos');
  var el = document.getElementById('sec-juntos');
  var editando = window._editId.juntos;
  var html = '';
  html += renderInsightLazerCard();
  html += '<div class="modal-bg" id="modal-form-juntos"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-juntos\')">✕</button><div class="card-title">🎉 ' + (editando ? 'Editar evento de lazer' : 'Registrar tempo juntos') + '</div>';
  html += '<div class="field"><label>Quem participou</label><div class="pill-row">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('juntosQuem', 'tarcisio') + '" onclick="selectSingle(\'juntosQuem\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('juntosQuem', 'aline') + '" onclick="selectSingle(\'juntosQuem\',\'aline\',this)">👩 Aline</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('juntosQuem', 'casal') + '" onclick="selectSingle(\'juntosQuem\',\'casal\',this)">👫 Casal</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('juntosQuem', 'familia') + '" onclick="selectSingle(\'juntosQuem\',\'familia\',this)">👨‍👩‍👦‍👦 Família</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Tipo</label><div class="pill-row">';
  for (var i = 0; i < TIPOS_JUNTOS.length; i++) html += '<button type="button" class="tipo-pill' + pillOn('juntosTipo', TIPOS_JUNTOS[i].v) + '" onclick="selectSingle(\'juntosTipo\',\'' + TIPOS_JUNTOS[i].v + '\',this)">' + TIPOS_JUNTOS[i].l + '</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Contexto</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('juntosContexto', 'natal') + '" onclick="selectSingle(\'juntosContexto\',\'natal\',this)">🏠 Cidade natal</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('juntosContexto', 'viagem') + '" onclick="selectSingle(\'juntosContexto\',\'viagem\',this)">✈️ Viagem</button>';
  html += '</div></div>';
  if (window._sel.juntosContexto === 'viagem') {
    html += '<div class="field"><label>Qual viagem?</label><div class="pill-row">';
    var todasViagensForm = window.ST.viagens.lista.slice().sort(function (a, b) { return a.dataInicio < b.dataInicio ? 1 : -1; });
    if (todasViagensForm.length === 0) html += '<div class="li-sub">Nenhuma viagem cadastrada ainda — cadastre uma mais abaixo.</div>';
    for (var vi = 0; vi < todasViagensForm.length; vi++) {
      html += '<button type="button" class="tipo-pill' + pillOn('juntosViagemId', String(todasViagensForm[vi].id)) + '" onclick="selectSingle(\'juntosViagemId\',\'' + todasViagensForm[vi].id + '\',this)">' + esc(todasViagensForm[vi].nome) + '</button>';
    }
    html += '</div></div>';
  }
  html += '<div class="field"><label>Data</label>' + campoModalHtml('juntosData', 'date', valorPendente('juntosData', eb('juntos', 'data', hojeISO())), 'Data do evento', 'renderJuntos') + '</div>';
  html += '<div class="field"><label>Duração (min, opcional)</label><input class="input" type="number" id="juntosDuracao" value="' + valorCampo('juntosDuracao', eb('juntos', 'duracao')) + '"></div>';
  html += '<div class="field"><label>Observação (opcional)</label><textarea class="input" id="juntosObs">' + valorCampo('juntosObs', eb('juntos', 'obs')) + '</textarea></div>';
  html += '<button class="btn btn-primary" onclick="salvarJuntos()">' + (editando ? 'Salvar edição' : 'Salvar registro') + '</button>';
  if (editando) html += ' <button class="btn btn-ghost" onclick="cancelarEdicao(\'juntos\')" style="margin-top:8px;">Cancelar edição</button>';
  html += '</div></div>';
  html += '<div class="card"><div class="card-title">Estatísticas</div>' + renderPeriodoPicker('juntos') + '</div>';
  html += renderStatsJuntos();
  html += renderGraficoBarrasLazer();
  html += renderStatsViagens();
  html += renderViagensCard();
  html += '<div class="card"><div class="card-title">Histórico</div><div id="juntosLista"></div></div>';
  el.innerHTML = html;
  renderListaJuntos();
  renderListaViagens();
  if (editando || modalAbertoAntes_renderJuntos) abrirModal('modal-form-juntos');
}

function renderStatsJuntos() {
  var arr = filtrarPeriodo(window.ST.juntos.momentos, 'data', 'juntos');
  var contagem = {}, ultimo = {}, porQuem = { tarcisio: 0, aline: 0, casal: 0, familia: 0 };
  var porTipoQuem = {};
  for (var i = 0; i < TIPOS_JUNTOS.length; i++) { contagem[TIPOS_JUNTOS[i].v] = 0; porTipoQuem[TIPOS_JUNTOS[i].v] = { tarcisio: 0, aline: 0, casal: 0, familia: 0 }; }
  for (var j = 0; j < arr.length; j++) {
    var r = arr[j];
    contagem[r.tipo] = (contagem[r.tipo] || 0) + 1;
    porQuem[r.quem] = (porQuem[r.quem] || 0) + 1;
    if (!porTipoQuem[r.tipo]) porTipoQuem[r.tipo] = { tarcisio: 0, aline: 0, casal: 0, familia: 0 };
    porTipoQuem[r.tipo][r.quem] = (porTipoQuem[r.tipo][r.quem] || 0) + 1;
    if (!ultimo[r.tipo] || r.data > ultimo[r.tipo]) ultimo[r.tipo] = r.data;
  }
  var html = '<div class="card"><div class="card-title">Por pessoa</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + (porQuem.tarcisio || 0) + '</div><div class="lbl">👨 Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + (porQuem.aline || 0) + '</div><div class="lbl">👩 Aline</div></div>';
  html += '<div class="stat-box"><div class="num">' + (porQuem.casal || 0) + '</div><div class="lbl">👫 Casal</div></div>';
  html += '<div class="stat-box"><div class="num">' + (porQuem.familia || 0) + '</div><div class="lbl">👨‍👩‍👦‍👦 Família</div></div>';
  html += '</div></div>';
  html += '<div class="card"><div class="card-title">Por tipo de evento e pessoa</div><table class="tbl"><tr><th>Tipo</th><th>👨</th><th>👩</th><th>👫</th><th>👨‍👩‍👦‍👦</th><th>Última vez</th></tr>';
  for (var k = 0; k < TIPOS_JUNTOS.length; k++) {
    var t = TIPOS_JUNTOS[k];
    if ((contagem[t.v] || 0) === 0) continue;
    var pq = porTipoQuem[t.v];
    var dias = ultimo[t.v] ? diffDias(ultimo[t.v], hojeISO()) + 'd atrás' : '—';
    html += '<tr><td>' + t.l + '</td><td>' + (pq.tarcisio || 0) + '</td><td>' + (pq.aline || 0) + '</td><td>' + (pq.casal || 0) + '</td><td>' + (pq.familia || 0) + '</td><td>' + dias + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

function renderListaJuntos() {
  var arr = window.ST.juntos.momentos.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var html = '';
  if (arr.length === 0) html = '<div class="li-sub">Nenhum registro ainda.</div>';
  for (var i = 0; i < arr.length; i++) {
    var reg = arr[i];
    html += '<div class="list-item"><div>';
    html += '<div class="li-main">' + tipoJuntosLabel(reg.tipo) + ' — ' + juntosQuemLabel(reg.quem) + '</div>';
    html += '<div class="li-sub">' + fmtDate(reg.data) + (reg.duracao ? ' · ' + reg.duracao + ' min' : '') + '</div>';
    if (reg.contexto === 'viagem') {
      var nomeViagem = null;
      for (var vv = 0; vv < window.ST.viagens.lista.length; vv++) if (window.ST.viagens.lista[vv].id === reg.viagemId) { nomeViagem = window.ST.viagens.lista[vv].nome; break; }
      html += '<div class="li-sub">✈️ ' + (nomeViagem ? esc(nomeViagem) : 'Viagem') + '</div>';
    }
    if (reg.obs) html += '<div class="li-sub">' + esc(reg.obs) + '</div>';
    html += '</div><div class="li-actions"><button onclick="editarJuntos(' + reg.id + ')">✏️</button><button onclick="excluirJuntos(' + reg.id + ')">🗑</button></div></div>';
  }
  document.getElementById('juntosLista').innerHTML = html;
}

function editarJuntos(id) {
  window._camposTemp = {};
  var arr = window.ST.juntos.momentos;
  var reg = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { reg = arr[i]; break; }
  if (!reg) return;
  window._sel = {};
  window._sel.juntosQuem = reg.quem;
  window._sel.juntosTipo = reg.tipo;
  window._sel.juntosContexto = reg.contexto || 'natal';
  window._sel.juntosViagemId = reg.viagemId ? String(reg.viagemId) : null;
  window._editId.juntos = { id: id };
  window._editBuffer.juntos = { data: reg.data, duracao: reg.duracao, obs: reg.obs };
  limparValoresPendentes(['juntosData']);
  renderJuntos();
}
window.editarJuntos = editarJuntos;

function salvarJuntos() {
  var quem = window._sel.juntosQuem;
  var tipo = window._sel.juntosTipo;
  if (!tipo) { alert('Selecione o tipo'); return; }
  var contexto = window._sel.juntosContexto || 'natal';
  var viagemId = (contexto === 'viagem' && window._sel.juntosViagemId) ? Number(window._sel.juntosViagemId) : null;
  var editando = window._editId.juntos;
  var reg = {
    id: editando ? editando.id : uid(), data: valorPendente('juntosData', eb('juntos', 'data', hojeISO())) || hojeISO(),
    quem: quem || 'casal', tipo: tipo, contexto: contexto, viagemId: viagemId,
    duracao: Number(document.getElementById('juntosDuracao').value) || null,
    obs: document.getElementById('juntosObs').value || '', registradoPor: window._userName || null
  };
  if (editando) {
    var arrAntigo = window.ST.juntos.momentos;
    for (var i = 0; i < arrAntigo.length; i++) if (arrAntigo[i].id === editando.id) { arrAntigo.splice(i, 1); break; }
    window._editId.juntos = null;
    window._editBuffer.juntos = null;
  }
  window.ST.juntos.momentos.push(reg);
  window.saveState();
  limparValoresPendentes(['juntosData']);
  window._sel = {};
  window._camposTemp = {};
  renderJuntos();
  fecharModal('modal-form-juntos');
  mostrarToast('Lazer registrado ✅');
}
window.salvarJuntos = salvarJuntos;

// ===================== VIAGENS (viagem-mãe / sub-viagem) =====================
function renderStatsViagens() {
  var todasViagens = filtrarPeriodo(window.ST.viagens.lista, 'dataInicio', 'juntos');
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
  html += '<div class="field"><label>Hotel (opcional)</label><input class="input" id="viagemHotel" placeholder="Ex: Hotel Clara" value="' + eb('viagem', 'hotel') + '"></div>';
  html += '<div class="field"><label>Data de início</label>' + campoModalHtml('viagemDataInicio', 'date', valorPendente('viagemDataInicio', eb('viagem', 'dataInicio', hojeISO())), 'Início da viagem', 'renderJuntos') + '</div>';
  html += '<div class="field"><label>Data de fim</label>' + campoModalHtml('viagemDataFim', 'date', valorPendente('viagemDataFim', eb('viagem', 'dataFim')), 'Fim da viagem', 'renderJuntos') + '</div>';
  html += '<div class="field"><label>Faz parte de outra viagem? (opcional)</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('viagemPaiId', '') + '" onclick="selectSingle(\'viagemPaiId\',\'\',this)">Nenhuma (viagem principal)</button>';
  var topo = window.ST.viagens.lista.filter(function (v) { return !v.viagemPaiId && (!editando || v.id !== editando.id); });
  for (var i = 0; i < topo.length; i++) {
    html += '<button type="button" class="tipo-pill' + pillOn('viagemPaiId', String(topo[i].id)) + '" onclick="selectSingle(\'viagemPaiId\',\'' + topo[i].id + '\',this)">' + esc(topo[i].nome) + '</button>';
  }
  html += '</div></div>';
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
  renderJuntos();
}
window.editarViagem = editarViagem;

function cancelarEdicaoViagem() {
  window._editId.viagem = null;
  window._editBuffer.viagem = null;
  window._sel.viagemPaiId = null;
  limparValoresPendentes(['viagemDataInicio', 'viagemDataFim']);
  renderJuntos();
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
  renderJuntos();
}
window.salvarViagem = salvarViagem;

function excluirViagem(id) {
  if (!confirm('Excluir esta viagem? Sub-viagens vinculadas ficarão sem viagem-mãe.')) return;
  var arr = window.ST.viagens.lista;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  for (var j = 0; j < arr.length; j++) if (arr[j].viagemPaiId === id) arr[j].viagemPaiId = null;
  window.saveState();
  renderJuntos();
}
window.excluirViagem = excluirViagem;

function excluirJuntos(id) {
  if (!confirm('Excluir este registro?')) return;
  var arr = window.ST.juntos.momentos;
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { arr.splice(i, 1); break; }
  window.saveState();
  renderJuntos();
}
window.excluirJuntos = excluirJuntos;

// ===================== INTIMIDADE =====================
function renderIntimidade() {
  var modalAbertoAntes_renderIntimidade = modalEstaAberto('modal-form-intimidade');
  var el = document.getElementById('sec-intimidade');
  var editando = window._editId.intimidade;
  var valorAtualDH = valorPendente('intimDataHora', eb('intimidade', 'data', hojeISO()) + 'T' + eb('intimidade', 'hora', agoraHora()));
  var dataAtual = valorAtualDH ? valorAtualDH.split('T')[0] : hojeISO();
  var fase = calcFaseCiclo(dataAtual, window.ST.aline.ciclos);
  var html = '';
  html += renderInsightIntimidadeCard();
  html += '<div class="modal-bg" id="modal-form-intimidade"><div class="modal"><button class="modal-close" onclick="fecharModal(\'modal-form-intimidade\')">✕</button><div class="card-title">❤️ ' + (editando ? 'Editar encontro' : 'Registrar encontro') + '</div>';
  html += '<div class="field"><label>Data e horário</label>' + campoModalHtml('intimDataHora', 'datetime-local', valorAtualDH, 'Data e horário do encontro', 'renderIntimidade') + '</div>';
  html += '<div class="field"><label>Iniciativa</label><div class="pill-row">';
  html += '<button type="button" class="quem-btn q-tarcisio' + pillOn('intimIniciativa', 'tarcisio') + '" onclick="selectSingle(\'intimIniciativa\',\'tarcisio\',this)">👨 Tarcísio</button>';
  html += '<button type="button" class="quem-btn q-aline' + pillOn('intimIniciativa', 'aline') + '" onclick="selectSingle(\'intimIniciativa\',\'aline\',this)">👩 Aline</button>';
  html += '<button type="button" class="quem-btn q-juntos' + pillOn('intimIniciativa', 'mutuo') + '" onclick="selectSingle(\'intimIniciativa\',\'mutuo\',this)">👫 Mútuo</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Local</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'casa') + '" onclick="selectSingle(\'intimLocal\',\'casa\',this)">🏠 Casa</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'hotel') + '" onclick="selectSingle(\'intimLocal\',\'hotel\',this)">🏨 Hotel</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'casa_familiares') + '" onclick="selectSingle(\'intimLocal\',\'casa_familiares\',this)">👨‍👩‍👧 Casa de familiares</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('intimLocal', 'outros') + '" onclick="selectSingle(\'intimLocal\',\'outros\',this)">➕ Outros</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Cômodo</label><div class="pill-row">';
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
  html += renderCruzamentoLazerIntimidadeCard();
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
    html += '<div class="li-main">' + fmtDate(reg.data) + ' ' + (reg.hora || '') + '</div>';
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
  window._editId.intimidade = { id: id };
  window._editBuffer.intimidade = { data: reg.data, hora: reg.hora, obs: reg.obs };
  limparValoresPendentes(['intimDataHora']);
  renderIntimidade();
}
window.editarIntimidade = editarIntimidade;

function salvarIntimidade() {
  var iniciativa = window._sel.intimIniciativa;
  var local = window._sel.intimLocal;
  var comodo = window._sel.intimComodo;
  if (!iniciativa || !local || !comodo) { alert('Preencha iniciativa, local e cômodo'); return; }
  var editando = window._editId.intimidade;
  var dataHoraVal = valorPendente('intimDataHora', eb('intimidade', 'data', hojeISO()) + 'T' + eb('intimidade', 'hora', agoraHora())) || (hojeISO() + 'T' + agoraHora());
  var partesDH = dataHoraVal.split('T');
  var reg = {
    id: editando ? editando.id : uid(), data: partesDH[0] || hojeISO(),
    hora: partesDH[1] ? partesDH[1].substring(0, 5) : agoraHora(),
    iniciativa: iniciativa, consumado: 'sim', local: local, comodo: comodo,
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
  limparValoresPendentes(['intimDataHora']);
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
  var el = document.getElementById('sec-saude');
  var editando = window._editId.saude;
  var html = '';
  html += renderInsightSaudeCard();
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
  document.getElementById('remNome').value = nome;
}
window.preencherRemedioComum = preencherRemedioComum;

function renderRemediosTemp() {
  var html = '';
  for (var i = 0; i < _remediosTemp.length; i++) {
    var r = _remediosTemp[i];
    html += '<div class="li-sub">💊 ' + esc(r.nome) + ' — ' + esc(r.dose) + ' às ' + r.horario + ' (' + r.duracao + ' dias) <button onclick="removerRemedioTemp(' + i + ')" style="border:none;background:none;color:var(--red);">✕</button></div>';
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
  html += '<div class="row2">';
  html += '<div class="field"><label>Quantidade</label><input class="input" type="number" id="alcoolQtd" value="' + valorCampo('alcoolQtd', eb('alcool', 'quantidade')) + '"></div>';
  html += '<div class="field"><label>Unidade</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillOn('alcoolUnidade', 'doses') + '" onclick="selectSingle(\'alcoolUnidade\',\'doses\',this)">doses</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('alcoolUnidade', 'tacas') + '" onclick="selectSingle(\'alcoolUnidade\',\'tacas\',this)">taças</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('alcoolUnidade', 'latas') + '" onclick="selectSingle(\'alcoolUnidade\',\'latas\',this)">latas</button>';
  html += '<button type="button" class="tipo-pill' + pillOn('alcoolUnidade', 'garrafas') + '" onclick="selectSingle(\'alcoolUnidade\',\'garrafas\',this)">garrafas</button>';
  html += '</div></div></div>';
  html += '<div class="field"><label>Acompanhamento</label><div class="pill-row">';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'energetico') + '" onclick="selectMulti(\'alcoolAcomp\',\'energetico\',this)">Energético</button>';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'refrigerante') + '" onclick="selectMulti(\'alcoolAcomp\',\'refrigerante\',this)">Refrigerante</button>';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'suco') + '" onclick="selectMulti(\'alcoolAcomp\',\'suco\',this)">Suco</button>';
  html += '<button type="button" class="tipo-pill' + pillMultiOn('alcoolAcomp', 'puro') + '" onclick="selectMulti(\'alcoolAcomp\',\'puro\',this)">Puro</button>';
  html += '</div></div>';
  html += '<div class="field"><label>Data e horário</label>' + campoModalHtml('alcoolDataHora', 'datetime-local', valorPendente('alcoolDataHora', eb('alcool', 'data', hojeISO()) + 'T' + eb('alcool', 'hora', agoraHora())), 'Data e horário do consumo', 'renderAlcool') + '</div>';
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
    porTipo[tv].quantidade += (todos[j].quantidade || 0);
  }
  html += '<div class="card"><div class="card-title">Por tipo de bebida</div><table class="tbl"><tr><th>Bebida</th><th>Registros</th><th>Quantidade total</th></tr>';
  for (var k = 0; k < TIPOS_BEBIDA.length; k++) {
    var tv2 = TIPOS_BEBIDA[k].v;
    var c = porTipo[tv2];
    if (c.contagem === 0) continue;
    html += '<tr><td>' + tipoBebidaLabel(tv2) + '</td><td>' + c.contagem + '</td><td>' + c.quantidade + '</td></tr>';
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
    html += '<div class="li-sub">' + fmtDate(reg.data) + ' · ' + (reg.quantidade || '') + ' ' + (reg.unidade || '') + '</div>';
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
  window._sel.alcoolUnidade = reg.unidade;
  window._sel.alcoolAcomp = (reg.acompanhamento || []).slice();
  window._editId.alcool = { quem: quemArmazenado, id: id };
  window._editBuffer.alcool = { data: reg.data, hora: reg.hora, quantidade: reg.quantidade, contexto: reg.contexto };
  limparValoresPendentes(['alcoolDataHora']);
  renderAlcool();
}
window.editarAlcool = editarAlcool;

function salvarAlcool() {
  var quem = window._sel.alcoolQuem;
  var bebida = window._sel.alcoolBebida;
  if (!quem || !bebida) { alert('Selecione quem e a bebida'); return; }
  var editando = window._editId.alcool;
  var dataHoraVal = valorPendente('alcoolDataHora', eb('alcool', 'data', hojeISO()) + 'T' + eb('alcool', 'hora', agoraHora())) || (hojeISO() + 'T' + agoraHora());
  var partesDH = dataHoraVal.split('T');
  var reg = {
    id: editando ? editando.id : uid(), data: partesDH[0] || hojeISO(),
    hora: partesDH[1] ? partesDH[1].substring(0, 5) : agoraHora(),
    bebida: bebida, quantidade: Number(document.getElementById('alcoolQtd').value) || 0,
    unidade: window._sel.alcoolUnidade || 'doses', acompanhamento: window._sel.alcoolAcomp || [],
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
  limparValoresPendentes(['alcoolDataHora']);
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

  var sonoT = filtrar(window.ST.tarcisio.sono, 'data');
  var sonoA = filtrar(window.ST.aline.sono, 'data');
  var treinoT = filtrar(window.ST.tarcisio.treinos, 'data');
  var treinoA = filtrar(window.ST.aline.treinos, 'data');
  var saudeT = filtrar(window.ST.tarcisio.doencas, 'inicio');
  var saudeA = filtrar(window.ST.aline.doencas, 'inicio');
  var alcoolT = filtrar(window.ST.tarcisio.alcool, 'data');
  var alcoolA = filtrar(window.ST.aline.alcool, 'data');

  var durT = [], durA = [];
  for (var i = 0; i < sonoT.length; i++) { var d = calcSonoReal(sonoT[i].dormir, sonoT[i].acordar, sonoT[i].intervalo); if (d) durT.push(d); }
  for (var j = 0; j < sonoA.length; j++) { var d2 = calcSonoReal(sonoA[j].dormir, sonoA[j].acordar, sonoA[j].intervalo); if (d2) durA.push(d2); }

  html += '<div class="card"><div class="card-title">😴 Sono</div><div class="stat-grid">';
  html += '<div class="stat-box"><div class="num">' + minParaHoras(media(durT)) + '</div><div class="lbl">Tarcísio</div></div>';
  html += '<div class="stat-box"><div class="num">' + minParaHoras(media(durA)) + '</div><div class="lbl">Aline</div></div>';
  html += '</div></div>';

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
  for (var i = 0; i < window.ST.tarcisio.sono.length; i++) { var r = window.ST.tarcisio.sono[i]; var d = calcSonoReal(r.dormir, r.acordar, r.intervalo); if (d) reg(r.data, 'sono', 'tarcisio', d); }
  for (var j = 0; j < window.ST.aline.sono.length; j++) { var r2 = window.ST.aline.sono[j]; var d2 = calcSonoReal(r2.dormir, r2.acordar, r2.intervalo); if (d2) reg(r2.data, 'sono', 'aline', d2); }
  for (var k = 0; k < window.ST.tarcisio.treinos.length; k++) reg(window.ST.tarcisio.treinos[k].data, 'treino', 'tarcisio', 1);
  for (var l = 0; l < window.ST.aline.treinos.length; l++) reg(window.ST.aline.treinos[l].data, 'treino', 'aline', 1);
  for (var m = 0; m < window.ST.tarcisio.doencas.length; m++) reg(window.ST.tarcisio.doencas[m].inicio, 'saude', 'tarcisio', 1);
  for (var n = 0; n < window.ST.aline.doencas.length; n++) reg(window.ST.aline.doencas[n].inicio, 'saude', 'aline', 1);

  var chaves = Object.keys(meses).sort();
  var html = '<div class="card"><div class="card-title">Evolução mês a mês</div>';
  html += '<table class="tbl"><tr><th>Mês</th><th>Sono T</th><th>Sono A</th><th>Treinos T</th><th>Treinos A</th><th>Saúde T</th><th>Saúde A</th></tr>';
  for (var o = 0; o < chaves.length; o++) {
    var ch = chaves[o];
    var mm = meses[ch];
    var sT = mm.tarcisio.sono ? minParaHoras(media(mm.tarcisio.sono)) : '—';
    var sA = mm.aline.sono ? minParaHoras(media(mm.aline.sono)) : '—';
    var tT = mm.tarcisio.treino ? mm.tarcisio.treino.length : 0;
    var tA = mm.aline.treino ? mm.aline.treino.length : 0;
    var hT = mm.tarcisio.saude ? mm.tarcisio.saude.length : 0;
    var hA = mm.aline.saude ? mm.aline.saude.length : 0;
    html += '<tr><td>' + ch + '</td><td>' + sT + '</td><td>' + sA + '</td><td>' + tT + '</td><td>' + tA + '</td><td>' + hT + '</td><td>' + hA + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

// ===================== INSIGHTS (correlações fixas) =====================
function sonoUnificado() {
  var out = [];
  for (var i = 0; i < window.ST.tarcisio.sono.length; i++) {
    var r = window.ST.tarcisio.sono[i];
    out.push({ quem: 'tarcisio', data: r.data, dormir: r.dormir, min: calcSonoReal(r.dormir, r.acordar, r.intervalo), desp: r.despertares || 0 });
  }
  for (var j = 0; j < window.ST.aline.sono.length; j++) {
    var r2 = window.ST.aline.sono[j];
    out.push({ quem: 'aline', data: r2.data, dormir: r2.dormir, min: calcSonoReal(r2.dormir, r2.acordar, r2.intervalo), desp: r2.despertares || 0 });
  }
  return out;
}

function bucketFaixaHorario(hhmm) {
  var m = horaParaMin(hhmm);
  if (m === null) return null;
  if (m < 22 * 60 && m >= 12 * 60) return 'Antes das 22h';
  if (m >= 22 * 60 && m < 23 * 60) return '22h–23h';
  if (m >= 23 * 60 && m < 24 * 60) return '23h–00h';
  return 'Depois da meia-noite';
}

function treinoNoDia(quem, data) {
  var arr = window.ST[quem].treinos.concat(window.ST.tarcisio.treinos.filter === undefined ? [] : []);
  var lista = window.ST[quem].treinos;
  var achou = null;
  for (var i = 0; i < lista.length; i++) if (lista[i].data === data) achou = lista[i];
  if (!achou) return 'Sem treino';
  if (achou.intensidade === 'leve') return 'Treino leve';
  if (achou.intensidade === 'intensa') return 'Treino intenso';
  return 'Treino moderado';
}

function alcoolDiaAnterior(quem, data) {
  var alvo = quem === 'juntos' ? 'tarcisio' : quem;
  var lista = window.ST[alvo].alcool;
  var d = new Date(data + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  var iso = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  var total = 0;
  for (var i = 0; i < lista.length; i++) if (lista[i].data === iso) total += (lista[i].quantidade || 0);
  if (total === 0) return 'Sem álcool';
  if (total <= 2) return 'Pouco (1–2)';
  if (total <= 4) return 'Moderado (3–4)';
  return 'Muito (5+)';
}

function saudeNoDia(quem, data) {
  var lista = window.ST[quem].doencas;
  for (var i = 0; i < lista.length; i++) {
    var r = lista[i];
    var fimOk = r.fim ? data <= r.fim : true;
    if (data >= r.inicio && fimOk) return 'Doente';
  }
  return 'Saudável';
}

function tabelaFaixas(titulo, ordem, mapaFaixa) {
  var html = '<div class="card"><div class="card-title">' + titulo + '</div>';
  html += '<table class="tbl"><tr><th>Faixa</th><th>Sono médio</th><th>Despertares</th><th>n</th></tr>';
  var medias = [];
  for (var i = 0; i < ordem.length; i++) {
    var f = ordem[i];
    var dados = mapaFaixa[f] || [];
    var mins = [], desps = [];
    for (var j = 0; j < dados.length; j++) { if (dados[j].min) mins.push(dados[j].min); desps.push(dados[j].desp); }
    medias.push({ faixa: f, sono: media(mins), n: dados.length });
  }
  var melhor = null, pior = null;
  for (var k = 0; k < medias.length; k++) {
    if (medias[k].sono === null) continue;
    if (melhor === null || medias[k].sono > medias[melhor].sono) melhor = k;
    if (pior === null || medias[k].sono < medias[pior].sono) pior = k;
  }
  for (var m = 0; m < ordem.length; m++) {
    var f2 = ordem[m];
    var dados2 = mapaFaixa[f2] || [];
    var mins2 = [], desps2 = [];
    for (var n = 0; n < dados2.length; n++) { if (dados2[n].min) mins2.push(dados2[n].min); desps2.push(dados2[n].desp); }
    var classe = m === melhor ? 'best' : (m === pior ? 'worst' : '');
    html += '<tr><td>' + f2 + '</td><td class="' + classe + '">' + minParaHoras(media(mins2)) + '</td><td>' + fmt1(media(desps2)) + '</td><td>' + dados2.length + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

window._insightsPessoa = window._insightsPessoa || 'ambos';
function setInsightsPessoa(v) {
  window._insightsPessoa = v;
  renderInsights();
}
window.setInsightsPessoa = setInsightsPessoa;

function renderInsights() {
  var el = document.getElementById('sec-insights');
  var pessoaFiltro = window._insightsPessoa || 'ambos';
  var sonos = sonoUnificado();
  if (pessoaFiltro !== 'ambos') sonos = sonos.filter(function (s) { return s.quem === pessoaFiltro; });
  var html = '';

  html += '<div class="card"><div class="card-title">Filtrar por pessoa</div>';
  html += '<div class="period-pick">';
  html += '<button type="button" class="' + (pessoaFiltro === 'tarcisio' ? 'on' : '') + '" onclick="setInsightsPessoa(\'tarcisio\')">👨 Tarcísio</button>';
  html += '<button type="button" class="' + (pessoaFiltro === 'aline' ? 'on' : '') + '" onclick="setInsightsPessoa(\'aline\')">👩 Aline</button>';
  html += '<button type="button" class="' + (pessoaFiltro === 'ambos' ? 'on' : '') + '" onclick="setInsightsPessoa(\'ambos\')">👫 Ambos</button>';
  html += '</div>';
  if (pessoaFiltro === 'tarcisio') html += '<div class="card-sub">Blocos de ciclo menstrual ficam ocultos, já que são exclusivos da Aline.</div>';
  html += '</div>';

  // Bloco 1: horário de dormir
  var b1 = {}; var ordem1 = ['Antes das 22h', '22h–23h', '23h–00h', 'Depois da meia-noite'];
  for (var i = 0; i < ordem1.length; i++) b1[ordem1[i]] = [];
  for (var s = 0; s < sonos.length; s++) { var f = bucketFaixaHorario(sonos[s].dormir); if (f) b1[f].push(sonos[s]); }
  html += tabelaFaixas('Bloco 1 — Horário de dormir vs sono', ordem1, b1);

  // Bloco 2: treino no dia
  var b2 = {}; var ordem2 = ['Sem treino', 'Treino leve', 'Treino moderado', 'Treino intenso'];
  for (var j = 0; j < ordem2.length; j++) b2[ordem2[j]] = [];
  for (var s2 = 0; s2 < sonos.length; s2++) { var f2 = treinoNoDia(sonos[s2].quem, sonos[s2].data); b2[f2].push(sonos[s2]); }
  html += tabelaFaixas('Bloco 2 — Treino no dia vs sono', ordem2, b2);

  // Bloco 3: álcool dia anterior
  var b3 = {}; var ordem3 = ['Sem álcool', 'Pouco (1–2)', 'Moderado (3–4)', 'Muito (5+)'];
  for (var k = 0; k < ordem3.length; k++) b3[ordem3[k]] = [];
  for (var s3 = 0; s3 < sonos.length; s3++) { var f3 = alcoolDiaAnterior(sonos[s3].quem, sonos[s3].data); b3[f3].push(sonos[s3]); }
  html += tabelaFaixas('Bloco 3 — Álcool no dia anterior vs sono', ordem3, b3);

  // Bloco 4: saúde
  var b4 = {}; var ordem4 = ['Saudável', 'Doente'];
  for (var l = 0; l < ordem4.length; l++) b4[ordem4[l]] = [];
  for (var s4 = 0; s4 < sonos.length; s4++) { var f4 = saudeNoDia(sonos[s4].quem, sonos[s4].data); b4[f4].push(sonos[s4]); }
  html += tabelaFaixas('Bloco 4 — Saúde vs sono', ordem4, b4);

  var ordem5 = ['Menstruação', 'Folicular', 'Fértil', 'Lútea', 'TPM'];
  var encontros = window.ST.intimidade.encontros;

  if (pessoaFiltro !== 'tarcisio') {
    // Bloco 5: fase do ciclo vs sono da Aline
    var sonosAline = sonoUnificado().filter(function (s) { return s.quem === 'aline'; });
    var b5 = {};
    for (var m2 = 0; m2 < ordem5.length; m2++) b5[ordem5[m2]] = [];
    for (var s5 = 0; s5 < sonosAline.length; s5++) {
      var fase5 = calcFaseCiclo(sonosAline[s5].data, window.ST.aline.ciclos);
      if (fase5) b5[fase5.fase].push(sonosAline[s5]);
    }
    html += tabelaFaixas('Bloco 5 — Fase do ciclo vs sono da Aline', ordem5, b5);

    // Bloco 6: fase do ciclo vs intimidade
    var contFase = {}; for (var m3 = 0; m3 < ordem5.length; m3++) contFase[ordem5[m3]] = { consumado: 0, naoConsumado: 0 };
    for (var e = 0; e < encontros.length; e++) {
      var fe = calcFaseCiclo(encontros[e].data, window.ST.aline.ciclos);
      if (!fe) continue;
      if (encontros[e].consumado === 'sim') contFase[fe.fase].consumado++; else contFase[fe.fase].naoConsumado++;
    }
    var html6 = '<div class="card"><div class="card-title">Bloco 6 — Fase do ciclo vs intimidade</div><table class="tbl"><tr><th>Fase</th><th>Consumados</th><th>Não consumados</th></tr>';
    for (var m4 = 0; m4 < ordem5.length; m4++) { var cf = contFase[ordem5[m4]]; html6 += '<tr><td>' + ordem5[m4] + '</td><td>' + cf.consumado + '</td><td>' + cf.naoConsumado + '</td></tr>'; }
    html6 += '</table></div>';
    html += html6;
  }

  // Bloco 7: intimidade vs sono da noite seguinte (usa o filtro de pessoa selecionado)
  var comEncontro = [], semEncontro = [];
  var datasEncontro = {};
  for (var e2 = 0; e2 < encontros.length; e2++) datasEncontro[encontros[e2].data] = true;
  for (var s7 = 0; s7 < sonos.length; s7++) {
    if (datasEncontro[sonos[s7].data]) comEncontro.push(sonos[s7]); else semEncontro.push(sonos[s7]);
  }
  var minsCom = [], minsSem = [];
  for (var x = 0; x < comEncontro.length; x++) if (comEncontro[x].min) minsCom.push(comEncontro[x].min);
  for (var y = 0; y < semEncontro.length; y++) if (semEncontro[y].min) minsSem.push(semEncontro[y].min);
  var html7 = '<div class="card"><div class="card-title">Bloco 7 — Intimidade vs sono</div><table class="tbl"><tr><th>Noite</th><th>Sono médio</th><th>n</th></tr>';
  html7 += '<tr><td>Após encontro íntimo</td><td>' + minParaHoras(media(minsCom)) + '</td><td>' + minsCom.length + '</td></tr>';
  html7 += '<tr><td>Sem encontro</td><td>' + minParaHoras(media(minsSem)) + '</td><td>' + minsSem.length + '</td></tr>';
  html7 += '</table></div>';
  html += html7;

  if (pessoaFiltro !== 'tarcisio') {
    // Bloco 8: iniciativa por fase
    var inicPorFase = {}; for (var m5 = 0; m5 < ordem5.length; m5++) inicPorFase[ordem5[m5]] = { tarcisio: 0, aline: 0, mutuo: 0 };
    for (var e3 = 0; e3 < encontros.length; e3++) {
      var fe2 = calcFaseCiclo(encontros[e3].data, window.ST.aline.ciclos);
      if (!fe2) continue;
      inicPorFase[fe2.fase][encontros[e3].iniciativa] = (inicPorFase[fe2.fase][encontros[e3].iniciativa] || 0) + 1;
    }
    var html8 = '<div class="card"><div class="card-title">Bloco 8 — Iniciativa por fase do ciclo</div><table class="tbl"><tr><th>Fase</th><th>Tarcísio</th><th>Aline</th><th>Mútuo</th></tr>';
    for (var m6 = 0; m6 < ordem5.length; m6++) { var ip = inicPorFase[ordem5[m6]]; html8 += '<tr><td>' + ordem5[m6] + '</td><td>' + (ip.tarcisio || 0) + '</td><td>' + (ip.aline || 0) + '</td><td>' + (ip.mutuo || 0) + '</td></tr>'; }
    html8 += '</table></div>';
    html += html8;
  }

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
  html += '<div class="field"><label>Versículo(s) (opcional)</label><input class="input" id="bibliaVersiculo" placeholder="Ex: 1-6" value="' + valorCampo('bibliaVersiculo', eb('biblia', 'versiculo')) + '"></div>';
  html += '<div class="field"><label>Data</label>' + campoModalHtml('bibliaData', 'date', valorPendente('bibliaData', eb('biblia', 'data', hojeISO())), 'Data da leitura', 'renderBiblia') + '</div>';
  html += '<div class="field"><label>Reflexão / observação (opcional)</label><textarea class="input" id="bibliaObs">' + valorCampo('bibliaObs', eb('biblia', 'obs')) + '</textarea></div>';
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
registrarRerender('sono', renderSono);
registrarRerender('treino', renderTreino);
registrarRerender('juntos', renderJuntos);
registrarRerender('intimidade', renderIntimidade);
registrarRerender('saude', renderSaude);
registrarRerender('alcool', renderAlcool);

// ===================== REGISTRO DE RERENDER PARA CANCELAR EDIÇÃO =====================
MAPA_RERENDER_MODULO.sono = renderSono;
MAPA_RERENDER_MODULO.treino = renderTreino;
MAPA_RERENDER_MODULO.juntos = renderJuntos;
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
  html += '<div class="field"><label>Altura (cm) — informe uma vez, será lembrada</label><input class="input" type="number" id="corpoAltura" value="' + valorCampoCorpo('corpoAltura', eb('corpo', 'altura', ultimaAlturaCorpo(window._sel.corpoQuem))) + '"></div>';
  html += '<div class="field"><label>Cintura (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoCintura" value="' + valorCampoCorpo('corpoCintura', eb('corpo', 'cintura')) + '"></div>';
  html += '<div class="field"><label>Quadril (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoQuadril" value="' + valorCampoCorpo('corpoQuadril', eb('corpo', 'quadril')) + '"></div>';
  html += '<div class="field"><label>Coxa (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoCoxa" value="' + valorCampoCorpo('corpoCoxa', eb('corpo', 'coxa')) + '"></div>';
  html += '<div class="field"><label>Braço (cm, opcional)</label><input class="input" type="number" step="0.1" id="corpoBraco" value="' + valorCampoCorpo('corpoBraco', eb('corpo', 'braco')) + '"></div>';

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
    html += '<div class="field"><label>Comuns (toque para preencher)</label><div class="pill-row">';
    for (var i = 0; i < TIPOS_REMEDIO_CONTINUO.length; i++) html += '<button type="button" class="tipo-pill" onclick="preencherPeriodoNome(\'' + TIPOS_REMEDIO_CONTINUO[i] + '\')">' + TIPOS_REMEDIO_CONTINUO[i] + '</button>';
    html += '</div></div>';
  } else if (tipoAtual === 'suplemento') {
    html += '<div class="field"><label>Comuns (toque para preencher)</label><div class="pill-row">';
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
    if (d >= 0 && d <= 6 && (arr[i].quantidade || 0) >= limiteBinge) return true;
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
      if (d >= 0 && d <= 6) doses7 += (arr[i].quantidade || 0);
      else if (d >= 7 && d <= 34) {
        var semanaIdx = Math.floor((d - 7) / 7);
        if (semanaIdx >= 0 && semanaIdx < 4) semanasAnteriores[semanaIdx] += (arr[i].quantidade || 0);
      }
    }
    var mediaAnterior = media(semanasAnteriores);
    var classificacao = classificarAlcoolSemana(doses7, quem);
    var frase = nomeLabel + ': ' + doses7 + ' dose(s) nos últimos 7 dias — ' + classificacao + '.';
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
  html += '<div class="li-sub" style="margin-top:12px;">Referência: NIAAA/CDC. A OMS considera que nenhuma quantidade de álcool é totalmente livre de risco — essas faixas indicam nível de risco relativo, não um "seguro".</div>';
  document.getElementById('modalReferenciaConteudo').innerHTML = html;
  abrirModal('modal-referencia');
}
window.abrirModalReferenciaAlcool = abrirModalReferenciaAlcool;

// ===================== INSIGHT: LAZER =====================
function renderInsightLazerCard() {
  var arr = window.ST.juntos.momentos.filter(function (m) { return m.quem === 'casal'; }).slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var frase;
  if (arr.length === 0) {
    frase = 'Nenhum programa a dois (Casal) registrado ainda.';
  } else {
    var ultimo = arr[0];
    var dias = diffDias(ultimo.data, hojeISO());
    frase = dias === 0 ? 'Programa a dois hoje mesmo (' + tipoJuntosLabel(ultimo.tipo) + ')! 🎉' : 'Já se passaram ' + dias + ' dia(s) desde o último programa a dois (' + tipoJuntosLabel(ultimo.tipo) + ', ' + fmtDate(ultimo.data) + ').';
  }
  return '<div class="card ai-box"><div class="card-title">💡 Insight</div>' + frase + '</div>';
}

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

function renderCruzamentoLazerIntimidadeCard() {
  var html = '<div class="card"><div class="card-title">🔗 Lazer (casal) × Intimidade</div>';
  html += '<div class="card-sub">Frequência dos programas a dois e da intimidade, semana a semana, para ver se uma acompanha a outra.</div>';
  html += '<table class="tbl"><tr><th>Semana</th><th>Lazer a dois</th><th>Tentativas</th><th>Consumados</th></tr>';
  for (var s = 7; s >= 0; s--) {
    var inicioJanela = s * 7, fimJanela = s * 7 + 6;
    var lazerCount = 0, tentativas = 0, consumados = 0;
    for (var i = 0; i < window.ST.juntos.momentos.length; i++) {
      if (window.ST.juntos.momentos[i].quem !== 'casal') continue;
      var d1 = diffDias(window.ST.juntos.momentos[i].data, hojeISO());
      if (d1 >= inicioJanela && d1 <= fimJanela) lazerCount++;
    }
    for (var j = 0; j < window.ST.intimidade.encontros.length; j++) {
      var d2 = diffDias(window.ST.intimidade.encontros[j].data, hojeISO());
      if (d2 >= inicioJanela && d2 <= fimJanela) {
        tentativas++;
        if (window.ST.intimidade.encontros[j].consumado === 'sim') consumados++;
      }
    }
    var rotulo = s === 0 ? 'Esta semana' : 'Há ' + s + ' semana(s)';
    html += '<tr><td>' + rotulo + '</td><td>' + lazerCount + '</td><td>' + tentativas + '</td><td>' + consumados + '</td></tr>';
  }
  html += '</table></div>';
  return html;
}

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

function renderGraficoBarrasSono() {
  var periodo = getGraficoPeriodo('sono');
  var buckets = gerarBucketsGrafico(periodo);

  var valores = buckets.map(function (b) {
    var minsT = [], minsA = [];
    for (var j = 0; j < window.ST.tarcisio.sono.length; j++) {
      var r = window.ST.tarcisio.sono[j];
      if (r.data >= b.inicio && r.data <= b.fim) { var v = calcSonoReal(r.dormir, r.acordar, r.intervalo); if (v !== null) minsT.push(v / 60); }
    }
    for (var k = 0; k < window.ST.aline.sono.length; k++) {
      var r2 = window.ST.aline.sono[k];
      if (r2.data >= b.inicio && r2.data <= b.fim) { var v2 = calcSonoReal(r2.dormir, r2.acordar, r2.intervalo); if (v2 !== null) minsA.push(v2 / 60); }
    }
    return { rotulo: b.rotulo, t: minsT.length ? media(minsT) : null, a: minsA.length ? media(minsA) : null };
  });

  var html = renderFiltroPeriodoGrafico('sono', 'renderSono');
  html += renderBarrasDuasSeries(valores, '📊 Sono comparativo (média de horas)');
  return html;
}

// ===================== GRÁFICO DE BARRAS: TREINO (minutos, com filtro de período) =====================
function renderGraficoBarrasTreino() {
  var periodo = getGraficoPeriodo('treinoComp');
  var buckets = gerarBucketsGrafico(periodo);

  var valores = buckets.map(function (b) {
    var minT = 0, minA = 0;
    for (var j = 0; j < window.ST.tarcisio.treinos.length; j++) {
      var rt = window.ST.tarcisio.treinos[j];
      if (rt.data >= b.inicio && rt.data <= b.fim) { var dt = calcDuracaoAtividade(rt.inicio, rt.fim); if (dt) minT += dt; }
    }
    for (var k = 0; k < window.ST.aline.treinos.length; k++) {
      var ra = window.ST.aline.treinos[k];
      if (ra.data >= b.inicio && ra.data <= b.fim) { var da = calcDuracaoAtividade(ra.inicio, ra.fim); if (da) minA += da; }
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
    for (var j = 0; j < window.ST.tarcisio.alcool.length; j++) { var rt = window.ST.tarcisio.alcool[j]; if (rt.data >= b.inicio && rt.data <= b.fim) doseT += (rt.quantidade || 0); }
    for (var k = 0; k < window.ST.aline.alcool.length; k++) { var ra = window.ST.aline.alcool[k]; if (ra.data >= b.inicio && ra.data <= b.fim) doseA += (ra.quantidade || 0); }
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

// ===================== GRÁFICO DE BARRAS: LAZER (eventos, com filtro de período) =====================
function renderGraficoBarrasLazer() {
  var periodo = getGraficoPeriodo('lazer');
  var buckets = gerarBucketsGrafico(periodo);

  var contagens = buckets.map(function (b) {
    var total = 0;
    for (var i = 0; i < window.ST.juntos.momentos.length; i++) {
      var d = window.ST.juntos.momentos[i].data;
      if (d >= b.inicio && d <= b.fim) total++;
    }
    return { rotulo: b.rotulo, valor: total };
  });
  var max = 1;
  for (var m = 0; m < contagens.length; m++) if (contagens[m].valor > max) max = contagens[m].valor;

  var W = 340, H = 160, PAD_BOTTOM = 22, PAD_TOP = 10;
  var slotW = (W - 20) / contagens.length;
  var barW = slotW * 0.55;
  var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;">';
  for (var n = 0; n < contagens.length; n++) {
    var v = contagens[n];
    var slotX = 10 + n * slotW + (slotW - barW) / 2;
    var hBar = (v.valor / max) * (H - PAD_BOTTOM - PAD_TOP);
    svg += '<rect x="' + slotX + '" y="' + (H - PAD_BOTTOM - hBar) + '" width="' + barW + '" height="' + hBar + '" fill="var(--primary)" rx="3"/>';
    if (v.valor > 0) svg += '<text x="' + (slotX + barW / 2) + '" y="' + (H - PAD_BOTTOM - hBar - 4) + '" font-size="10" fill="var(--txt)" text-anchor="middle">' + v.valor + '</text>';
    svg += '<text x="' + (slotX + barW / 2) + '" y="' + (H - 6) + '" font-size="9" fill="var(--muted)" text-anchor="middle">' + v.rotulo + '</text>';
  }
  svg += '</svg>';
  var html = renderFiltroPeriodoGrafico('lazer', 'renderJuntos');
  html += '<div class="card"><div class="card-title">📊 Eventos de lazer</div>' + svg + '</div>';
  return html;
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
var CAMPOS_TREINO_TEXTO = ['treinoDistancia', 'treinoFcMedia', 'treinoCalorias'];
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
    var duracaoR = calcDuracaoAtividade(corridas[i].inicio, corridas[i].fim);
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
    if (metrica === 'ritmo') { var dur = calcDuracaoAtividade(c.inicio, c.fim); v = calcRitmo(c.distancia, dur); }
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

// ===================== PROMPT INTELIGENTE DE SONO (ao abrir o app após 04:30) =====================
window._promptSonoVerificadoNestaSessao = false;

function verificarPromptSono() {
  if (window._promptSonoVerificadoNestaSessao) return;
  window._promptSonoVerificadoNestaSessao = true;
  var quem = window._userQuem;
  if (!quem || !window.ST || !window.ST[quem]) return;
  var agora = new Date();
  var minutosAgora = agora.getHours() * 60 + agora.getMinutes();
  if (minutosAgora < 4 * 60 + 30) return;
  var ontem = addDias(hojeISO(), -1);
  var arr = window.ST[quem].sono;
  var regOntem = null;
  for (var i = 0; i < arr.length; i++) if (arr[i].data === ontem) { regOntem = arr[i]; break; }
  if (regOntem && regOntem.acordar) return;
  mostrarPromptSono(quem, regOntem ? regOntem.id : null);
}
window.verificarPromptSono = verificarPromptSono;

function mostrarPromptSono(quem, regId) {
  window._promptSonoQuem = quem;
  window._promptSonoRegId = regId;
  var arr = window.ST[quem].sono;
  var reg = null;
  if (regId) for (var i = 0; i < arr.length; i++) if (arr[i].id === regId) { reg = arr[i]; break; }
  var html = '';
  html += '<div class="field" style="text-align:left;"><label>Horário que foi dormir (ontem)</label>' + campoModalHtml('promptSonoDormir', 'time', valorPendente('promptSonoDormir', reg ? reg.dormir : ''), 'Horário de dormir', 'atualizarPromptSono') + '</div>';
  html += '<button class="btn btn-primary" style="margin-top:10px;width:100%;" onclick="confirmarPromptSono()">✅ Acordei agora</button>';
  html += '<button class="btn btn-ghost" style="margin-top:8px;width:100%;" onclick="fecharModal(\'modal-prompt-sono\')">Agora não</button>';
  document.getElementById('promptSonoConteudo').innerHTML = html;
  abrirModal('modal-prompt-sono');
}
function atualizarPromptSono() {
  mostrarPromptSono(window._promptSonoQuem, window._promptSonoRegId);
}
window.atualizarPromptSono = atualizarPromptSono;

function confirmarPromptSono() {
  var quem = window._promptSonoQuem;
  var dormir = valorPendente('promptSonoDormir', '');
  var agora = agoraHora();
  var ontem = addDias(hojeISO(), -1);
  var arr = window.ST[quem].sono;
  var reg = null;
  if (window._promptSonoRegId) { for (var i = 0; i < arr.length; i++) if (arr[i].id === window._promptSonoRegId) { reg = arr[i]; break; } }
  if (!reg) { reg = { id: uid(), data: ontem, despertares: 0, intervalo: 0, obs: '', registradoPor: window._userName || null }; arr.push(reg); }
  if (dormir) reg.dormir = dormir;
  reg.acordar = agora;
  window.saveState();
  limparValoresPendentes(['promptSonoDormir']);
  fecharModal('modal-prompt-sono');
  mostrarToast('Bom dia! Sono registrado ☀️');
  renderAll();
}
window.confirmarPromptSono = confirmarPromptSono;
