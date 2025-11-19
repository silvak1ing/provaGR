// url da API
const url = "http://localhost:5000";

//Importando o hook de useState para controlar as variáveis
import { useState, useEffect } from "react";

export function useListaCategorias() {
  // Variável para armazenar as categorias
  const [categorias, setCategorias] = useState([]);
  //Puxa os dados da API assim que o componente é iniciado
  useEffect(() => {
    async function fetchCategorias() {
      try {
        // Fetch abre conexão com a api, na rota específicada e guarda o resposta em req
        const req = await fetch(`${url}/categorias`);
        // Como a resposta vem em texto, preciso converter para json para utilizar
        const res = await req.json();
        // Assim que tiver convertido, guarda na variável criada para guardar as categorias
        setCategorias(res);
      } catch (erro) {
        // Se tiver erro no tentativa de conexão com a api, mostrar qual foi no console
        console.log(erro.message);
      }
    }
    // Executa a função de buscar as categorias na api
    fetchCategorias();
  }, []);
  // retorna pra quem chamou a função, a lista de categorias já preenchida
  return categorias;
}

export function useListaMedidas() {
  // lista com medidas
  const [medidas] = useState([
    { id: 1, nome: "mL"},
    { id: 2, nome: "L" },
    { id: 3, nome: "Kg" },
    { id: 4, nome: "g" },
    { id: 5, nome: "Un" },
    { id: 6, nome: "Par" },
    { id: 7, nome: "m" },
    { id: 8, nome: "cm" },
  ]);
  return medidas;
}


// CRUD PRODUTOS

// C 
export function useInserirProduto(){
  // Recebe os dados vindo do formulário, faz uma requisição pra API, pra inserção do produto
  // Utilizando o verdo POST
  const inserirProduto = async (data) => {
    // Remove os campos de variação antes de inserir o produto principal
    const { variacoes, ...produtoData } = data;
    
    const req = await fetch(`${url}/produtos`, {
        method: "POST",
        headers:{ "Content-type": "application/json"},
        body: JSON.stringify(produtoData)
    })
    const res = await req.json()
    console.log("Produto inserido:", res);
    
    //Retornar o produto inserido
    return res
  }
  
  return { inserirProduto }
}

// R 
export function useListaProdutos(){
  //Lista de produtos
  const [produtos, setProdutos] = useState([])
  // UseEffect pra puxar os dados da API assim que o componente é renderizado
  useEffect(() => {
    async function fetchData(){
      try{
        const [produtosReq, variacoesReq] = await Promise.all([
          fetch(`${url}/produtos`),
          fetch(`${url}/variacoes`)
        ]);

        const produtosRes = await produtosReq.json();
        const variacoesRes = await variacoesReq.json();

        // Agrupar variações por produto_id
        const variacoesPorProduto = variacoesRes.reduce((acc, variacao) => {
          const produtoId = variacao.produto_id;
          if (!acc[produtoId]) {
            acc[produtoId] = [];
          }
          acc[produtoId].push(variacao);
          return acc;
        }, {});

        // Adicionar variações aos produtos e calcular estoque total
        const produtosComVariacoes = produtosRes.map(produto => {
          const variacoes = variacoesPorProduto[produto.id] || [];
          const quantidadeTotal = variacoes.reduce((sum, v) => sum + (v.quantidade || 0), 0);
          return {
            ...produto,
            variacoes,
            quantidade: quantidadeTotal // Estoque total do produto
          };
        });

        setProdutos(produtosComVariacoes);
      }
      catch(error){
        console.log(error.message);
      }
    }
    fetchData()
  },[])

  // Retorna a lista de produtos
  return produtos
}

// D - Deletar
export function useDeletaProduto(){
  // Recebe o id do produto e requisita a api a exclusão
  const deletarProduto = async (idProduto) => {
    // Deletar o produto principal
    const req = await fetch(`${url}/produtos/${idProduto}`, {
      method:"DELETE"
    })
    const res = await req.json()
    
    // JSON-Server não suporta deleção em cascata, então é necessário deletar as variações manualmente
    // Uma solução mais robusta seria implementar um endpoint customizado no server.js
    // Por enquanto, vamos ignorar a deleção das variações para manter a simplicidade do json-server
    // e focar na funcionalidade principal.

    // Retorna o produto deletado
    return res
  }

  return { deletarProduto }
}

