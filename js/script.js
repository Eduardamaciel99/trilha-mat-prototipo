/* ==========================================================
   Trilha Mat · Protótipo navegável (Etapa 5)
   JavaScript puro, sem dependências. Tudo é simulação:
   dados fixos, sem servidor e sem login real.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Utilidades ---------- */
  var $ = function (seletor, raiz) { return (raiz || document).querySelector(seletor); };
  var $$ = function (seletor, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(seletor)); };

  var TELAS = ['login', 'diagnostico', 'inicio', 'questao', 'feedback', 'concluida', 'painel', 'atribuir', 'relatorio'];
  var TELA_PADRAO = 'login';
  var CHAVE_PREFERENCIAS = 'trilhamat-acessibilidade';

  /* Sem animações quando o sistema pede movimento reduzido ou o modo foco está ligado */
  function semAnimacao() {
    var reduzido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduzido || document.body.classList.contains('modo-foco');
  }

  /* ---------- Aviso flutuante (toast) ---------- */
  var temporizadorAviso = null;
  function mostrarAviso(texto, duracao) {
    var aviso = $('#aviso');
    aviso.textContent = texto;
    aviso.classList.add('visivel');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
      aviso.classList.remove('visivel');
      setTimeout(function () { aviso.textContent = ''; }, 300);
    }, duracao || 3200);
  }

  /* ==========================================================
     1. Navegação entre telas por hash (#login, #painel, ...)
     ========================================================== */
  var telaAtual = null;

  function telaDoHash() {
    var nome = (location.hash || '').replace('#', '');
    return TELAS.indexOf(nome) !== -1 ? nome : null;
  }

  function mostrarTela(nome, moverFoco) {
    var nova = document.getElementById('tela-' + nome);
    if (!nova || nome === telaAtual) { return; }

    $$('.tela').forEach(function (secao) {
      if (secao !== nova) { secao.hidden = true; secao.classList.remove('entrando'); }
    });
    nova.hidden = false;

    // Transição suave (fade), só quando há movimento permitido
    nova.classList.remove('entrando');
    if (!semAnimacao()) { void nova.offsetWidth; nova.classList.add('entrando'); }

    // Volta ao topo (página e "tela do celular")
    window.scrollTo(0, 0);
    $$('.aparelho-tela', nova).forEach(function (el) { el.scrollTop = 0; });

    telaAtual = nome;
    document.body.setAttribute('data-tela', nome);
    atualizarMenuTelas(nome);
    aoEntrarNaTela(nome);
    ajustarCelular();

    // Leva o foco ao título da nova tela (ajuda teclado e leitor de tela)
    if (moverFoco) {
      var titulo = $('h1[tabindex="-1"]', nova);
      if (titulo) { titulo.focus({ preventScroll: true }); }
    }
  }

  // "evento" só existe quando o hash muda depois da carga; na abertura não movemos o foco
  function aoMudarHash(evento) {
    var nome = telaDoHash();
    if (nome) { mostrarTela(nome, !!evento); }
    else if (!telaAtual) { mostrarTela(TELA_PADRAO, false); }
  }

  /* Ações executadas sempre que uma tela aparece */
  function aoEntrarNaTela(nome) {
    if (nome === 'questao') {
      // Questão começa sempre sem resposta marcada e com a dica fechada
      $$('#form-questao input[type="radio"]').forEach(function (opcao) { opcao.checked = false; });
      alternarDica(false);
    }
    if (nome === 'concluida') {
      animarDominio();
    }
    if (nome !== 'login') {
      fecharPainelAcessibilidade(false);
    }
  }

  /* Link "Pular para o conteúdo": não muda o hash, só move o foco */
  $('.pular-conteudo').addEventListener('click', function (evento) {
    evento.preventDefault();
    var secao = document.getElementById('tela-' + telaAtual);
    var titulo = secao && $('h1[tabindex="-1"]', secao);
    if (titulo) { titulo.focus(); }
  });

  /* ==========================================================
     2. Acessibilidade: fonte maior, alto contraste, modo foco
     ========================================================== */
  var CLASSES = { fonte: 'fonte-grande', contraste: 'alto-contraste', foco: 'modo-foco' };

  function lerPreferencias() {
    try {
      return JSON.parse(localStorage.getItem(CHAVE_PREFERENCIAS)) || {};
    } catch (erro) {
      return {};
    }
  }

  function salvarPreferencias(preferencias) {
    try {
      localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferencias));
    } catch (erro) {
      /* Sem localStorage (ex.: modo privado): segue funcionando sem salvar */
    }
  }

  function aplicarPreferencias(preferencias) {
    Object.keys(CLASSES).forEach(function (chave) {
      var ligado = !!preferencias[chave];
      document.body.classList.toggle(CLASSES[chave], ligado);
      var botao = $('.opcao-acessibilidade[data-preferencia="' + chave + '"]');
      if (botao) { botao.setAttribute('aria-pressed', ligado ? 'true' : 'false'); }
    });
  }

  var preferencias = lerPreferencias();
  aplicarPreferencias(preferencias);

  $$('.opcao-acessibilidade').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var chave = botao.getAttribute('data-preferencia');
      preferencias[chave] = !preferencias[chave];
      aplicarPreferencias(preferencias);
      salvarPreferencias(preferencias);
      ajustarCelular();
    });
  });

  var botaoAcess = $('#botao-acessibilidade');
  var painelAcess = $('#painel-acessibilidade');

  function abrirPainelAcessibilidade() {
    painelAcess.hidden = false;
    botaoAcess.setAttribute('aria-expanded', 'true');
    $('.opcao-acessibilidade', painelAcess).focus();
  }
  function fecharPainelAcessibilidade(devolverFoco) {
    if (painelAcess.hidden) { return; }
    painelAcess.hidden = true;
    botaoAcess.setAttribute('aria-expanded', 'false');
    if (devolverFoco) { botaoAcess.focus(); }
  }

  botaoAcess.addEventListener('click', function () {
    if (painelAcess.hidden) { abrirPainelAcessibilidade(); } else { fecharPainelAcessibilidade(true); }
  });
  $('#fechar-acessibilidade').addEventListener('click', function () { fecharPainelAcessibilidade(true); });

  /* ==========================================================
     3. Barras de fração em SVG (geradas a partir de data-*)
     ========================================================== */
  var NS = 'http://www.w3.org/2000/svg';
  $$('.barra-fracao').forEach(function (barra) {
    var partes = parseInt(barra.getAttribute('data-partes'), 10);
    var pintadas = parseInt(barra.getAttribute('data-pintadas'), 10);
    var largura = 320, altura = 56, margem = 2;
    var larguraParte = (largura - margem * 2) / partes;

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + largura + ' ' + altura);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    for (var i = 0; i < partes; i++) {
      var ret = document.createElementNS(NS, 'rect');
      ret.setAttribute('x', margem + i * larguraParte);
      ret.setAttribute('y', margem);
      ret.setAttribute('width', larguraParte);
      ret.setAttribute('height', altura - margem * 2);
      ret.setAttribute('rx', i === 0 || i === partes - 1 ? 6 : 0);
      ret.setAttribute('class', 'parte' + (i < pintadas ? ' parte-pintada' : ''));
      svg.appendChild(ret);
    }
    barra.appendChild(svg);
  });

  /* ==========================================================
     4. Fluxo do aluno
     ========================================================== */

  // T1 · Login: "Entrar" leva ao diagnóstico (sem validação real)
  $('#form-login').addEventListener('submit', function (evento) {
    evento.preventDefault();
    location.hash = '#diagnostico';
  });

  // T2 · Diagnóstico: "Próxima" leva ao início
  $('#form-diagnostico').addEventListener('submit', function (evento) {
    evento.preventDefault();
    location.hash = '#inicio';
  });

  // T3 · Simula o download das missões offline (1 segundo)
  var botaoBaixar = $('#botao-baixar');
  botaoBaixar.addEventListener('click', function () {
    if (botaoBaixar.classList.contains('baixado') || botaoBaixar.getAttribute('aria-busy') === 'true') { return; }
    var texto = $('.botao-baixar-texto', botaoBaixar);
    botaoBaixar.setAttribute('aria-busy', 'true');
    texto.textContent = 'Baixando…';
    setTimeout(function () {
      botaoBaixar.removeAttribute('aria-busy');
      botaoBaixar.classList.add('baixado');
      botaoBaixar.setAttribute('aria-disabled', 'true');
      $('use', botaoBaixar).setAttribute('href', '#i-check');
      texto.textContent = 'Baixado';
      mostrarAviso('3 missões baixadas. Você pode fazê-las sem internet.');
    }, 1000);
  });

  // T3 · Rola a tela até um elemento e leva o foco para ele
  function rolarAte(alvo, foco) {
    alvo.scrollIntoView({ behavior: semAnimacao() ? 'auto' : 'smooth', block: 'start' });
    (foco || alvo).focus({ preventScroll: true });
  }

  // T3 · "Sua trilha" (acesso rápido) e "Trilha" (menu inferior)
  $$('.ir-trilha').forEach(function (botao) {
    botao.addEventListener('click', function () { rolarAte($('#titulo-trilha')); });
  });

  // T3 · "Sem internet": mostra o cartão das missões offline
  $('#ir-offline').addEventListener('click', function () {
    rolarAte($('#cartao-offline'), botaoBaixar);
  });

  // T3 · Sino de lembretes (simulado)
  $('#botao-lembretes').addEventListener('click', function () {
    mostrarAviso('Lembrete do Prof. Ricardo: a missão Frações equivalentes vence na sexta-feira.', 4200);
  });

  // T4 · "Confirmar": certa vai para "Missão concluída", errada para o feedback
  $('#form-questao').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var marcada = $('input[name="questao"]:checked', this);
    if (!marcada) {
      mostrarAviso('Escolha uma alternativa antes de confirmar.');
      $('input[name="questao"]', this).focus();
      return;
    }
    location.hash = marcada.getAttribute('data-resposta') === 'certa' ? '#concluida' : '#feedback';
  });

  // T4 · Mostrar e esconder a dica
  var botaoDica = $('#botao-dica');
  var caixaDica = $('#caixa-dica');
  function alternarDica(abrir) {
    var mostrar = typeof abrir === 'boolean' ? abrir : caixaDica.hidden;
    caixaDica.hidden = !mostrar;
    botaoDica.setAttribute('aria-expanded', mostrar ? 'true' : 'false');
    $('.botao-dica-texto', botaoDica).textContent = mostrar ? 'Esconder a dica' : 'Pedir uma dica';
  }
  botaoDica.addEventListener('click', function () { alternarDica(); ajustarCelular(); });

  // T5 · Vídeo é apenas visual no protótipo
  $('#botao-video').addEventListener('click', function () {
    mostrarAviso('No protótipo, o vídeo com legenda é apenas ilustrativo.');
  });

  // T6 · Barra de domínio animada de 45% para 62%
  function animarDominio() {
    var barra = $('#barra-dominio');
    barra.style.transition = 'none';
    barra.style.width = '45%';
    void barra.offsetWidth;
    barra.style.transition = '';
    if (semAnimacao()) { barra.style.width = '62%'; return; }
    requestAnimationFrame(function () { barra.style.width = '62%'; });
  }

  /* ==========================================================
     5. Painel do professor
     ========================================================== */

  // Mapa de calor: cada célula recebe a classe da sua faixa
  $$('.mapa-calor td[data-valor]').forEach(function (celula) {
    var valor = parseInt(celula.getAttribute('data-valor'), 10);
    var faixa = valor < 60 ? 'nivel-baixo' : (valor < 75 ? 'nivel-medio' : 'nivel-alto');
    var descricao = valor < 60 ? 'abaixo de 60' : (valor < 75 ? '60 a 74' : '75 ou mais');
    celula.classList.add(faixa);
    celula.setAttribute('title', 'Domínio ' + valor + ' (' + descricao + ')');
  });

  // Erros de exemplo de cada aluno com alerta
  var ERROS = {
    ana: {
      nome: 'Ana Clara Lima', turma: '7º A · Frações · domínio 38',
      erros: [
        { pergunta: 'Qual fração é equivalente a 3/6?', resposta: '3/12', certa: '1/2' },
        { pergunta: 'Qual é maior: 2/5 ou 2/3?', resposta: '2/5', certa: '2/3' },
        { pergunta: 'Simplifique a fração 4/8.', resposta: '2/8', certa: '1/2' }
      ],
      padrao: 'Padrão observado: altera só o denominador ao buscar frações equivalentes.'
    },
    pedro: {
      nome: 'Pedro Henrique Reis', turma: '8º B · Porcentagem · domínio 41',
      erros: [
        { pergunta: 'Quanto é 25% de 80?', resposta: '25', certa: '20' },
        { pergunta: 'Uma camiseta de R$ 50,00 teve 10% de desconto. Qual é o novo preço?', resposta: 'R$ 40,00', certa: 'R$ 45,00' },
        { pergunta: 'Escreva 0,3 em porcentagem.', resposta: '3%', certa: '30%' }
      ],
      padrao: 'Padrão observado: confunde o valor da porcentagem com o resultado do cálculo.'
    },
    davi: {
      nome: 'Davi Souza', turma: '7º A · Frações · domínio 45',
      erros: [
        { pergunta: 'Qual fração é equivalente a 2/4?', resposta: '2/8', certa: '1/2' },
        { pergunta: 'Ordene do menor para o maior: 1/3, 1/2 e 1/4.', resposta: '1/2, 1/3, 1/4', certa: '1/4, 1/3, 1/2' }
      ],
      padrao: 'Padrão observado: acha que denominador maior significa fração maior.'
    },
    julia: {
      nome: 'Júlia Martins', turma: '8º A · Porcentagem · domínio 52',
      erros: [
        { pergunta: 'Quanto é 50% de 30?', resposta: '60', certa: '15' },
        { pergunta: 'Um produto subiu de R$ 20,00 para R$ 25,00. Qual foi o aumento percentual?', resposta: '5%', certa: '25%' }
      ],
      padrao: 'Padrão observado: usa a diferença em reais no lugar da variação percentual.'
    }
  };

  var modal = $('#modal-erros');
  var quemAbriuModal = null;

  function abrirModalErros(chave, botao) {
    var dados = ERROS[chave];
    if (!dados) { return; }
    quemAbriuModal = botao;
    $('#modal-titulo').textContent = 'Erros recentes de ' + dados.nome;
    $('#modal-subtitulo').textContent = dados.turma;
    $('#modal-padrao').textContent = dados.padrao;

    var lista = $('#modal-lista');
    lista.innerHTML = '';
    dados.erros.forEach(function (erro) {
      var item = document.createElement('li');
      item.className = 'erro-item';

      var pergunta = document.createElement('p');
      pergunta.className = 'erro-pergunta';
      pergunta.textContent = erro.pergunta;

      var respostas = document.createElement('p');
      respostas.className = 'erro-respostas';
      respostas.innerHTML = '<span>Respondeu: <strong></strong></span><span class="resposta-certa">Correta: <strong></strong></span>';
      var fortes = respostas.querySelectorAll('strong');
      fortes[0].textContent = erro.resposta;
      fortes[1].textContent = erro.certa;

      item.appendChild(pergunta);
      item.appendChild(respostas);
      lista.appendChild(item);
    });

    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
    $('#modal-fechar').focus();
  }

  function fecharModal() {
    if (typeof modal.close === 'function') { modal.close(); } else { modal.removeAttribute('open'); }
  }

  // Ao fechar (botões, Esc ou clique fora), o foco volta ao botão "Ver erros"
  modal.addEventListener('close', function () {
    if (quemAbriuModal) { quemAbriuModal.focus(); quemAbriuModal = null; }
  });
  $('#modal-fechar').addEventListener('click', fecharModal);
  $('#modal-fechar-x').addEventListener('click', fecharModal);
  modal.addEventListener('click', function (evento) {
    if (evento.target === modal) { fecharModal(); } // clique no fundo escurecido
  });

  $$('[data-aluno]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      abrirModalErros(botao.getAttribute('data-aluno'), botao);
    });
  });

  /* ==========================================================
     6. Atribuir trilha
     ========================================================== */
  $('#form-atribuir').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var turma = $('#atribuir-turma');
    var nomeTurma = turma.options[turma.selectedIndex].text.replace(/\s*\(.*\)$/, '');
    var marcadas = $$('input[name="habilidade"]:checked', this).length;
    if (marcadas === 0) {
      mostrarAviso('Marque pelo menos uma habilidade para atribuir a trilha.');
      return;
    }
    mostrarAviso('Trilha atribuída ao ' + nomeTurma + ' com sucesso!', 3500);
    setTimeout(function () { location.hash = '#painel'; }, 1300);
  });

  /* ==========================================================
     7. Relatório da coordenação
     ========================================================== */
  var tabelaRelatorio = $('#tabela-relatorio');

  // Filtro por série: mostra só a linha escolhida (o total some, pois deixa de valer)
  $('#filtro-serie').addEventListener('change', function () {
    var valor = this.value;
    $$('tbody tr', tabelaRelatorio).forEach(function (linha) {
      linha.hidden = valor !== 'todas' && linha.getAttribute('data-serie') !== valor;
    });
    $('tfoot', tabelaRelatorio).hidden = valor !== 'todas';
  });

  // Exportar planilha: gera um .csv no próprio navegador (separador ";" para o Excel em português)
  $('#exportar-planilha').addEventListener('click', function () {
    var linhas = $$('tr', tabelaRelatorio).filter(function (tr) {
      return !tr.hidden && !(tr.parentElement && tr.parentElement.hidden);
    }).map(function (tr) {
      return $$('th, td', tr).map(function (celula) {
        return '"' + celula.textContent.trim().replace(/"/g, '""') + '"';
      }).join(';');
    });
    var conteudo = '\uFEFF' + linhas.join('\r\n');
    var arquivo = new Blob([conteudo], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(arquivo);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'relatorio-coordenacao-trilha-mat.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    mostrarAviso('Planilha gerada: relatorio-coordenacao-trilha-mat.csv');
  });

  // Exportar PDF: usa a impressão do navegador (CSS de impressão próprio)
  $('#exportar-pdf').addEventListener('click', function () { window.print(); });

  /* ==========================================================
     8. Menu "Telas" (atalho T1 a T9)
     ========================================================== */
  var botaoTelas = $('#botao-telas');
  var menuTelas = $('#menu-telas');

  function abrirMenuTelas() {
    menuTelas.hidden = false;
    botaoTelas.setAttribute('aria-expanded', 'true');
    var atual = $('a[aria-current="true"]', menuTelas) || $('a', menuTelas);
    atual.focus();
  }
  function fecharMenuTelas(devolverFoco) {
    if (menuTelas.hidden) { return; }
    menuTelas.hidden = true;
    botaoTelas.setAttribute('aria-expanded', 'false');
    if (devolverFoco) { botaoTelas.focus(); }
  }
  function atualizarMenuTelas(nome) {
    $$('a', menuTelas).forEach(function (link) {
      if (link.getAttribute('href') === '#' + nome) { link.setAttribute('aria-current', 'true'); }
      else { link.removeAttribute('aria-current'); }
    });
  }

  botaoTelas.addEventListener('click', function () {
    if (menuTelas.hidden) { abrirMenuTelas(); } else { fecharMenuTelas(true); }
  });
  $$('a', menuTelas).forEach(function (link) {
    link.addEventListener('click', function () { fecharMenuTelas(false); });
  });

  /* ---------- Fechar menus com Esc ou clique fora ---------- */
  document.addEventListener('keydown', function (evento) {
    if (evento.key !== 'Escape') { return; }
    if (!menuTelas.hidden) { fecharMenuTelas(true); }
    if (!painelAcess.hidden) { fecharPainelAcessibilidade(true); }
  });
  document.addEventListener('click', function (evento) {
    if (!menuTelas.hidden && !evento.target.closest('.atalho-telas')) { fecharMenuTelas(false); }
    if (!painelAcess.hidden && !evento.target.closest('.barra-acessibilidade')) { fecharPainelAcessibilidade(false); }
  });

  /* ==========================================================
     9. Celular cabe inteiro na janela (computador)
     Reduz a escala do aparelho para caber na altura da janela,
     sem precisar diminuir o zoom do navegador.
     ========================================================== */
  var ESCALA_MINIMA = 0.6;   // abaixo disso o texto ficaria pequeno demais: a página rola
  var MARGEM_VERTICAL = 48;  // espaço acima e abaixo do celular (soma do padding de .tela-aluno)

  function ajustarCelular() {
    if (!telaAtual) { return; }
    var aparelho = $('#tela-' + telaAtual + ' .aparelho');
    $$('.aparelho').forEach(function (el) { if (el !== aparelho) { el.style.zoom = ''; } });
    if (!aparelho) { return; }
    aparelho.style.zoom = '';
    // No celular de verdade (tela estreita) não há moldura nem escala
    if (window.matchMedia('(max-width: 599px)').matches) { return; }
    var alturaNatural = aparelho.offsetHeight;
    var disponivel = window.innerHeight - MARGEM_VERTICAL;
    var escala = Math.min(1, Math.max(ESCALA_MINIMA, disponivel / alturaNatural));
    if (escala < 1) { aparelho.style.zoom = escala.toFixed(3); }
  }

  var temporizadorRedimensionar = null;
  window.addEventListener('resize', function () {
    clearTimeout(temporizadorRedimensionar);
    temporizadorRedimensionar = setTimeout(ajustarCelular, 100);
  });

  /* ---------- Início ---------- */
  window.addEventListener('hashchange', aoMudarHash);
  aoMudarHash();
})();
