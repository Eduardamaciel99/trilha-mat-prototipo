# Trilha Mat · Protótipo navegável

O **Trilha Mat** é um software educacional de Matemática para alunos do 6º ao 9º ano, que monta uma trilha de estudos personalizada a partir de um diagnóstico e entrega uma missão curta por vez.

> **Aviso:** este é um protótipo navegável com **dados fictícios**, feito para fins acadêmicos (Etapa 5 do Projeto Multidisciplinar III). Não há servidor, banco de dados nem login real.

## Ver protótipo online

**[Ver protótipo online](https://eduardamaciel99.github.io/trilha-mat-prototipo/)**

> O link funciona depois que o GitHub Pages for ativado (veja o passo a passo abaixo).

Cada tela tem um endereço próprio. Exemplo: `https://eduardamaciel99.github.io/trilha-mat-prototipo/#painel` abre direto o painel do professor. No canto inferior direito, o botão **Telas** permite pular para qualquer tela.

## Telas

| Nº | Tela | Endereço |
|----|------|----------|
| T1 | Login (com painel de acessibilidade) | `#login` |
| T2 | Diagnóstico inicial | `#diagnostico` |
| T3 | Início do aluno | `#inicio` |
| T4 | Questão | `#questao` |
| T5 | Feedback do erro | `#feedback` |
| T6 | Missão concluída | `#concluida` |
| T7 | Painel do professor | `#painel` |
| T8 | Atribuir trilha | `#atribuir` |
| T9 | Relatório da coordenação | `#relatorio` |

## Fluxos

**Aluno:** Login → Diagnóstico inicial → Início → Questão → (resposta errada) Feedback do erro → Exercício de reforço → (resposta certa) Missão concluída → Início.

**Professor e coordenação:** Login ("Sou professor(a) ou coordenação") → Painel do professor (mapa de calor e alertas) → Atribuir trilha → Relatório da coordenação (exportar planilha CSV ou PDF).

## Como abrir localmente

Baixe ou clone a pasta e dê **duplo clique no arquivo `index.html`**. Não precisa instalar nada nem estar conectado à internet.

## Como publicar no GitHub Pages

1. No GitHub, crie um repositório **público** chamado `trilha-mat-prototipo` (sem README, sem .gitignore e sem licença, pois eles já existem aqui).
2. Dentro desta pasta, rode:

   ```bash
   git remote add origin https://github.com/Eduardamaciel99/trilha-mat-prototipo.git
   git push -u origin main
   ```

3. No repositório, abra **Settings > Pages**. Em **Build and deployment**, escolha **Source: Deploy from a branch**, depois **Branch: main** e a pasta **/ (root)**, e clique em **Save**.
4. Em um ou dois minutos o site fica disponível em `https://eduardamaciel99.github.io/trilha-mat-prototipo/`.

## Tecnologias

- HTML5
- CSS3
- JavaScript (puro, sem frameworks nem dependências externas)

## Autoria

Eduarda Gomes Sousa Maciel · Engenharia de Software · Projeto Multidisciplinar III

Licença MIT. Veja o arquivo [LICENSE](LICENSE).
