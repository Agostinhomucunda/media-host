MEDIA HOST — INSTALAÇÃO

1. Cria um repositório GitHub (ex.: media-host).
2. Envia index.html, style.css e script.js para a raiz do repositório.
3. No GitHub, abre Settings > Pages.
4. Em Build and deployment, escolhe Deploy from a branch.
5. Seleciona a branch main e a pasta /(root), e guarda.
6. Abre o endereço Pages do teu repositório.

TOKEN:
- Em GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens.
- Cria um token limitado ao repositório escolhido.
- Repository permissions: Contents = Read and write.
- Metadata = Read-only (normalmente selecionado automaticamente).
- Usa o token no campo do site. O código não o guarda em localStorage nem o inclui nos ficheiros publicados.
- Não partilhes o token. Ao fechar/atualizar a página, volta a introduzi-lo.

UTILIZAÇÃO:
- Introduz owner, nome do repositório e token.
- Clica Verificar ligação.
- Escolhe ficheiros e envia.
- Copia RAW para URL directa do ficheiro. O URL GitHub Pages também é apresentado.

LIMITES E NOTAS:
- Esta versão limita cada ficheiro a 20 MiB para manter o upload pelo navegador mais fiável.
- O GitHub Contents API tem limites e não é um serviço de streaming/CDN. Evita vídeos grandes ou muitos uploads frequentes.
- Os ficheiros ficam públicos se o repositório for público.
- O URL raw.githubusercontent.com é normalmente a opção mais direta para img src e video src.
- A URL do GitHub Pages para ficheiros é construída com o nome do utilizador, repositório e caminho; em repositórios com domínio personalizado ou configurações especiais, usa a URL Pages indicada nas Settings.
