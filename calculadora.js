// Calculadora de preços. Mesmas regras de src/lib/assinatura.ts (função orcamento):
// cada item é calculado no período com o desconto e arredondado em centavos;
// a IA não tem desconto; cada SSG paga a faixa da posição dele na rede.
(function () {
  var PRECO = { premium: 50, master: 75 };
  var PACOTE = 15, IA = 25, INCLUIDOS = 5, POR_PACOTE = 5;
  var PERIODOS = {
    mensal: { nome: 'mensal', meses: 1, desconto: 0, rotulo: 'Total por mês' },
    trimestral: { nome: 'trimestral', meses: 3, desconto: 0.1, rotulo: 'Total por trimestre' },
    anual: { nome: 'anual', meses: 12, desconto: 0.15, rotulo: 'Total por ano' }
  };
  var FAIXAS = [
    { de: 2, ate: 5, mensal: 15 },
    { de: 6, ate: 10, mensal: 12 },
    { de: 11, ate: Infinity, mensal: 11 }
  ];

  var reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function brl(v) { return reais.format(v); }
  function centavos(v) { return Math.round(v * 100) / 100; }
  function noPeriodo(mensal, p) { return centavos(mensal * p.meses * (1 - p.desconto)); }

  var form = document.getElementById('calc');
  var condos = document.getElementById('condos');
  var ssgs = document.getElementById('ssgs');
  var ia = document.getElementById('ia');
  var campoSsgs = document.getElementById('campo-ssgs');
  var linhas = document.getElementById('linhas');

  function inteiro(campo) {
    var min = Number(campo.min), max = Number(campo.max);
    var n = Math.round(Number(campo.value));
    if (!isFinite(n) || n < min) n = min;
    if (n > max) n = max;
    return n;
  }

  function linha(nome, valor) {
    var tr = document.createElement('tr');
    var a = document.createElement('td'); a.textContent = nome;
    var b = document.createElement('td'); b.className = 'valor'; b.textContent = brl(valor);
    tr.appendChild(a); tr.appendChild(b);
    return tr;
  }

  function calcular() {
    var conta = form.conta.value;
    var p = PERIODOS[form.periodo.value];
    var master = conta === 'master';
    campoSsgs.classList.toggle('escondido', !master);

    var nCondos = inteiro(condos);
    var nSsgs = inteiro(ssgs);
    var pacotes = Math.ceil(Math.max(0, nCondos - INCLUIDOS) / POR_PACOTE);
    var itens = [];

    itens.push([
      (master ? 'Master ' : 'Premium ') + p.nome + ' · até ' + INCLUIDOS + ' condomínios' + (master ? ' e 1 SSG' : ''),
      noPeriodo(PRECO[conta], p)
    ]);

    if (master) {
      FAIXAS.forEach(function (f) {
        if (nSsgs < f.de) return;
        var quantos = Math.min(nSsgs, f.ate) - f.de + 1;
        var unit = noPeriodo(f.mensal, p);
        var faixa = f.ate === Infinity ? f.de + 'º em diante' : f.de + 'º ao ' + f.ate + 'º';
        itens.push([quantos + (quantos === 1 ? ' SSG' : ' SSGs') + ' × ' + brl(unit) + ' (' + faixa + ')', centavos(quantos * unit)]);
      });
    }

    if (pacotes > 0) {
      itens.push([
        pacotes + (pacotes === 1 ? ' pacote' : ' pacotes') + ' · +' + pacotes * POR_PACOTE + ' condomínios',
        centavos(pacotes * noPeriodo(PACOTE, p))
      ]);
    }

    if (ia.checked) itens.push(['Extra de IA (sem desconto)', IA * p.meses]);

    linhas.textContent = '';
    var total = 0;
    itens.forEach(function (i) { linhas.appendChild(linha(i[0], i[1])); total += i[1]; });
    total = centavos(total);

    document.getElementById('total-rotulo').textContent = p.rotulo;
    document.getElementById('total').textContent = brl(total);
    document.getElementById('media').textContent =
      p.meses > 1 ? 'Dá ' + brl(centavos(total / p.meses)) + ' por mês.' : '';
    document.getElementById('obs-ssg').textContent = master
      ? 'Além disso, cada SSG paga o próprio Premium (' + brl(noPeriodo(PRECO.premium, p)) + ' no plano ' + p.nome + ').'
      : '';
  }

  document.querySelectorAll('[data-mais],[data-menos]').forEach(function (b) {
    b.addEventListener('click', function () {
      var campo = document.getElementById(b.getAttribute('data-mais') || b.getAttribute('data-menos'));
      campo.value = inteiro(campo) + (b.hasAttribute('data-mais') ? 1 : -1);
      campo.value = inteiro(campo);
      calcular();
    });
  });
  form.addEventListener('input', calcular);
  form.addEventListener('change', function () {
    condos.value = inteiro(condos);
    ssgs.value = inteiro(ssgs);
    calcular();
  });
  calcular();
})();
