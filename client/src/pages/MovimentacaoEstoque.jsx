import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  useBuscarProdutoPorId,
  useInserirMovimentacao,
  useListaMovimentacoesPorProduto,
  useAtualizarVariacao,
} from '../hooks/useProdutos';
import {
  Container,
  Row,
  Col,
  Form,
  FloatingLabel,
  Button,
  Card,
  ListGroup,
  Table,
} from 'react-bootstrap';

const MovimentacaoEstoque = () => {
  const { id: produtoId } = useParams();
  const navigate = useNavigate();
  const { buscarProdutoPorId } = useBuscarProdutoPorId();
  const { inserirMovimentacao } = useInserirMovimentacao();
  const { atualizarVariacao } = useAtualizarVariacao();
  const { movimentacoes, recarregarMovimentacoes } = useListaMovimentacoesPorProduto(produtoId);

  const [produto, setProduto] = useState(null);
  const [variacoes, setVariacoes] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm();

  const tipoMovimentacao = watch('tipo', 'entrada');
  const variacaoSelecionadaId = watch('variacaoId');

  useEffect(() => {
    async function fetchProduto() {
      try {
        const prod = await buscarProdutoPorId(produtoId);
        setProduto(prod);
        setVariacoes(prod.variacoes || []);
        setLoading(false);
      } catch (error) {
        console.error('Erro ao buscar produto:', error);
        alert('Produto não encontrado.');
        navigate('/produtos');
      }
    }
    fetchProduto();
  }, [produtoId, buscarProdutoPorId, navigate]);

  const onSubmit = async (data) => {
    const { variacaoId, tipo, quantidade } = data;
    const qtd = Number(quantidade);

    if (!variacaoId || qtd <= 0) {
      alert('Selecione uma variação e insira uma quantidade válida.');
      return;
    }

    const variacao = variacoes.find((v) => v.id === variacaoId);
    if (!variacao) {
      alert('Variação não encontrada.');
      return;
    }

    let novaQuantidade = variacao.quantidade;
    if (tipo === 'saida') {
      if (novaQuantidade < qtd) {
        alert('Quantidade de saída maior que o estoque atual.');
        return;
      }
      novaQuantidade -= qtd;
    } else {
      novaQuantidade += qtd;
    }

    try {
      // 1. Atualizar a quantidade da variação
      await atualizarVariacao({ quantidade: novaQuantidade }, variacaoId);

      // 2. Registrar a movimentação
      const movimentacaoData = {
        variacao_id: variacaoId,
        tipo,
        quantidade: qtd,
        data: new Date().toISOString(),
        usuario_id: '1', // Hardcoded por enquanto
      };
      await inserirMovimentacao(movimentacaoData);

      alert(`Movimentação de ${tipo} de ${qtd} unidades realizada com sucesso!`);
      
      // 3. Recarregar dados
      const prod = await buscarProdutoPorId(produtoId);
      setVariacoes(prod.variacoes || []);
      recarregarMovimentacoes();
      reset({ variacaoId: '', tipo: 'entrada', quantidade: '' });

    } catch (error) {
      console.error('Erro ao realizar movimentação:', error);
      alert('Erro ao realizar movimentação. Tente novamente.');
    }
  };

  if (loading) {
    return <Container className="mt-5">Carregando...</Container>;
  }

  if (!produto) {
    return <Container className="mt-5">Produto não encontrado.</Container>;
  }

  const variacaoSelecionada = variacoes.find(v => v.id === variacaoSelecionadaId);

  return (
    <Container className="mt-5">
      <h1>Movimentação de Estoque para: {produto.nome}</h1>
      <p>Estoque Mínimo Geral: {produto.estoque_minimo} | Estoque Máximo Geral: {produto.estoque_maximo}</p>
      <Row>
        <Col md={4}>
          <Card className="mb-4">
            <Card.Header>Realizar Movimentação</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(onSubmit)}>
                <FloatingLabel controlId="FI-VARIACAO" label="Variação" className="mb-3">
                  <Form.Select
                    {...register('variacaoId', {
                      required: 'Selecione uma variação',
                    })}
                  >
                    <option value="">Selecione uma variação</option>
                    {variacoes.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.nome} (Estoque Atual: {v.quantidade})
                      </option>
                    ))}
                  </Form.Select>
                  {errors.variacaoId && <p className="error">{errors.variacaoId.message}</p>}
                </FloatingLabel>

                {variacaoSelecionada && (
                  <Card className="mb-3 p-2 bg-light">
                    <Card.Text className="mb-0">
                      <strong>SKU:</strong> {variacaoSelecionada.sku}
                    </Card.Text>
                    <Card.Text className="mb-0">
                      <strong>Estoque Mínimo:</strong> {variacaoSelecionada.estoque_minimo}
                    </Card.Text>
                    <Card.Text className="mb-0">
                      <strong>Estoque Máximo:</strong> {variacaoSelecionada.estoque_maximo}
                    </Card.Text>
                  </Card>
                )}

                <FloatingLabel controlId="FI-TIPO" label="Tipo de Movimentação" className="mb-3">
                  <Form.Select
                    {...register('tipo', {
                      required: 'Selecione o tipo',
                    })}
                  >
                    <option value="entrada">Entrada</option>
                    <option value="saida">Saída</option>
                  </Form.Select>
                  {errors.tipo && <p className="error">{errors.tipo.message}</p>}
                </FloatingLabel>

                <FloatingLabel controlId="FI-QUANTIDADE" label="Quantidade" className="mb-3">
                  <Form.Control
                    type="number"
                    {...register('quantidade', {
                      required: 'A quantidade é obrigatória',
                      min: { value: 1, message: 'A quantidade deve ser maior que 0' },
                      valueAsNumber: true,
                    })}
                  />
                  {errors.quantidade && <p className="error">{errors.quantidade.message}</p>}
                </FloatingLabel>

                <Button variant="primary" type="submit" className="w-100">
                  Registrar Movimentação
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col md={8}>
          <Card>
            <Card.Header>Histórico de Movimentações</Card.Header>
            <Card.Body>
              <Table striped bordered hover size="sm">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Variação</th>
                    <th>Tipo</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {movimentacoes.sort((a, b) => new Date(b.data) - new Date(a.data)).map((mov) => {
                    const variacao = variacoes.find(v => v.id === mov.variacao_id);
                    return (
                      <tr key={mov.id} className={mov.tipo === 'entrada' ? 'table-success' : 'table-danger'}>
                        <td>{new Date(mov.data).toLocaleString()}</td>
                        <td>{variacao ? variacao.nome : 'N/A'}</td>
                        <td>{mov.tipo === 'entrada' ? 'Entrada' : 'Saída'}</td>
                        <td>{mov.quantidade}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default MovimentacaoEstoque;