// U - Atualizar
// Hook para buscar informações de um produto específico
export function useBuscarProdutoPorId(){
  // Recebe o id do produto e busca as informações 
  const buscarProdutoPorId = async (idProduto) => {
    const [produtoReq, variacoesReq] = await Promise.all([
      fetch(`${url}/produtos/${idProduto}`),
      fetch(`${url}/variacoes?produto_id=${idProduto}`)
    ]);

    const produto = await produtoReq.json();
    const variacoes = await variacoesReq.json();

    const produtoCompleto = {
      ...produto,
      variacoes: variacoes || []
    };

    console.log("Produto encontrado:", produtoCompleto);
    return produtoCompleto
  } 
  return { buscarProdutoPorId }
}

// Hook para atualizar um produto
export function useAtualizarProduto(){
  // Envia os dados novos, para o produto específico
  const atualizarProduto = async (data, idProduto) =>{
      const { variacoes, ...produtoData } = data; // Remove variações antes de atualizar o produto
      const req = await fetch(`${url}/produtos/${idProduto}`,{
        method: "PUT",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify(produtoData)
      })
      const res = await req.json()
      return res
  }
  return { atualizarProduto }
}

// CRUD VARIAÇÕES

// C
export function useInserirVariacao(){
  const inserirVariacao = async (data) => {
    const req = await fetch(`${url}/variacoes`, {
        method: "POST",
        headers:{ "Content-type": "application/json"},
        body: JSON.stringify(data)
    })
    const res = await req.json()
    console.log("Variação inserida:", res);
    return res
  }
  return { inserirVariacao }
}

// U
export function useAtualizarVariacao(){
  const atualizarVariacao = async (data, idVariacao) =>{
      const req = await fetch(`${url}/variacoes/${idVariacao}`,{
        method: "PUT",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify(data)
      })
      const res = await req.json()
      return res
  }
  return { atualizarVariacao }
}

// D
export function useDeletaVariacao(){
  const deletarVariacao = async (idVariacao) => {
    const req = await fetch(`${url}/variacoes/${idVariacao}`, {
      method:"DELETE"
    })
    const res = await req.json()
    return res
  }
  return { deletarVariacao }
}

// CRUD MOVIMENTAÇÕES

// C
export function useInserirMovimentacao(){
  const inserirMovimentacao = async (data) => {
    const req = await fetch(`${url}/movimentacoes`, {
        method: "POST",
        headers:{ "Content-type": "application/json"},
        body: JSON.stringify(data)
    })
    const res = await req.json()
    console.log("Movimentação inserida:", res);
    return res
  }
  return { inserirMovimentacao }
}

// R - Listar Movimentações por Produto
export function useListaMovimentacoesPorProduto(produtoId){
  const [movimentacoes, setMovimentacoes] = useState([]);

  const recarregarMovimentacoes = async () => {
    try {
      // Buscar todas as variações do produto
      const variacoesReq = await fetch(`${url}/variacoes?produto_id=${produtoId}`);
      const variacoes = await variacoesReq.json();
      const variacaoIds = variacoes.map(v => v.id);

      if (variacaoIds.length > 0) {
        // Buscar movimentações para cada variação (JSON-Server não suporta 'in' query)
        // Solução: buscar todas as movimentações e filtrar no cliente
        const allMovimentacoesReq = await fetch(`${url}/movimentacoes`);
        const allMovimentacoes = await allMovimentacoesReq.json();
        
        const movimentacoesFiltradas = allMovimentacoes.filter(mov => variacaoIds.includes(mov.variacao_id));
        setMovimentacoes(movimentacoesFiltradas);
      } else {
        setMovimentacoes([]);
      }
    } catch (error) {
      console.error("Erro ao buscar movimentações:", error.message);
      setMovimentacoes([]);
    }
  };

  useEffect(() => {
    if (produtoId) {
      recarregarMovimentacoes();
    }
  }, [produtoId]);

  return { movimentacoes, recarregarMovimentacoes };
}
