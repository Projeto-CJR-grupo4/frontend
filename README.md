# Stock.io — Frontend

Interface do Stock.io, uma plataforma para quem quer vender online: cada usuário monta a própria loja, cadastra os produtos e recebe avaliações dos clientes. Projeto do Processo Trainee da CJR (Grupo 4).

O backend está em [Projeto-CJR-grupo4/backend](https://github.com/Projeto-CJR-grupo4/backend) e precisa estar rodando.

## Stack

Next.js, React e TypeScript -> Framework  
Tailwind -> Estilo  
Axios -> Requisições  
react-hot-toast e lucide-react -> Avisos e Ícones  

## Estado atual

- **Home**: categorias, produtos e lojas, com barra de pesquisa.
- **Cadastro e login**: integrados ao backend, com o token salvo no navegador.
- **Lojas**: página com todas as lojas (busca, filtro e paginação) e página de cada loja, com avaliações e produtos.
- **Produtos**: página de cada produto. O dono da loja adiciona, edita e exclui produtos e fotos por modais.
- **Categorias**: página de cada categoria, com filtro por subcategoria, ordenação e paginação.
- **Perfil**: lojas, produtos e avaliações do usuário, com edição do perfil, da foto e da senha.

Todas as páginas funcionam logado e deslogado. As ações de edição só aparecem para quem tem permissão.

## Como rodar

Precisa do Node.js e do backend rodando.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Acesse http://localhost:3000.

## Estrutura

```text
app/          páginas (home, login, cadastro, lojas, produtos, categorias, perfil)
components/   componentes reaproveitados (Navbar, cards, modais, paginação)
hooks/        usuário logado (useLogado, userViewer)
lib/          chamadas para o backend (axios)
types/        tipos compartilhados
public/       imagens e ícones
```

## Equipe

- [Arthur Miranda](https://github.com/art-miranda)
- [Davi Akio](https://github.com/daviakio)
- [Gabriel Carneiro](https://github.com/gabrielhentschke)
